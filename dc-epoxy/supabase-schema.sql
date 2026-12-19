-- DC-EPOXY Production Schema (Hardened — Dec 2026)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Admin Allowlist (CRITICAL: prevents arbitrary authenticated signups from becoming admins)
CREATE TABLE IF NOT EXISTS public.admin_users (
  email text PRIMARY KEY,
  user_id uuid,
  created_at timestamptz DEFAULT now()
);
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;

-- Replace / add your exact Supabase Auth login email(s) here:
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

-- Only admins can view/manage admin_users
DROP POLICY IF EXISTS "Admin read admin_users" ON public.admin_users;
CREATE POLICY "Admin read admin_users" ON public.admin_users FOR SELECT USING (public.is_admin());

-- 2. Settings (single row, includes Appearance & Hero Video columns)
CREATE TABLE IF NOT EXISTS public.settings (
  id integer PRIMARY KEY DEFAULT 1,
  hero_heading text DEFAULT 'Transform Your Floor. Elevate.',
  hero_description text DEFAULT 'DC-EPOXY delivers precision-applied epoxy and resin floor systems for garages, showrooms, villas and industrial spaces across the UAE.',
  hero_image_url text DEFAULT '/images/dc-epoxy-hero.jpg',
  hero_video_url text DEFAULT '',
  contact_email text DEFAULT 'info@dc-epoxy.com',
  instagram_url text DEFAULT 'https://www.instagram.com/dc_epoxy_/',
  seo_title text DEFAULT 'Epoxy Flooring Dubai & UAE',
  seo_description text DEFAULT 'Premium epoxy flooring in Dubai, Abu Dhabi, Sharjah, Ajman and across the UAE. DC-EPOXY creates garage, metallic, flake, commercial and industrial floor systems.',
  theme_mode text DEFAULT 'light',
  primary_color text DEFAULT '#93561f',
  secondary_color text DEFAULT '#c58361',
  bg_color text DEFAULT '#f7f5f1',
  text_color text DEFAULT '#171716',
  heading_font text DEFAULT 'Manrope',
  body_font text DEFAULT 'Manrope',
  hero_overlay_opacity integer DEFAULT 84,
  button_style text DEFAULT 'sharp',
  show_before_after boolean DEFAULT true,
  show_testimonials boolean DEFAULT true,
  show_faq boolean DEFAULT true,
  show_process boolean DEFAULT true,
  updated_at timestamptz DEFAULT now()
);
INSERT INTO public.settings (id) VALUES (1) ON CONFLICT (id) DO NOTHING;

-- 3. Services
CREATE TABLE IF NOT EXISTS public.services (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  title text NOT NULL,
  description text,
  image_url text,
  sort_order integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- 4. Projects / Gallery
CREATE TABLE IF NOT EXISTS public.projects (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  title text NOT NULL,
  location text,
  service_type text,
  description text,
  image_url text,
  featured boolean DEFAULT false,
  sort_order integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- 5. Testimonials
CREATE TABLE IF NOT EXISTS public.testimonials (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  quote text NOT NULL,
  author_name text NOT NULL,
  author_location text,
  sort_order integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- 6. Process Steps
CREATE TABLE IF NOT EXISTS public.process_steps (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  step_number integer NOT NULL,
  title text NOT NULL,
  description text,
  sort_order integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- 7. Before / After
CREATE TABLE IF NOT EXISTS public.before_after (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  title text,
  location text,
  service text,
  before_image_url text NOT NULL,
  after_image_url text NOT NULL,
  before_label text DEFAULT 'Before',
  after_label text DEFAULT 'After',
  sort_order integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- 8. Enquiries (with length sanity CHECK constraints)
CREATE TABLE IF NOT EXISTS public.enquiries (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  name text NOT NULL CHECK (char_length(name) BETWEEN 2 AND 120),
  email text NOT NULL CHECK (char_length(email) BETWEEN 5 AND 254),
  phone text CHECK (phone IS NULL OR char_length(phone) <= 32),
  location text CHECK (location IS NULL OR char_length(location) <= 120),
  area text CHECK (area IS NULL OR char_length(area) <= 80),
  service_type text CHECK (service_type IS NULL OR char_length(service_type) <= 80),
  message text CHECK (message IS NULL OR char_length(message) <= 2000),
  read boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.testimonials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.process_steps ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.before_after ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enquiries ENABLE ROW LEVEL SECURITY;

-- Public read policies (content tables only — NEVER enquiries!)
DROP POLICY IF EXISTS "Public read settings" ON public.settings;
DROP POLICY IF EXISTS "Public read services" ON public.services;
DROP POLICY IF EXISTS "Public read projects" ON public.projects;
DROP POLICY IF EXISTS "Public read testimonials" ON public.testimonials;
DROP POLICY IF EXISTS "Public read process_steps" ON public.process_steps;
DROP POLICY IF EXISTS "Public read before_after" ON public.before_after;

CREATE POLICY "Public read settings" ON public.settings FOR SELECT USING (true);
CREATE POLICY "Public read services" ON public.services FOR SELECT USING (true);
CREATE POLICY "Public read projects" ON public.projects FOR SELECT USING (true);
CREATE POLICY "Public read testimonials" ON public.testimonials FOR SELECT USING (true);
CREATE POLICY "Public read process_steps" ON public.process_steps FOR SELECT USING (true);
CREATE POLICY "Public read before_after" ON public.before_after FOR SELECT USING (true);

-- Admin-only write policies (restricted via public.is_admin())
DROP POLICY IF EXISTS "Auth full access settings" ON public.settings;
DROP POLICY IF EXISTS "Auth full access services" ON public.services;
DROP POLICY IF EXISTS "Auth full access projects" ON public.projects;
DROP POLICY IF EXISTS "Auth full access testimonials" ON public.testimonials;
DROP POLICY IF EXISTS "Auth full access process_steps" ON public.process_steps;
DROP POLICY IF EXISTS "Auth full access before_after" ON public.before_after;
DROP POLICY IF EXISTS "Auth full access enquiries" ON public.enquiries;

CREATE POLICY "Admin full access settings" ON public.settings FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Admin full access services" ON public.services FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Admin full access projects" ON public.projects FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Admin full access testimonials" ON public.testimonials FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Admin full access process_steps" ON public.process_steps FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Admin full access before_after" ON public.before_after FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Admin full access enquiries" ON public.enquiries FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Public enquiry insert (strict check: read must be false on insert; basic format guard)
DROP POLICY IF EXISTS "Public insert enquiries" ON public.enquiries;
CREATE POLICY "Public insert enquiries" ON public.enquiries
  FOR INSERT
  WITH CHECK (
    read = false
    AND char_length(name) BETWEEN 2 AND 120
    AND email ~* '^[^@\s]+@[^@\s]+\.[^@\s]{2,}$'
  );

-- Storage bucket 'images' + policies (public read, admin-only upload/update/delete)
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
