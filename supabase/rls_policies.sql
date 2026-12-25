-- Row Level Security (RLS) Policies for London Kids Preschool, Lohegaon
-- Run after supabase/schema.sql

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.admin_profiles
    WHERE id = auth.uid()
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- Enable RLS on every table
DO $$
DECLARE tbl TEXT;
BEGIN
  FOREACH tbl IN ARRAY ARRAY[
    'admin_profiles', 'school_profile', 'school_settings', 'hero_banners',
    'classes', 'facilities', 'teachers', 'gallery_categories', 'gallery',
    'admission_settings', 'admission_documents', 'admission_enquiries',
    'events', 'notices', 'holidays', 'testimonials', 'social_links'
  ] LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY;', tbl);
  END LOOP;
END $$;

-- admin_profiles
CREATE POLICY "Admins read own or all profiles" ON public.admin_profiles
  FOR SELECT USING (auth.uid() = id OR public.is_admin());
CREATE POLICY "Only admins manage admin_profiles" ON public.admin_profiles
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Public read-only config tables (admin write)
CREATE POLICY "Public read school_profile" ON public.school_profile FOR SELECT USING (TRUE);
CREATE POLICY "Admin write school_profile" ON public.school_profile FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "Public read school_settings" ON public.school_settings FOR SELECT USING (TRUE);
CREATE POLICY "Admin write school_settings" ON public.school_settings FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "Public read admission_settings" ON public.admission_settings FOR SELECT USING (TRUE);
CREATE POLICY "Admin write admission_settings" ON public.admission_settings FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "Public read admission_documents" ON public.admission_documents FOR SELECT USING (TRUE);
CREATE POLICY "Admin write admission_documents" ON public.admission_documents FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "Public read gallery_categories" ON public.gallery_categories FOR SELECT USING (TRUE);
CREATE POLICY "Admin write gallery_categories" ON public.gallery_categories FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "Public read holidays" ON public.holidays FOR SELECT USING (TRUE);
CREATE POLICY "Admin write holidays" ON public.holidays FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Published / Visible only public read tables
CREATE POLICY "Public read enabled hero_banners" ON public.hero_banners
  FOR SELECT USING (enabled = TRUE OR public.is_admin());
CREATE POLICY "Admin write hero_banners" ON public.hero_banners
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "Public read visible classes" ON public.classes
  FOR SELECT USING (is_visible = TRUE OR public.is_admin());
CREATE POLICY "Admin write classes" ON public.classes
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "Public read visible facilities" ON public.facilities
  FOR SELECT USING (is_visible = TRUE OR public.is_admin());
CREATE POLICY "Admin write facilities" ON public.facilities
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "Public read visible teachers" ON public.teachers
  FOR SELECT USING (is_visible = TRUE OR public.is_admin());
CREATE POLICY "Admin write teachers" ON public.teachers
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "Public read consented published gallery" ON public.gallery
  FOR SELECT USING ((published = TRUE AND consent_confirmed = TRUE) OR public.is_admin());
CREATE POLICY "Admin write gallery" ON public.gallery
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "Public read published events" ON public.events
  FOR SELECT USING (
    (published = TRUE AND (publish_at IS NULL OR publish_at <= NOW()))
    OR public.is_admin()
  );
CREATE POLICY "Admin write events" ON public.events
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "Public read active notices" ON public.notices
  FOR SELECT USING (
    (published = TRUE AND archived = FALSE AND publish_date <= CURRENT_DATE AND (expiry_date IS NULL OR expiry_date >= CURRENT_DATE))
    OR public.is_admin()
  );
CREATE POLICY "Admin write notices" ON public.notices
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "Public read published testimonials" ON public.testimonials
  FOR SELECT USING (published = TRUE OR public.is_admin());
CREATE POLICY "Admin write testimonials" ON public.testimonials
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "Public read visible social_links" ON public.social_links
  FOR SELECT USING (is_visible = TRUE OR public.is_admin());
CREATE POLICY "Admin write social_links" ON public.social_links
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- PRIVATE: admission_enquiries (public insert validated, admin-only read/update/delete)
CREATE POLICY "Public create new admission enquiry" ON public.admission_enquiries
  FOR INSERT WITH CHECK (status = 'New' AND COALESCE(internal_notes, '') = '');
CREATE POLICY "Admin read enquiries" ON public.admission_enquiries
  FOR SELECT USING (public.is_admin());
CREATE POLICY "Admin update enquiries" ON public.admission_enquiries
  FOR UPDATE USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Admin delete enquiries" ON public.admission_enquiries
  FOR DELETE USING (public.is_admin());
