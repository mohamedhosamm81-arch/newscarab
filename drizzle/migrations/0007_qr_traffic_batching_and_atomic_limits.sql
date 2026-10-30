CREATE OR REPLACE FUNCTION public.get_public_snapshot(_locale text) RETURNS jsonb LANGUAGE sql STABLE SECURITY INVOKER SET search_path = '' AS $$
SELECT jsonb_build_object(
'source', 'db',
'subtitle', coalesce((select t.value from public.site_settings_translations t where t.key='subtitle' and t.locale=_locale), (select s.value #>> '{}' from public.site_settings s where s.key='subtitle'), ''),
'companyEmail', coalesce((select s.value #>> '{}' from public.site_settings s where s.key='company_email'), ''),
'companyEmailLabel', coalesce((select t.value from public.site_settings_translations t where t.key='company_email_label' and t.locale=_locale), (select s.value #>> '{}' from public.site_settings s where s.key='company_email_label'), ''),
'enabledLocales', coalesce((select s.value from public.site_settings s where s.key='enabled_locales'), '[]'::jsonb),
'branches', coalesce((select jsonb_agg(jsonb_build_object('slug', b.slug, 'name', coalesce(t.name,b.name), 'address', coalesce(t.address,b.address), 'email', b.email, 'comingSoon',b.coming_soon) order by b.sort_order,b.id) from public.branches b left join public.branch_translations t on t.branch_id=b.id and t.locale=_locale where b.is_active), '[]'::jsonb),
'links', coalesce((select jsonb_agg(jsonb_build_object('id',l.id,'label',coalesce(t.label,l.label),'url',l.url,'icon',l.icon,'translated',t.label is not null) order by l.sort_order,l.id) from public.links l left join public.link_translations t on t.link_id=l.id and t.locale=_locale where l.is_active), '[]'::jsonb),
'staffByBranch', coalesce((select jsonb_object_agg(q.slug,q.members) from (select b.slug,jsonb_agg(jsonb_build_object('id',s.id,'name',coalesce(t.name,s.name),'department',s.department,'title',coalesce(t.title,s.title),'email',s.email,'phone',s.phone) order by s.sort_order,s.id) members from public.staff s join public.branches b on b.id=s.branch_id left join public.staff_translations t on t.staff_id=s.id and t.locale=_locale where s.is_active and b.is_active group by b.slug) q), '{}'::jsonb)
) $$;
REVOKE ALL ON FUNCTION public.get_public_snapshot(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_public_snapshot(text) TO anon, authenticated, service_role;

CREATE OR REPLACE FUNCTION public.consume_visitor_limit(_key text, _action text, _limit integer) RETURNS boolean LANGUAGE plpgsql SECURITY INVOKER SET search_path = '' AS $$
DECLARE n bigint;
BEGIN
 IF _key !~ '^[0-9a-f]{64}$' OR _action NOT IN ('feedback','scan') OR _limit < 1 OR _limit > 300 THEN RAISE EXCEPTION 'invalid limit'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended(_key || ':' || _action, 0));
 SELECT count(*) INTO n FROM public.rate_limits WHERE key_hash=_key AND action=_action AND created_at >= now()-interval '1 hour';
 IF n >= _limit THEN RETURN false; END IF;
 INSERT INTO public.rate_limits(key_hash,action) VALUES(_key,_action);
 RETURN true;
END $$;
REVOKE ALL ON FUNCTION public.consume_visitor_limit(text,text,integer) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.consume_visitor_limit(text,text,integer) TO service_role;

CREATE OR REPLACE FUNCTION public.record_public_scan(_key text,_path text,_source public.scan_source,_language text,_branch_slug text DEFAULT NULL) RETURNS boolean LANGUAGE plpgsql SECURITY INVOKER SET search_path = '' AS $$
BEGIN
 IF NOT public.consume_visitor_limit(_key,'scan',300) THEN RETURN false; END IF;
 INSERT INTO public.scan_events(path,source,language,branch_id) VALUES(_path,_source,_language,(select id from public.branches where slug=_branch_slug and is_active));
 RETURN true;
END $$;
REVOKE ALL ON FUNCTION public.record_public_scan(text,text,public.scan_source,text,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.record_public_scan(text,text,public.scan_source,text,text) TO service_role;

CREATE OR REPLACE FUNCTION public.get_visit_stats() RETURNS jsonb LANGUAGE sql STABLE SECURITY INVOKER SET search_path = '' AS $$
WITH recent AS (select branch_id,source,language,created_at from public.scan_events where created_at >= (date_trunc('day',now() AT TIME ZONE 'UTC') AT TIME ZONE 'UTC')-interval '29 days'),
days AS (select to_char(created_at AT TIME ZONE 'UTC','YYYY-MM-DD') d,count(*) n from recent group by 1)
SELECT jsonb_build_object('today',(select count(*) from recent where created_at >= date_trunc('day',now() AT TIME ZONE 'UTC') AT TIME ZONE 'UTC'),'week',(select count(*) from recent where created_at >= now()-interval '7 days'),'month',(select count(*) from recent),'qr',(select count(*) from recent where source='qr'),'days',coalesce((select jsonb_agg(jsonb_build_object('d',d,'n',n) order by d) from days),'[]'::jsonb),'branches',coalesce((select jsonb_agg(jsonb_build_array(q.label,q.n) order by q.n desc) from (select coalesce(b.name,'Home') label,count(*) n from recent r left join public.branches b on b.id=r.branch_id group by b.name) q),'[]'::jsonb),'sources',coalesce((select jsonb_agg(jsonb_build_array(q.source,q.n)) from (select source,count(*) n from recent group by source) q),'[]'::jsonb),'languages',coalesce((select jsonb_agg(jsonb_build_array(q.language,q.n) order by q.n desc) from (select language,count(*) n from recent group by language) q),'[]'::jsonb)) $$;
REVOKE ALL ON FUNCTION public.get_visit_stats() FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.get_visit_stats() TO authenticated,service_role;

CREATE INDEX IF NOT EXISTS feedback_status_created_idx ON public.feedback(status,created_at DESC,id DESC);
CREATE INDEX IF NOT EXISTS feedback_created_idx ON public.feedback(created_at DESC,id DESC);
CREATE INDEX IF NOT EXISTS feedback_language_created_idx ON public.feedback(language,created_at DESC);
CREATE INDEX IF NOT EXISTS feedback_rating_created_idx ON public.feedback(rating,created_at DESC);
CREATE INDEX IF NOT EXISTS rate_limits_created_idx ON public.rate_limits(created_at);
CREATE INDEX IF NOT EXISTS staff_sort_idx ON public.staff(sort_order,id);
CREATE INDEX IF NOT EXISTS scan_branch_created_idx ON public.scan_events(branch_id,created_at DESC);

CREATE OR REPLACE FUNCTION public.purge_expired_rate_limits() RETURNS void LANGUAGE sql SECURITY INVOKER SET search_path = '' AS $$ DELETE FROM public.rate_limits WHERE created_at < now()-interval '24 hours' $$;
REVOKE ALL ON FUNCTION public.purge_expired_rate_limits() FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.purge_expired_rate_limits() TO service_role;
CREATE EXTENSION IF NOT EXISTS pg_cron WITH SCHEMA pg_catalog;
SELECT cron.schedule('new-scarab-rate-limit-cleanup','17 * * * *','select public.purge_expired_rate_limits()');