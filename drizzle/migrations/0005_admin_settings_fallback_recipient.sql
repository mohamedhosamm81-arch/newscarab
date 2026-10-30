CREATE TABLE public.admin_settings (
  key text PRIMARY KEY CHECK (key ~ '^[a-z_]{1,60}$'),
  value text NOT NULL CHECK (char_length(value) <= 500),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.admin_settings TO authenticated;
GRANT ALL ON public.admin_settings TO service_role;
ALTER TABLE public.admin_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "admin all" ON public.admin_settings FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE TRIGGER audit_admin_settings AFTER INSERT OR UPDATE OR DELETE ON public.admin_settings
  FOR EACH ROW EXECUTE FUNCTION public.audit_trigger();