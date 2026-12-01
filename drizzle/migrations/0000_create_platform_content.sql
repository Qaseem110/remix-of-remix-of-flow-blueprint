CREATE TABLE public.platform_content (
  id text PRIMARY KEY DEFAULT gen_random_uuid()::text,
  kind text NOT NULL CHECK (kind IN ('job', 'update')),
  title text NOT NULL CHECK (char_length(btrim(title)) BETWEEN 3 AND 160),
  summary text NOT NULL DEFAULT '' CHECK (char_length(summary) <= 500),
  body text NOT NULL CHECK (char_length(btrim(body)) BETWEEN 1 AND 20000),
  location text NOT NULL DEFAULT '',
  employment_type text NOT NULL DEFAULT '',
  application_url text NOT NULL DEFAULT '' CHECK (application_url = '' OR application_url ~* '^https?://[^ ]+$'),
  published boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.platform_content TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.platform_content TO authenticated;
GRANT ALL ON public.platform_content TO service_role;
ALTER TABLE public.platform_content ENABLE ROW LEVEL SECURITY;
CREATE POLICY platform_content_public_read ON public.platform_content FOR SELECT TO anon, authenticated USING (published OR public.is_admin());
CREATE POLICY platform_content_admin_insert ON public.platform_content FOR INSERT TO authenticated WITH CHECK (public.is_admin());
CREATE POLICY platform_content_admin_update ON public.platform_content FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY platform_content_admin_delete ON public.platform_content FOR DELETE TO authenticated USING (public.is_admin());