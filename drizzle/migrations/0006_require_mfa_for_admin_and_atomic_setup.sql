CREATE OR REPLACE FUNCTION public.is_mfa_admin()
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT coalesce(auth.jwt() ->> 'aal', '') = 'aal2'
     AND EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role = 'admin')
$$;
REVOKE ALL ON FUNCTION public.is_mfa_admin() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_mfa_admin() TO authenticated, service_role;

-- has_role: callers may only ask about themselves (stops admin enumeration)
CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT (_user_id = auth.uid() OR auth.role() = 'service_role')
     AND EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
$$;
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, app_role) FROM anon;

ALTER POLICY "admin all" ON public.admin_settings USING (public.is_mfa_admin()) WITH CHECK (public.is_mfa_admin());
ALTER POLICY "admin read" ON public.audit_log USING (public.is_mfa_admin());
ALTER POLICY "admin write" ON public.branch_translations USING (public.is_mfa_admin()) WITH CHECK (public.is_mfa_admin());
ALTER POLICY "public read" ON public.branch_translations USING ((EXISTS (SELECT 1 FROM public.branches b WHERE b.id = branch_translations.branch_id AND b.is_active)) OR public.is_mfa_admin());
ALTER POLICY "admin write" ON public.branches USING (public.is_mfa_admin()) WITH CHECK (public.is_mfa_admin());
ALTER POLICY "public active" ON public.branches USING (is_active OR public.is_mfa_admin());
ALTER POLICY "admin delete" ON public.feedback USING (public.is_mfa_admin());
ALTER POLICY "admin read" ON public.feedback USING (public.is_mfa_admin());
ALTER POLICY "admin update" ON public.feedback USING (public.is_mfa_admin()) WITH CHECK (public.is_mfa_admin());
ALTER POLICY "admin write" ON public.link_translations USING (public.is_mfa_admin()) WITH CHECK (public.is_mfa_admin());
ALTER POLICY "public read" ON public.link_translations USING ((EXISTS (SELECT 1 FROM public.links l WHERE l.id = link_translations.link_id AND l.is_active)) OR public.is_mfa_admin());
ALTER POLICY "admin write" ON public.links USING (public.is_mfa_admin()) WITH CHECK (public.is_mfa_admin());
ALTER POLICY "public active" ON public.links USING (is_active OR public.is_mfa_admin());
ALTER POLICY "admin read" ON public.rate_limits USING (public.is_mfa_admin());
ALTER POLICY "admin read" ON public.scan_events USING (public.is_mfa_admin());
ALTER POLICY "admin write" ON public.site_settings_translations USING (public.is_mfa_admin()) WITH CHECK (public.is_mfa_admin());
ALTER POLICY "admin write" ON public.site_settings USING (public.is_mfa_admin()) WITH CHECK (public.is_mfa_admin());
ALTER POLICY "admin write" ON public.staff_translations USING (public.is_mfa_admin()) WITH CHECK (public.is_mfa_admin());
ALTER POLICY "public read" ON public.staff_translations USING ((EXISTS (SELECT 1 FROM public.staff s WHERE s.id = staff_translations.staff_id AND s.is_active)) OR public.is_mfa_admin());
ALTER POLICY "admin write" ON public.staff USING (public.is_mfa_admin()) WITH CHECK (public.is_mfa_admin());
ALTER POLICY "public active" ON public.staff USING ((is_active AND EXISTS (SELECT 1 FROM public.branches b WHERE b.id = staff.branch_id AND b.is_active)) OR public.is_mfa_admin());
ALTER POLICY "own roles readable" ON public.user_roles USING (user_id = auth.uid());

-- Atomic one-time admin claim (serialised by an advisory lock)
CREATE OR REPLACE FUNCTION public.claim_first_admin(_user_id uuid)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  PERFORM pg_advisory_xact_lock(hashtext('claim_first_admin'));
  IF EXISTS (SELECT 1 FROM public.user_roles WHERE role = 'admin') THEN
    RETURN false;
  END IF;
  INSERT INTO public.user_roles (user_id, role) VALUES (_user_id, 'admin');
  RETURN true;
END $$;
REVOKE ALL ON FUNCTION public.claim_first_admin(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.claim_first_admin(uuid) TO service_role;