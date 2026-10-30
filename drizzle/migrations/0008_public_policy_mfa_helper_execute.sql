-- Public SELECT policies invoke this boolean helper even for anonymous reads.
-- It returns false without an aal2 session and cannot expose role rows.
GRANT EXECUTE ON FUNCTION public.is_mfa_admin() TO anon;