-- Idempotent migration for existing live DC-EPOXY Supabase project
-- Run in Supabase Dashboard -> SQL Editor (also disable public email signups in Auth -> Providers -> Email!)

CREATE TABLE IF NOT EXISTS public.admin_users (
  email text PRIMARY KEY,
  user_id uuid,
  created_at timestamptz DEFAULT now()
);
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;

-- Add/verify your Supabase Auth admin email(s) before running:
INSERT INTO public.admin_users (email) VALUES
  ('info@dc-epoxy.com'),
  ('hdawasaz43@gmail.com')
ON CONFLICT (email) DO NOTHING;

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT auth.role() = 'authenticated' AND (
    (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
    OR EXISTS (
      SELECT 1 FROM public.admin_users
      WHERE lower(admin_users.email) = lower(coalesce(auth.jwt() ->> 'email', ''))
         OR (admin_users.user_id IS NOT NULL AND admin_users.user_id = auth.uid())
    )
  );
$$;

-- Sync missing settings columns used by Admin Appearance & Layout
ALTER TABLE public.settings ADD COLUMN IF NOT EXISTS hero_video_url text DEFAULT '';
ALTER TABLE public.settings ADD COLUMN IF NOT EXISTS theme_mode text DEFAULT 'light';
ALTER TABLE public.settings ADD COLUMN IF NOT EXISTS primary_color text DEFAULT '#93561f';
ALTER TABLE public.settings ADD COLUMN IF NOT EXISTS secondary_color text DEFAULT '#c58361';
ALTER TABLE public.settings ADD COLUMN IF NOT EXISTS bg_color text DEFAULT '#f7f5f1';
ALTER TABLE public.settings ADD COLUMN IF NOT EXISTS text_color text DEFAULT '#171716';
ALTER TABLE public.settings ADD COLUMN IF NOT EXISTS heading_font text DEFAULT 'Manrope';
ALTER TABLE public.settings ADD COLUMN IF NOT EXISTS body_font text DEFAULT 'Manrope';
ALTER TABLE public.settings ADD COLUMN IF NOT EXISTS hero_overlay_opacity integer DEFAULT 84;
ALTER TABLE public.settings ADD COLUMN IF NOT EXISTS button_style text DEFAULT 'sharp';
ALTER TABLE public.settings ADD COLUMN IF NOT EXISTS show_before_after boolean DEFAULT true;
ALTER TABLE public.settings ADD COLUMN IF NOT EXISTS show_testimonials boolean DEFAULT true;
ALTER TABLE public.settings ADD COLUMN IF NOT EXISTS show_faq boolean DEFAULT true;
ALTER TABLE public.settings ADD COLUMN IF NOT EXISTS show_process boolean DEFAULT true;

-- Replace broken Google Photos hero URL with crisp local asset
UPDATE public.settings
SET hero_image_url = '/images/dc-epoxy-hero.jpg'
WHERE id = 1 AND (hero_image_url IS NULL OR hero_image_url = '' OR hero_image_url LIKE '%googleusercontent.com%');

-- Sync missing projects & before_after columns
ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS service_type text;
ALTER TABLE public.before_after ADD COLUMN IF NOT EXISTS location text;
ALTER TABLE public.before_after ADD COLUMN IF NOT EXISTS service text;
ALTER TABLE public.before_after ADD COLUMN IF NOT EXISTS before_label text DEFAULT 'Before';
ALTER TABLE public.before_after ADD COLUMN IF NOT EXISTS after_label text DEFAULT 'After';

-- Replace permissive auth-only RLS policies with strict is_admin()
DROP POLICY IF EXISTS "Admin read admin_users" ON public.admin_users;
CREATE POLICY "Admin read admin_users" ON public.admin_users FOR SELECT USING (public.is_admin());

DROP POLICY IF EXISTS "Auth full access settings" ON public.settings;
DROP POLICY IF EXISTS "Admin full access settings" ON public.settings;
CREATE POLICY "Admin full access settings" ON public.settings FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Auth full access services" ON public.services;
DROP POLICY IF EXISTS "Admin full access services" ON public.services;
CREATE POLICY "Admin full access services" ON public.services FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Auth full access projects" ON public.projects;
DROP POLICY IF EXISTS "Admin full access projects" ON public.projects;
CREATE POLICY "Admin full access projects" ON public.projects FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Auth full access testimonials" ON public.testimonials;
DROP POLICY IF EXISTS "Admin full access testimonials" ON public.testimonials;
CREATE POLICY "Admin full access testimonials" ON public.testimonials FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Auth full access process_steps" ON public.process_steps;
DROP POLICY IF EXISTS "Admin full access process_steps" ON public.process_steps;
CREATE POLICY "Admin full access process_steps" ON public.process_steps FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Auth full access before_after" ON public.before_after;
DROP POLICY IF EXISTS "Admin full access before_after" ON public.before_after;
CREATE POLICY "Admin full access before_after" ON public.before_after FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Auth full access enquiries" ON public.enquiries;
DROP POLICY IF EXISTS "Admin full access enquiries" ON public.enquiries;
CREATE POLICY "Admin full access enquiries" ON public.enquiries FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Public insert enquiries" ON public.enquiries;
CREATE POLICY "Public insert enquiries" ON public.enquiries
  FOR INSERT
  WITH CHECK (
    read = false
    AND char_length(name) BETWEEN 2 AND 120
    AND email ~* '^[^@\s]+@[^@\s]+\.[^@\s]{2,}$'
  );

-- Storage bucket 'images' & admin-only upload policies
INSERT INTO storage.buckets (id, name, public)
VALUES ('images', 'images', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Public read images bucket" ON storage.objects;
DROP POLICY IF EXISTS "Admin upload images bucket" ON storage.objects;
DROP POLICY IF EXISTS "Admin update images bucket" ON storage.objects;
DROP POLICY IF EXISTS "Admin delete images bucket" ON storage.objects;

CREATE POLICY "Public read images bucket" ON storage.objects
  FOR SELECT USING (bucket_id = 'images');
CREATE POLICY "Admin upload images bucket" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'images' AND public.is_admin());
CREATE POLICY "Admin update images bucket" ON storage.objects
  FOR UPDATE USING (bucket_id = 'images' AND public.is_admin());
CREATE POLICY "Admin delete images bucket" ON storage.objects
  FOR DELETE USING (bucket_id = 'images' AND public.is_admin());
