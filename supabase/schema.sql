-- London Kids Preschool, Lohegaon — Supabase PostgreSQL Schema
-- Run in Supabase SQL Editor (Project -> SQL Editor -> New Query)

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Automatic updated_at trigger helper
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 1. admin_profiles (linked to auth.users)
CREATE TABLE IF NOT EXISTS public.admin_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'admin' CHECK (role IN ('super_admin', 'admin')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. school_profile
CREATE TABLE IF NOT EXISTS public.school_profile (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_name TEXT NOT NULL,
  tagline TEXT DEFAULT '',
  address TEXT NOT NULL,
  contact_number TEXT NOT NULL,
  admission_number TEXT NOT NULL,
  whatsapp_number TEXT DEFAULT '',
  centre_head TEXT NOT NULL,
  email TEXT NOT NULL,
  experience_years TEXT DEFAULT '4 Years',
  timings TEXT DEFAULT '9:00 AM – 2:00 PM',
  timings_confirmed BOOLEAN NOT NULL DEFAULT FALSE,
  maps_url TEXT DEFAULT '',
  maps_embed_url TEXT DEFAULT '',
  logo_url TEXT DEFAULT '',
  about_summary TEXT DEFAULT '',
  vision TEXT DEFAULT '',
  mission TEXT DEFAULT '',
  methodology TEXT DEFAULT '',
  centre_head_message TEXT DEFAULT '',
  admissions_open_badge TEXT DEFAULT 'Admissions Open',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. school_settings
CREATE TABLE IF NOT EXISTS public.school_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  site_title TEXT NOT NULL,
  meta_description TEXT DEFAULT '',
  footer_note TEXT DEFAULT '',
  show_testimonials BOOLEAN NOT NULL DEFAULT TRUE,
  show_gallery BOOLEAN NOT NULL DEFAULT TRUE,
  show_holidays BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. hero_banners
CREATE TABLE IF NOT EXISTS public.hero_banners (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  heading TEXT NOT NULL,
  subtitle TEXT NOT NULL,
  cta_text TEXT NOT NULL DEFAULT 'Apply for Admission',
  cta_link TEXT NOT NULL DEFAULT '/admissions',
  desktop_image_url TEXT DEFAULT '',
  mobile_image_url TEXT DEFAULT '',
  enabled BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. classes
CREATE TABLE IF NOT EXISTS public.classes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  age_group TEXT NOT NULL,
  age_confirmed BOOLEAN NOT NULL DEFAULT FALSE,
  timings TEXT DEFAULT '9:00 AM – 2:00 PM',
  description TEXT NOT NULL,
  activities TEXT[] NOT NULL DEFAULT '{}',
  admissions_open BOOLEAN NOT NULL DEFAULT TRUE,
  accent TEXT NOT NULL DEFAULT 'sky' CHECK (accent IN ('yellow', 'sky', 'pink', 'purple')),
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_visible BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. facilities
CREATE TABLE IF NOT EXISTS public.facilities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  image_url TEXT DEFAULT '',
  category TEXT DEFAULT 'Facility',
  accent TEXT NOT NULL DEFAULT 'sky' CHECK (accent IN ('yellow', 'sky', 'pink', 'purple')),
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_visible BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. teachers
CREATE TABLE IF NOT EXISTS public.teachers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  role TEXT NOT NULL,
  qualification TEXT DEFAULT '',
  experience TEXT DEFAULT '',
  bio TEXT DEFAULT '',
  photo_url TEXT DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_visible BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. gallery_categories
CREATE TABLE IF NOT EXISTS public.gallery_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  description TEXT DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. gallery
CREATE TABLE IF NOT EXISTS public.gallery (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id UUID REFERENCES public.gallery_categories(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  media_type TEXT NOT NULL CHECK (media_type IN ('photo', 'video')),
  url TEXT NOT NULL,
  caption TEXT DEFAULT '',
  event_date DATE,
  consent_confirmed BOOLEAN NOT NULL DEFAULT FALSE,
  published BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. admission_settings
CREATE TABLE IF NOT EXISTS public.admission_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  is_open BOOLEAN NOT NULL DEFAULT TRUE,
  academic_year TEXT NOT NULL DEFAULT 'Current Admission Cycle',
  status_note TEXT DEFAULT '',
  brochure_url TEXT DEFAULT '',
  brochure_label TEXT DEFAULT 'Admission Brochure (PDF)',
  procedure_steps TEXT[] NOT NULL DEFAULT '{}',
  required_documents TEXT[] NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11. admission_documents
CREATE TABLE IF NOT EXISTS public.admission_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT DEFAULT '',
  file_url TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 12. admission_enquiries (PRIVATE - Admin read/manage only)
CREATE TABLE IF NOT EXISTS public.admission_enquiries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  enquiry_id TEXT NOT NULL UNIQUE CHECK (enquiry_id ~ '^LKP-[0-9]{4}-[A-Z0-9]{6}$'),
  parent_name TEXT NOT NULL,
  child_name TEXT NOT NULL,
  child_dob DATE NOT NULL,
  class_applying TEXT NOT NULL,
  phone TEXT NOT NULL,
  whatsapp TEXT NOT NULL,
  email TEXT NOT NULL,
  residential_area TEXT NOT NULL,
  message TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'New' CHECK (status IN ('New', 'Contacted', 'Follow-up', 'Admitted', 'Rejected')),
  internal_notes TEXT DEFAULT '',
  submission_fingerprint TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 13. events
CREATE TABLE IF NOT EXISTS public.events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  event_date DATE NOT NULL,
  event_time TEXT DEFAULT '',
  venue TEXT NOT NULL,
  description TEXT NOT NULL,
  banner_url TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'upcoming' CHECK (status IN ('upcoming', 'completed')),
  featured BOOLEAN NOT NULL DEFAULT FALSE,
  published BOOLEAN NOT NULL DEFAULT FALSE,
  publish_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 14. notices
CREATE TABLE IF NOT EXISTS public.notices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN (
    'General Announcement', 'Holiday Notice', 'Examination Notice',
    'Admission Notice', 'Important Announcement', 'Parent Information'
  )),
  description TEXT NOT NULL,
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  attachment_url TEXT DEFAULT '',
  attachment_name TEXT DEFAULT '',
  image_url TEXT DEFAULT '',
  is_important BOOLEAN NOT NULL DEFAULT FALSE,
  is_pinned BOOLEAN NOT NULL DEFAULT FALSE,
  published BOOLEAN NOT NULL DEFAULT FALSE,
  archived BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 15. holidays
CREATE TABLE IF NOT EXISTS public.holidays (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  date DATE NOT NULL,
  end_date DATE,
  type TEXT NOT NULL CHECK (type IN ('Holiday', 'Festival', 'Special Activity')),
  description TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 16. testimonials
CREATE TABLE IF NOT EXISTS public.testimonials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  parent_name TEXT NOT NULL,
  child_class TEXT DEFAULT '',
  quote TEXT NOT NULL,
  published BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 17. social_links
CREATE TABLE IF NOT EXISTS public.social_links (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  platform TEXT NOT NULL CHECK (platform IN ('YouTube', 'Instagram', 'Facebook', 'WhatsApp', 'Website')),
  label TEXT NOT NULL,
  url TEXT NOT NULL,
  is_visible BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_enquiries_status ON public.admission_enquiries(status);
CREATE INDEX IF NOT EXISTS idx_enquiries_class ON public.admission_enquiries(class_applying);
CREATE INDEX IF NOT EXISTS idx_enquiries_created ON public.admission_enquiries(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_enquiries_fingerprint ON public.admission_enquiries(submission_fingerprint);
CREATE INDEX IF NOT EXISTS idx_events_date ON public.events(event_date);
CREATE INDEX IF NOT EXISTS idx_events_published ON public.events(published, event_date);
CREATE INDEX IF NOT EXISTS idx_notices_published ON public.notices(published, archived, publish_date DESC);
CREATE INDEX IF NOT EXISTS idx_holidays_date ON public.holidays(date);
CREATE INDEX IF NOT EXISTS idx_gallery_published ON public.gallery(published, consent_confirmed);

-- Attach updated_at triggers
DO $$
DECLARE tbl TEXT;
BEGIN
  FOREACH tbl IN ARRAY ARRAY[
    'admin_profiles', 'school_profile', 'school_settings', 'hero_banners',
    'classes', 'facilities', 'teachers', 'gallery_categories', 'gallery',
    'admission_settings', 'admission_documents', 'admission_enquiries',
    'events', 'notices', 'holidays', 'testimonials', 'social_links'
  ] LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS trg_%I_updated_at ON public.%I;', tbl, tbl);
    EXECUTE format('CREATE TRIGGER trg_%I_updated_at BEFORE UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();', tbl, tbl);
  END LOOP;
END $$;
