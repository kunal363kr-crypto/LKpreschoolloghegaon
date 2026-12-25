-- Supabase Storage Buckets & Policies for London Kids Preschool, Lohegaon

INSERT INTO storage.buckets (id, name, public) VALUES
  ('school-logo', 'school-logo', TRUE),
  ('school-banners', 'school-banners', TRUE),
  ('school-gallery', 'school-gallery', TRUE),
  ('school-videos', 'school-videos', TRUE),
  ('event-images', 'event-images', TRUE),
  ('notice-attachments', 'notice-attachments', TRUE),
  ('admission-brochures', 'admission-brochures', TRUE)
ON CONFLICT (id) DO NOTHING;

-- Public read access for published asset buckets
CREATE POLICY "Public read school assets" ON storage.objects
  FOR SELECT USING (
    bucket_id IN (
      'school-logo', 'school-banners', 'school-gallery',
      'school-videos', 'event-images', 'notice-attachments', 'admission-brochures'
    )
  );

-- Only authenticated admins can upload, update, or delete files
CREATE POLICY "Admin upload school assets" ON storage.objects
  FOR INSERT WITH CHECK (
    public.is_admin() AND bucket_id IN (
      'school-logo', 'school-banners', 'school-gallery',
      'school-videos', 'event-images', 'notice-attachments', 'admission-brochures'
    )
  );

CREATE POLICY "Admin update school assets" ON storage.objects
  FOR UPDATE USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "Admin delete school assets" ON storage.objects
  FOR DELETE USING (public.is_admin());
