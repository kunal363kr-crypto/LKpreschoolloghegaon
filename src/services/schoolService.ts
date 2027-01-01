import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  increment,
  limit,
  query,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  DEFAULT_ADMISSION_SETTINGS,
  DEFAULT_CLASSES,
  DEFAULT_FACILITIES,
  DEFAULT_HERO_BANNER,
  DEFAULT_PROSPECTUS_SETTINGS,
  DEFAULT_SCHOOL_PROFILE,
  DEFAULT_SCHOOL_SETTINGS,
  DEFAULT_SOCIAL_LINKS,
} from '../data/defaults';
import type {
  AdminProfile,
  AdmissionDocument,
  AdmissionEnquiry,
  AdmissionSettings,
  AnalyticsMetricKey,
  ClassProgram,
  ContactMessage,
  DailyAnalytics,
  EnquiryStatus,
  Facility,
  GalleryCategory,
  GalleryItem,
  HeroBanner,
  Holiday,
  ProspectusSettings,
  PublicSiteData,
  PublicSiteStats,
  SchoolEvent,
  SchoolNotice,
  SchoolProfile,
  SchoolSettings,
  SocialLink,
  Teacher,
  Testimonial,
} from '../types/school';
import {
  computeSubmissionFingerprint,
  generateEnquiryId,
} from '../utils/validation';
import {
  db,
  handleFirestoreError,
  OperationType,
} from '../lib/firebase';

const nowIso = () => new Date().toISOString();

function safeDocId(prefix: string): string {
  const rand =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/-/g, '').slice(0, 12)
      : Math.random().toString(36).slice(2, 14);
  return `${prefix}-${Date.now()}-${rand}`;
}

function stripUndefined<T extends Record<string, unknown>>(obj: T): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v !== undefined) out[k] = v;
  }
  return out;
}

const RECENT_ENQUIRY_KEY = 'lkp_recent_enquiries';

function hasRecentDuplicate(fingerprint: string): string | null {
  try {
    const raw = localStorage.getItem(RECENT_ENQUIRY_KEY);
    if (!raw) return null;
    const map = JSON.parse(raw) as Record<string, { enquiryId: string; ts: number }>;
    const entry = map[fingerprint];
    if (!entry) return null;
    if (Date.now() - entry.ts < 15 * 60 * 1000) {
      return entry.enquiryId;
    }
    return null;
  } catch {
    return null;
  }
}

function recordRecentDuplicate(fingerprint: string, enquiryId: string): void {
  try {
    const raw = localStorage.getItem(RECENT_ENQUIRY_KEY);
    const map = raw ? (JSON.parse(raw) as Record<string, { enquiryId: string; ts: number }>) : {};
    map[fingerprint] = { enquiryId, ts: Date.now() };
    localStorage.setItem(RECENT_ENQUIRY_KEY, JSON.stringify(map));
  } catch {
    // ignore storage errors
  }
}

// ---- Public Fetch (Strictly published/visible content only) ----
export async function fetchPublicSiteData(): Promise<PublicSiteData> {
  const [
    profileSnap,
    settingsSnap,
    heroSnap,
    classesSnap,
    facilitiesSnap,
    teachersSnap,
    galleryCatSnap,
    gallerySnap,
    admissionSetSnap,
    admissionDocsSnap,
    eventsSnap,
    noticesSnap,
    holidaysSnap,
    testimonialsSnap,
    socialSnap,
    prospectusSnap,
    publicStatsSnap,
  ] = await Promise.all([
    getDoc(doc(db, 'school_profile', 'main')).catch(() => null),
    getDoc(doc(db, 'school_settings', 'main')).catch(() => null),
    getDocs(query(collection(db, 'hero_banners'), where('enabled', '==', true), limit(5))).catch(() => null),
    getDocs(query(collection(db, 'classes'), where('isVisible', '==', true), limit(25))).catch(() => null),
    getDocs(query(collection(db, 'facilities'), where('isVisible', '==', true), limit(30))).catch(() => null),
    getDocs(query(collection(db, 'teachers'), where('isVisible', '==', true), limit(30))).catch(() => null),
    getDocs(query(collection(db, 'gallery_categories'), limit(30))).catch(() => null),
    getDocs(query(collection(db, 'gallery'), where('published', '==', true), limit(80))).catch(() => null),
    getDoc(doc(db, 'admission_settings', 'main')).catch(() => null),
    getDocs(query(collection(db, 'admission_documents'), limit(20))).catch(() => null),
    getDocs(query(collection(db, 'events'), where('published', '==', true), limit(60))).catch(() => null),
    getDocs(query(collection(db, 'notices'), where('published', '==', true), limit(60))).catch(() => null),
    getDocs(query(collection(db, 'holidays'), limit(120))).catch(() => null),
    getDocs(query(collection(db, 'testimonials'), where('published', '==', true), limit(30))).catch(() => null),
    getDocs(query(collection(db, 'social_links'), where('isVisible', '==', true), limit(15))).catch(() => null),
    getDoc(doc(db, 'prospectus_settings', 'main')).catch(() => null),
    getDoc(doc(db, 'site_stats', 'public')).catch(() => null),
  ]);

  const profile =
    profileSnap && profileSnap.exists()
      ? { ...DEFAULT_SCHOOL_PROFILE, ...(profileSnap.data() as Partial<SchoolProfile>) }
      : DEFAULT_SCHOOL_PROFILE;

  const settings =
    settingsSnap && settingsSnap.exists()
      ? { ...DEFAULT_SCHOOL_SETTINGS, ...(settingsSnap.data() as Partial<SchoolSettings>) }
      : DEFAULT_SCHOOL_SETTINGS;

  // Read hero banner visibility safely via public school_settings.heroBannerEnabled
  let heroBanner: HeroBanner | null = null;
  if (settings.heroBannerEnabled === false) {
    heroBanner = null;
  } else if (heroSnap && !heroSnap.empty) {
    const first = heroSnap.docs[0];
    heroBanner = { id: first.id, ...(first.data() as Omit<HeroBanner, 'id'>) };
  } else {
    heroBanner = DEFAULT_HERO_BANNER;
  }

  const classes = (
    classesSnap && !classesSnap.empty
      ? classesSnap.docs
          .map((d) => ({ id: d.id, ...(d.data() as Omit<ClassProgram, 'id'>) }))
          .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
      : DEFAULT_CLASSES
  ).filter(
    (cls) =>
      !cls.slug.toLowerCase().includes('daycare') &&
      !cls.name.toLowerCase().includes('daycare'),
  );

  const facilities =
    facilitiesSnap && !facilitiesSnap.empty
      ? facilitiesSnap.docs
          .map((d) => ({ id: d.id, ...(d.data() as Omit<Facility, 'id'>) }))
          .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
      : DEFAULT_FACILITIES;

  const teachers = teachersSnap
    ? teachersSnap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<Teacher, 'id'>) }))
        .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
    : [];

  const galleryCategories = galleryCatSnap
    ? galleryCatSnap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<GalleryCategory, 'id'>) }))
        .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
    : [];

  const gallery = gallerySnap
    ? gallerySnap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<GalleryItem, 'id'>) }))
        .sort((a, b) => (b.createdAt ?? '').localeCompare(a.createdAt ?? ''))
    : [];

  const admissionSettings =
    admissionSetSnap && admissionSetSnap.exists()
      ? { ...DEFAULT_ADMISSION_SETTINGS, ...(admissionSetSnap.data() as Partial<AdmissionSettings>) }
      : DEFAULT_ADMISSION_SETTINGS;

  const admissionDocuments = admissionDocsSnap
    ? admissionDocsSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AdmissionDocument, 'id'>) }))
    : [];

  const events = eventsSnap
    ? eventsSnap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<SchoolEvent, 'id'>) }))
        .sort((a, b) => (a.eventDate ?? '').localeCompare(b.eventDate ?? ''))
    : [];

  const notices = noticesSnap
    ? noticesSnap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<SchoolNotice, 'id'>) }))
        .sort((a, b) => (b.publishDate ?? '').localeCompare(a.publishDate ?? ''))
    : [];

  const holidays = holidaysSnap
    ? holidaysSnap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<Holiday, 'id'>) }))
        .sort((a, b) => (a.date ?? '').localeCompare(b.date ?? ''))
    : [];

  const testimonials = testimonialsSnap
    ? testimonialsSnap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<Testimonial, 'id'>) }))
        .sort((a, b) => (b.createdAt ?? '').localeCompare(a.createdAt ?? ''))
    : [];

  const socialLinks =
    socialSnap && !socialSnap.empty
      ? socialSnap.docs
          .map((d) => ({ id: d.id, ...(d.data() as Omit<SocialLink, 'id'>) }))
          .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
      : DEFAULT_SOCIAL_LINKS;

  const prospectusSettings =
    prospectusSnap && prospectusSnap.exists()
      ? { ...DEFAULT_PROSPECTUS_SETTINGS, ...(prospectusSnap.data() as Partial<ProspectusSettings>) }
      : DEFAULT_PROSPECTUS_SETTINGS;

  const rawPublicStats =
    publicStatsSnap && publicStatsSnap.exists()
      ? (publicStatsSnap.data() as Partial<PublicSiteStats>)
      : null;
  const publicStats: PublicSiteStats = {
    totalHits: typeof rawPublicStats?.totalHits === 'number' ? rawPublicStats.totalHits : 0,
    uniqueVisitors: typeof rawPublicStats?.uniqueVisitors === 'number' ? rawPublicStats.uniqueVisitors : 0,
    updatedAt: rawPublicStats?.updatedAt,
  };

  return {
    profile,
    settings,
    heroBanner,
    classes,
    facilities,
    teachers,
    galleryCategories,
    gallery,
    admissionSettings,
    admissionDocuments,
    events,
    notices,
    holidays,
    testimonials,
    socialLinks,
    prospectusSettings,
    publicStats,
  };
}

// ---- Public Form Submissions ----
export async function submitAdmissionEnquiry(input: {
  parentName: string;
  childName: string;
  childDob: string;
  classApplying: string;
  phone: string;
  whatsapp: string;
  email: string;
  residentialArea: string;
  message: string;
}): Promise<{ enquiryId: string; duplicate: boolean }> {
  const fingerprint = computeSubmissionFingerprint({
    phone: input.phone,
    childName: input.childName,
    classApplying: input.classApplying,
  });

  const existingId = hasRecentDuplicate(fingerprint);
  if (existingId) {
    return { enquiryId: existingId, duplicate: true };
  }

  const enquiryId = generateEnquiryId();
  const docId = safeDocId('enq');
  const timestamp = nowIso();

  const payload = {
    enquiryId,
    parentName: input.parentName.trim().slice(0, 120),
    childName: input.childName.trim().slice(0, 120),
    childDob: input.childDob.trim(),
    classApplying: input.classApplying.trim().slice(0, 80),
    phone: input.phone.trim().slice(0, 25),
    whatsapp: input.whatsapp.trim().slice(0, 25),
    email: input.email.trim().slice(0, 140),
    residentialArea: input.residentialArea.trim().slice(0, 160),
    message: input.message.trim().slice(0, 1200),
    status: 'New' as const,
    submissionFingerprint: fingerprint,
    createdAt: timestamp,
    updatedAt: timestamp,
  };

  try {
    await setDoc(doc(db, 'admission_enquiries', docId), payload);
    recordRecentDuplicate(fingerprint, enquiryId);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `admission_enquiries/${docId}`);
  }

  // Trigger optional server-side email/WhatsApp notification (best-effort, keys remain strictly on server)
  fetch('/api/notify-enquiry', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      type: 'admission',
      enquiryId,
      parentName: payload.parentName,
      childName: payload.childName,
      classApplying: payload.classApplying,
      phone: payload.phone,
      email: payload.email,
      residentialArea: payload.residentialArea,
    }),
  }).catch(() => {});

  return { enquiryId, duplicate: false };
}

export async function submitContactMessage(input: {
  name: string;
  phone: string;
  email: string;
  subject: string;
  message: string;
}): Promise<void> {
  const docId = safeDocId('msg');
  const payload = {
    name: input.name.trim().slice(0, 120),
    phone: input.phone.trim().slice(0, 25),
    email: input.email.trim().slice(0, 140),
    subject: input.subject.trim().slice(0, 160),
    message: input.message.trim().slice(0, 1500),
    status: 'New' as const,
    createdAt: nowIso(),
  };

  try {
    await setDoc(doc(db, 'contact_messages', docId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `contact_messages/${docId}`);
  }

  fetch('/api/notify-enquiry', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      type: 'contact',
      name: payload.name,
      phone: payload.phone,
      email: payload.email,
      subject: payload.subject,
    }),
  }).catch(() => {});
}

// ---- Admin Fetch (Includes drafts, disabled banners, private enquiries) ----
export interface AdminAllData extends PublicSiteData {
  heroBanners: HeroBanner[];
  enquiries: AdmissionEnquiry[];
  contactMessages: ContactMessage[];
  prospectusSettings: ProspectusSettings;
  analytics: DailyAnalytics[];
}

export async function fetchAdminData(): Promise<AdminAllData> {
  try {
    const [
      profileSnap,
      settingsSnap,
      heroSnap,
      classesSnap,
      facilitiesSnap,
      teachersSnap,
      galleryCatSnap,
      gallerySnap,
      admissionSetSnap,
      admissionDocsSnap,
      enquiriesSnap,
      contactsSnap,
      eventsSnap,
      noticesSnap,
      holidaysSnap,
      testimonialsSnap,
      socialSnap,
      prospectusSnap,
      analyticsSnap,
      publicStatsSnap,
    ] = await Promise.all([
      getDoc(doc(db, 'school_profile', 'main')),
      getDoc(doc(db, 'school_settings', 'main')),
      getDocs(query(collection(db, 'hero_banners'), limit(10))),
      getDocs(query(collection(db, 'classes'), limit(30))),
      getDocs(query(collection(db, 'facilities'), limit(40))),
      getDocs(query(collection(db, 'teachers'), limit(40))),
      getDocs(query(collection(db, 'gallery_categories'), limit(40))),
      getDocs(query(collection(db, 'gallery'), limit(120))),
      getDoc(doc(db, 'admission_settings', 'main')),
      getDocs(query(collection(db, 'admission_documents'), limit(30))),
      getDocs(query(collection(db, 'admission_enquiries'), limit(200))),
      getDocs(query(collection(db, 'contact_messages'), limit(200))),
      getDocs(query(collection(db, 'events'), limit(100))),
      getDocs(query(collection(db, 'notices'), limit(100))),
      getDocs(query(collection(db, 'holidays'), limit(200))),
      getDocs(query(collection(db, 'testimonials'), limit(60))),
      getDocs(query(collection(db, 'social_links'), limit(20))),
      getDoc(doc(db, 'prospectus_settings', 'main')).catch(() => null),
      getDocs(query(collection(db, 'site_analytics'), limit(365))).catch(() => null),
      getDoc(doc(db, 'site_stats', 'public')).catch(() => null),
    ]);

    const heroBanners = heroSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<HeroBanner, 'id'>) }));

    return {
      profile: profileSnap.exists()
        ? { ...DEFAULT_SCHOOL_PROFILE, ...(profileSnap.data() as Partial<SchoolProfile>) }
        : DEFAULT_SCHOOL_PROFILE,
      settings: settingsSnap.exists()
        ? { ...DEFAULT_SCHOOL_SETTINGS, ...(settingsSnap.data() as Partial<SchoolSettings>) }
        : DEFAULT_SCHOOL_SETTINGS,
      heroBanner: heroBanners[0] ?? DEFAULT_HERO_BANNER,
      heroBanners: heroBanners.length > 0 ? heroBanners : [DEFAULT_HERO_BANNER],
      classes: classesSnap.empty
        ? DEFAULT_CLASSES
        : classesSnap.docs
            .map((d) => ({ id: d.id, ...(d.data() as Omit<ClassProgram, 'id'>) }))
            .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0)),
      facilities: facilitiesSnap.empty
        ? DEFAULT_FACILITIES
        : facilitiesSnap.docs
            .map((d) => ({ id: d.id, ...(d.data() as Omit<Facility, 'id'>) }))
            .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0)),
      teachers: teachersSnap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<Teacher, 'id'>) }))
        .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0)),
      galleryCategories: galleryCatSnap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<GalleryCategory, 'id'>) }))
        .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0)),
      gallery: gallerySnap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<GalleryItem, 'id'>) }))
        .sort((a, b) => (b.createdAt ?? '').localeCompare(a.createdAt ?? '')),
      admissionSettings: admissionSetSnap.exists()
        ? { ...DEFAULT_ADMISSION_SETTINGS, ...(admissionSetSnap.data() as Partial<AdmissionSettings>) }
        : DEFAULT_ADMISSION_SETTINGS,
      admissionDocuments: admissionDocsSnap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<AdmissionDocument, 'id'>),
      })),
      enquiries: enquiriesSnap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<AdmissionEnquiry, 'id'>) }))
        .sort((a, b) => (b.createdAt ?? '').localeCompare(a.createdAt ?? '')),
      contactMessages: contactsSnap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<ContactMessage, 'id'>) }))
        .sort((a, b) => (b.createdAt ?? '').localeCompare(a.createdAt ?? '')),
      events: eventsSnap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<SchoolEvent, 'id'>) }))
        .sort((a, b) => (b.eventDate ?? '').localeCompare(a.eventDate ?? '')),
      notices: noticesSnap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<SchoolNotice, 'id'>) }))
        .sort((a, b) => (b.publishDate ?? '').localeCompare(a.publishDate ?? '')),
      holidays: holidaysSnap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<Holiday, 'id'>) }))
        .sort((a, b) => (a.date ?? '').localeCompare(b.date ?? '')),
      testimonials: testimonialsSnap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<Testimonial, 'id'>) }))
        .sort((a, b) => (b.createdAt ?? '').localeCompare(a.createdAt ?? '')),
      socialLinks: socialSnap.empty
        ? DEFAULT_SOCIAL_LINKS
        : socialSnap.docs
            .map((d) => ({ id: d.id, ...(d.data() as Omit<SocialLink, 'id'>) }))
            .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0)),
      prospectusSettings:
        prospectusSnap && prospectusSnap.exists()
          ? { ...DEFAULT_PROSPECTUS_SETTINGS, ...(prospectusSnap.data() as Partial<ProspectusSettings>) }
          : DEFAULT_PROSPECTUS_SETTINGS,
      analytics: analyticsSnap
        ? analyticsSnap.docs
            .map((d) => ({ ...(d.data() as DailyAnalytics), date: d.id }))
            .sort((a, b) => a.date.localeCompare(b.date))
        : [],
      publicStats:
        publicStatsSnap && publicStatsSnap.exists()
          ? {
              totalHits:
                typeof (publicStatsSnap.data() as Partial<PublicSiteStats>).totalHits === 'number'
                  ? (publicStatsSnap.data() as PublicSiteStats).totalHits
                  : 0,
              uniqueVisitors:
                typeof (publicStatsSnap.data() as Partial<PublicSiteStats>).uniqueVisitors === 'number'
                  ? (publicStatsSnap.data() as PublicSiteStats).uniqueVisitors
                  : 0,
              updatedAt: (publicStatsSnap.data() as Partial<PublicSiteStats>).updatedAt,
            }
          : { totalHits: 0, uniqueVisitors: 0 },
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'admin_dashboard');
  }
}

export async function checkIsAuthorizedAdmin(uid: string): Promise<AdminProfile | null> {
  try {
    const snap = await getDoc(doc(db, 'admins', uid));
    if (snap.exists()) {
      return snap.data() as AdminProfile;
    }
    return null;
  } catch {
    return null;
  }
}

// ---- Admin Mutations ----
export async function saveSchoolProfile(profile: SchoolProfile): Promise<void> {
  try {
    await setDoc(doc(db, 'school_profile', 'main'), stripUndefined({ ...profile, updatedAt: nowIso() }));
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'school_profile/main');
  }
}

export async function saveSchoolSettings(settings: SchoolSettings): Promise<void> {
  try {
    await setDoc(doc(db, 'school_settings', 'main'), stripUndefined({ ...settings, updatedAt: nowIso() }));
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'school_settings/main');
  }
}

export async function saveHeroBanner(banner: HeroBanner): Promise<void> {
  const { id, ...rest } = banner;
  const docId = id || 'main';
  try {
    await setDoc(doc(db, 'hero_banners', docId), stripUndefined({ ...rest, updatedAt: nowIso() }));
    const settingsSnap = await getDoc(doc(db, 'school_settings', 'main'));
    const currentSettings = settingsSnap.exists()
      ? { ...DEFAULT_SCHOOL_SETTINGS, ...(settingsSnap.data() as Partial<SchoolSettings>) }
      : DEFAULT_SCHOOL_SETTINGS;
    await setDoc(
      doc(db, 'school_settings', 'main'),
      stripUndefined({ ...currentSettings, heroBannerEnabled: banner.enabled, updatedAt: nowIso() }),
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `hero_banners/${docId}`);
  }
}

export async function saveClassProgram(item: ClassProgram): Promise<string> {
  const id = item.id || safeDocId('cls');
  const { id: _, ...rest } = item;
  try {
    await setDoc(doc(db, 'classes', id), stripUndefined({ ...rest, updatedAt: nowIso() }));
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `classes/${id}`);
  }
}

export async function deleteClassProgram(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'classes', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `classes/${id}`);
  }
}

export async function saveFacility(item: Facility): Promise<string> {
  const id = item.id || safeDocId('fac');
  const { id: _, ...rest } = item;
  try {
    await setDoc(doc(db, 'facilities', id), stripUndefined({ ...rest, updatedAt: nowIso() }));
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `facilities/${id}`);
  }
}

export async function deleteFacility(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'facilities', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `facilities/${id}`);
  }
}

export async function saveTeacher(item: Teacher): Promise<string> {
  const id = item.id || safeDocId('tch');
  const { id: _, ...rest } = item;
  try {
    await setDoc(doc(db, 'teachers', id), stripUndefined({ ...rest, updatedAt: nowIso() }));
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `teachers/${id}`);
  }
}

export async function deleteTeacher(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'teachers', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `teachers/${id}`);
  }
}

export async function saveGalleryCategory(item: GalleryCategory): Promise<string> {
  const id = item.id || safeDocId('gcat');
  const { id: _, ...rest } = item;
  try {
    await setDoc(doc(db, 'gallery_categories', id), stripUndefined(rest));
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `gallery_categories/${id}`);
  }
}

export async function deleteGalleryCategory(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'gallery_categories', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `gallery_categories/${id}`);
  }
}

export async function saveGalleryItem(item: GalleryItem): Promise<string> {
  const id = item.id || safeDocId('gal');
  const { id: _, ...rest } = item;
  try {
    await setDoc(doc(db, 'gallery', id), stripUndefined({ ...rest, createdAt: item.createdAt || nowIso() }));
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `gallery/${id}`);
  }
}

export async function deleteGalleryItem(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'gallery', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `gallery/${id}`);
  }
}

export async function saveAdmissionSettings(settings: AdmissionSettings): Promise<void> {
  try {
    await setDoc(doc(db, 'admission_settings', 'main'), stripUndefined({ ...settings, updatedAt: nowIso() }));
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'admission_settings/main');
  }
}

export async function saveAdmissionDocument(item: AdmissionDocument): Promise<string> {
  const id = item.id || safeDocId('adoc');
  const { id: _, ...rest } = item;
  try {
    await setDoc(doc(db, 'admission_documents', id), stripUndefined({ ...rest, updatedAt: nowIso() }));
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `admission_documents/${id}`);
  }
}

export async function deleteAdmissionDocument(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'admission_documents', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `admission_documents/${id}`);
  }
}

export async function updateAdmissionEnquiry(
  enquiry: AdmissionEnquiry,
  patch: { status: EnquiryStatus; internalNotes: string },
): Promise<void> {
  const { id, ...rest } = enquiry;
  try {
    await setDoc(
      doc(db, 'admission_enquiries', id),
      stripUndefined({
        ...rest,
        status: patch.status,
        internalNotes: patch.internalNotes.slice(0, 2000),
        updatedAt: nowIso(),
      }),
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `admission_enquiries/${id}`);
  }
}

export async function deleteAdmissionEnquiry(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'admission_enquiries', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `admission_enquiries/${id}`);
  }
}

export async function updateContactMessageStatus(
  msg: ContactMessage,
  status: ContactMessage['status'],
): Promise<void> {
  const { id, ...rest } = msg;
  try {
    await setDoc(doc(db, 'contact_messages', id), stripUndefined({ ...rest, status }));
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `contact_messages/${id}`);
  }
}

export async function deleteContactMessage(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'contact_messages', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `contact_messages/${id}`);
  }
}

export async function saveSchoolEvent(item: SchoolEvent): Promise<string> {
  const id = item.id || safeDocId('evt');
  const { id: _, ...rest } = item;
  try {
    await setDoc(
      doc(db, 'events', id),
      stripUndefined({
        ...rest,
        createdAt: item.createdAt || nowIso(),
        updatedAt: nowIso(),
      }),
    );
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `events/${id}`);
  }
}

export async function deleteSchoolEvent(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'events', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `events/${id}`);
  }
}

export async function saveSchoolNotice(item: SchoolNotice): Promise<string> {
  const id = item.id || safeDocId('ntc');
  const { id: _, ...rest } = item;
  try {
    await setDoc(
      doc(db, 'notices', id),
      stripUndefined({
        ...rest,
        createdAt: item.createdAt || nowIso(),
        updatedAt: nowIso(),
      }),
    );
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `notices/${id}`);
  }
}

export async function deleteSchoolNotice(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'notices', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `notices/${id}`);
  }
}

export async function saveHoliday(item: Holiday): Promise<string> {
  const id = item.id || safeDocId('hol');
  const { id: _, ...rest } = item;
  try {
    await setDoc(
      doc(db, 'holidays', id),
      stripUndefined({ ...rest, createdAt: item.createdAt || nowIso() }),
    );
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `holidays/${id}`);
  }
}

export async function deleteHoliday(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'holidays', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `holidays/${id}`);
  }
}

export async function saveTestimonial(item: Testimonial): Promise<string> {
  const id = item.id || safeDocId('tst');
  const { id: _, ...rest } = item;
  try {
    await setDoc(
      doc(db, 'testimonials', id),
      stripUndefined({ ...rest, createdAt: item.createdAt || nowIso() }),
    );
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `testimonials/${id}`);
  }
}

export async function deleteTestimonial(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'testimonials', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `testimonials/${id}`);
  }
}

export async function saveSocialLink(item: SocialLink): Promise<string> {
  const id = item.id || safeDocId('soc');
  const { id: _, ...rest } = item;
  try {
    await setDoc(doc(db, 'social_links', id), stripUndefined(rest));
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `social_links/${id}`);
  }
}

export async function deleteSocialLink(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'social_links', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `social_links/${id}`);
  }
}

export async function saveProspectusSettings(settings: ProspectusSettings): Promise<void> {
  try {
    await setDoc(doc(db, 'prospectus_settings', 'main'), stripUndefined({ ...settings, updatedAt: nowIso() }));
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'prospectus_settings/main');
  }
}

function buildEmptyDailyAnalytics(date: string, updatedAt: string): DailyAnalytics {
  return {
    date,
    pageViews: 0,
    uniqueVisitors: 0,
    prospectusOpens: 0,
    prospectusPrints: 0,
    visitModalOpens: 0,
    whatsappClicks: 0,
    callClicks: 0,
    mapClicks: 0,
    enquirySubmits: 0,
    scholarshipClicks: 0,
    updatedAt,
  };
}

function writeAnalyticsIncrements(metrics: AnalyticsMetricKey[]): void {
  if (typeof window === 'undefined' || metrics.length === 0) return;
  const today = new Date().toISOString().slice(0, 10);
  const ref = doc(db, 'site_analytics', today);
  const updatedAt = nowIso();
  const patch: Record<string, unknown> = { updatedAt };
  for (const m of metrics) {
    patch[m] = increment(1);
  }
  updateDoc(ref, patch).catch((err: { code?: string }) => {
    // Public visitors may receive permission-denied when the daily doc does not exist yet;
    // isValidDailyAnalyticsCreate enforces create-only without overwriting existing records.
    if (err?.code === 'not-found' || err?.code === 'permission-denied') {
      const initial: DailyAnalytics = buildEmptyDailyAnalytics(today, updatedAt);
      for (const m of metrics) {
        (initial as unknown as Record<string, number | string>)[m] = 1;
      }
      setDoc(ref, initial).catch(() => {});
    }
  });
}

// Privacy-safe best-effort daily aggregate event tracking (write-increment-only)
export function trackSiteEvent(metric: AnalyticsMetricKey, dedupeSessionKey?: string): void {
  if (typeof window === 'undefined') return;
  if (dedupeSessionKey) {
    try {
      const storageKey = `lk_evt_${dedupeSessionKey}`;
      if (window.sessionStorage.getItem(storageKey) === '1') return;
      window.sessionStorage.setItem(storageKey, '1');
    } catch {
      // Ignore storage errors
    }
  }
  writeAnalyticsIncrements([metric]);
}

function writePublicHitIncrement(isUniqueToday: boolean): void {
  if (typeof window === 'undefined') return;
  const ref = doc(db, 'site_stats', 'public');
  const updatedAt = nowIso();
  const patch: Record<string, unknown> = {
    totalHits: increment(1),
    updatedAt,
  };
  if (isUniqueToday) {
    patch.uniqueVisitors = increment(1);
  }
  updateDoc(ref, patch).catch((err: { code?: string }) => {
    if (err?.code === 'not-found' || err?.code === 'permission-denied') {
      const initial: PublicSiteStats = {
        totalHits: 1,
        uniqueVisitors: isUniqueToday ? 1 : 0,
        updatedAt,
      };
      setDoc(ref, initial).catch(() => {});
    }
  });
}

// Admin-only sync so the public hit counter reflects historical site_analytics totals.
export async function syncPublicHitCounter(totalHits: number, uniqueVisitors: number): Promise<void> {
  const payload: PublicSiteStats = {
    totalHits: Math.max(0, Math.floor(totalHits)),
    uniqueVisitors: Math.max(0, Math.floor(uniqueVisitors)),
    updatedAt: nowIso(),
  };
  try {
    await setDoc(doc(db, 'site_stats', 'public'), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'site_stats/public');
  }
}

// Tracks page hit count, per-page breakdown, public counter, and daily unique visitors (once per browser per day)
export function trackPageHit(
  route: string,
  routeMetric: AnalyticsMetricKey | null,
): { recorded: boolean; uniqueToday: boolean } {
  if (typeof window === 'undefined') return { recorded: false, uniqueToday: false };
  const today = new Date().toISOString().slice(0, 10);
  const metrics: AnalyticsMetricKey[] = ['pageViews'];
  let uniqueToday = false;

  try {
    const visitKey = `lk_uv_${today}`;
    if (window.localStorage.getItem(visitKey) !== '1') {
      window.localStorage.setItem(visitKey, '1');
      metrics.push('uniqueVisitors');
      uniqueToday = true;
    }
  } catch {
    // Ignore storage errors
  }

  try {
    const routeSessionKey = `lk_evt_pv_${today}_${route}`;
    if (window.sessionStorage.getItem(routeSessionKey) === '1') {
      return { recorded: false, uniqueToday: false };
    }
    window.sessionStorage.setItem(routeSessionKey, '1');
  } catch {
    // Ignore storage errors
  }

  if (routeMetric) {
    metrics.push(routeMetric);
  }
  writeAnalyticsIncrements(metrics);
  writePublicHitIncrement(uniqueToday);
  return { recorded: true, uniqueToday };
}

// Explicit user-triggered initialization (NEVER called on mount)
export async function initializeConfirmedSchoolDefaults(): Promise<void> {
  await Promise.all([
    saveSchoolProfile(DEFAULT_SCHOOL_PROFILE),
    saveSchoolSettings(DEFAULT_SCHOOL_SETTINGS),
    saveHeroBanner(DEFAULT_HERO_BANNER),
    saveAdmissionSettings(DEFAULT_ADMISSION_SETTINGS),
    saveProspectusSettings(DEFAULT_PROSPECTUS_SETTINGS),
    ...DEFAULT_CLASSES.map((c) => saveClassProgram(c)),
    ...DEFAULT_FACILITIES.map((f) => saveFacility(f)),
    ...DEFAULT_SOCIAL_LINKS.map((s) => saveSocialLink(s)),
  ]);
}
