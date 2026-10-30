create type public.app_role as enum ('admin');
create type public.department as enum ('management','accounting','cashier','sales','delivery');
create type public.feedback_category as enum ('praise','feedback','complaint');
create type public.feedback_status as enum ('new','read','resolved');
create type public.scan_source as enum ('qr','direct');

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.app_role not null,
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.user_roles where user_id = _user_id and role = _role) $$;

create policy "own roles readable" on public.user_roles for select to authenticated using (user_id = auth.uid() or public.has_role(auth.uid(),'admin'));

create table public.branches (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]{1,40}$'),
  name text not null check (char_length(name) between 1 and 80),
  address text check (char_length(address) <= 200),
  email text check (email is null or email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  is_active boolean not null default true,
  coming_soon boolean not null default false,
  sort_order int not null default 0
);
create index on public.branches(sort_order);

create table public.staff (
  id uuid primary key default gen_random_uuid(),
  branch_id uuid not null references public.branches(id) on delete restrict,
  department public.department not null,
  name text not null check (char_length(name) between 1 and 80),
  title text check (char_length(title) <= 80),
  email text check (email is null or email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  phone text check (phone is null or phone ~ '^01[0125][0-9]{8}$'),
  sort_order int not null default 0,
  is_active boolean not null default true
);
create index on public.staff(branch_id, department, sort_order);

create table public.links (
  id uuid primary key default gen_random_uuid(),
  label text not null check (char_length(label) between 1 and 60),
  url text not null check (url ~ '^https://' and char_length(url) <= 500),
  icon text not null check (icon in ('instagram','tiktok','website')),
  sort_order int not null default 0,
  is_active boolean not null default true
);
create index on public.links(sort_order);

create table public.site_settings (
  key text primary key check (char_length(key) <= 60),
  value jsonb not null
);

create table public.branch_translations (
  id uuid primary key default gen_random_uuid(),
  branch_id uuid not null references public.branches(id) on delete cascade,
  locale text not null check (locale in ('en','fr','pl','de','pt','es','it','ru','tr','nl','zh','ja','ar')),
  name text check (char_length(name) <= 80),
  address text check (char_length(address) <= 200),
  unique (branch_id, locale)
);
create table public.link_translations (
  id uuid primary key default gen_random_uuid(),
  link_id uuid not null references public.links(id) on delete cascade,
  locale text not null check (locale in ('en','fr','pl','de','pt','es','it','ru','tr','nl','zh','ja','ar')),
  label text not null check (char_length(label) <= 60),
  unique (link_id, locale)
);
create table public.staff_translations (
  id uuid primary key default gen_random_uuid(),
  staff_id uuid not null references public.staff(id) on delete cascade,
  locale text not null check (locale in ('en','fr','pl','de','pt','es','it','ru','tr','nl','zh','ja','ar')),
  name text check (char_length(name) <= 80),
  title text check (char_length(title) <= 80),
  unique (staff_id, locale)
);
create table public.site_settings_translations (
  key text not null references public.site_settings(key) on delete cascade,
  locale text not null check (locale in ('en','fr','pl','de','pt','es','it','ru','tr','nl','zh','ja','ar')),
  value text not null check (char_length(value) <= 300),
  primary key (key, locale)
);

create table public.feedback (
  id uuid primary key default gen_random_uuid(),
  branch_id uuid not null references public.branches(id) on delete cascade,
  staff_id uuid references public.staff(id) on delete set null,
  rating smallint not null check (rating between 1 and 5),
  category public.feedback_category not null,
  message text not null check (char_length(message) between 1 and 1000),
  contact text check (char_length(contact) <= 120),
  language text not null check (language in ('en','fr','pl','de','pt','es','it','ru','tr','nl','zh','ja','ar')),
  status public.feedback_status not null default 'new',
  created_at timestamptz not null default now()
);
create index on public.feedback(branch_id, created_at desc);
create index on public.feedback(staff_id);

create table public.scan_events (
  id uuid primary key default gen_random_uuid(),
  branch_id uuid references public.branches(id) on delete set null,
  path text not null check (char_length(path) <= 200),
  source public.scan_source not null,
  language text not null check (language in ('en','fr','pl','de','pt','es','it','ru','tr','nl','zh','ja','ar')),
  created_at timestamptz not null default now()
);
create index on public.scan_events(created_at desc);
create index on public.scan_events(branch_id);

create table public.rate_limits (
  id bigint generated always as identity primary key,
  key_hash text not null check (char_length(key_hash) = 64),
  action text not null check (action in ('feedback','scan')),
  created_at timestamptz not null default now()
);
create index on public.rate_limits(key_hash, action, created_at desc);

create table public.audit_log (
  id bigint generated always as identity primary key,
  actor_id uuid,
  action text not null check (action in ('insert','update','delete')),
  table_name text not null,
  row_id text,
  changed_fields text[],
  created_at timestamptz not null default now()
);
create index on public.audit_log(created_at desc);

grant select on public.branches, public.staff, public.links, public.site_settings, public.branch_translations, public.link_translations, public.staff_translations, public.site_settings_translations to anon, authenticated;
grant insert, update, delete on public.branches, public.staff, public.links, public.site_settings, public.branch_translations, public.link_translations, public.staff_translations, public.site_settings_translations to authenticated;
grant select, update, delete on public.feedback to authenticated;
grant select on public.scan_events, public.rate_limits, public.audit_log to authenticated;
grant all on public.branches, public.staff, public.links, public.site_settings, public.branch_translations, public.link_translations, public.staff_translations, public.site_settings_translations, public.feedback, public.scan_events, public.rate_limits, public.audit_log to service_role;

alter table public.branches enable row level security;
alter table public.staff enable row level security;
alter table public.links enable row level security;
alter table public.site_settings enable row level security;
alter table public.branch_translations enable row level security;
alter table public.link_translations enable row level security;
alter table public.staff_translations enable row level security;
alter table public.site_settings_translations enable row level security;
alter table public.feedback enable row level security;
alter table public.scan_events enable row level security;
alter table public.rate_limits enable row level security;
alter table public.audit_log enable row level security;

create policy "public active" on public.branches for select to anon, authenticated using (is_active or public.has_role(auth.uid(),'admin'));
create policy "public active" on public.staff for select to anon, authenticated using ((is_active and exists (select 1 from public.branches b where b.id = branch_id and b.is_active)) or public.has_role(auth.uid(),'admin'));
create policy "public active" on public.links for select to anon, authenticated using (is_active or public.has_role(auth.uid(),'admin'));
create policy "public read" on public.site_settings for select to anon, authenticated using (true);
create policy "public read" on public.branch_translations for select to anon, authenticated using (exists (select 1 from public.branches b where b.id = branch_id and b.is_active) or public.has_role(auth.uid(),'admin'));
create policy "public read" on public.link_translations for select to anon, authenticated using (exists (select 1 from public.links l where l.id = link_id and l.is_active) or public.has_role(auth.uid(),'admin'));
create policy "public read" on public.staff_translations for select to anon, authenticated using (exists (select 1 from public.staff s where s.id = staff_id and s.is_active) or public.has_role(auth.uid(),'admin'));
create policy "public read" on public.site_settings_translations for select to anon, authenticated using (true);

create policy "admin write" on public.branches for all to authenticated using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));
create policy "admin write" on public.staff for all to authenticated using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));
create policy "admin write" on public.links for all to authenticated using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));
create policy "admin write" on public.site_settings for all to authenticated using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));
create policy "admin write" on public.branch_translations for all to authenticated using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));
create policy "admin write" on public.link_translations for all to authenticated using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));
create policy "admin write" on public.staff_translations for all to authenticated using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));
create policy "admin write" on public.site_settings_translations for all to authenticated using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));

create policy "admin read" on public.feedback for select to authenticated using (public.has_role(auth.uid(),'admin'));
create policy "admin update" on public.feedback for update to authenticated using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));
create policy "admin delete" on public.feedback for delete to authenticated using (public.has_role(auth.uid(),'admin'));
create policy "admin read" on public.scan_events for select to authenticated using (public.has_role(auth.uid(),'admin'));
create policy "admin read" on public.rate_limits for select to authenticated using (public.has_role(auth.uid(),'admin'));
create policy "admin read" on public.audit_log for select to authenticated using (public.has_role(auth.uid(),'admin'));

create or replace function public.audit_trigger() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  old_j jsonb := case when tg_op <> 'INSERT' then to_jsonb(old) end;
  new_j jsonb := case when tg_op <> 'DELETE' then to_jsonb(new) end;
  fields text[];
  rid text;
begin
  if tg_op = 'UPDATE' then
    select array_agg(k) into fields from jsonb_object_keys(new_j) k where new_j->k is distinct from old_j->k;
  else
    select array_agg(k) into fields from jsonb_object_keys(coalesce(new_j, old_j)) k;
  end if;
  rid := coalesce(new_j, old_j)->>'id';
  if rid is null then rid := coalesce(new_j, old_j)->>'key'; end if;
  insert into public.audit_log(actor_id, action, table_name, row_id, changed_fields)
  values (auth.uid(), lower(tg_op), tg_table_name, rid, fields);
  return coalesce(new, old);
end $$;

create trigger audit_staff after insert or update or delete on public.staff for each row execute function public.audit_trigger();
create trigger audit_branches after insert or update or delete on public.branches for each row execute function public.audit_trigger();
create trigger audit_links after insert or update or delete on public.links for each row execute function public.audit_trigger();
create trigger audit_site_settings after insert or update or delete on public.site_settings for each row execute function public.audit_trigger();
create trigger audit_branch_translations after insert or update or delete on public.branch_translations for each row execute function public.audit_trigger();
create trigger audit_link_translations after insert or update or delete on public.link_translations for each row execute function public.audit_trigger();
create trigger audit_staff_translations after insert or update or delete on public.staff_translations for each row execute function public.audit_trigger();
create trigger audit_site_settings_translations after insert or update or delete on public.site_settings_translations for each row execute function public.audit_trigger();
create trigger audit_user_roles after insert or update or delete on public.user_roles for each row execute function public.audit_trigger();

create or replace function public.prevent_audit_change() returns trigger language plpgsql set search_path = public as $$
begin raise exception 'audit_log is append-only'; end $$;
create trigger audit_log_immutable before update or delete on public.audit_log for each row execute function public.prevent_audit_change();
revoke execute on function public.audit_trigger() from public, anon, authenticated;