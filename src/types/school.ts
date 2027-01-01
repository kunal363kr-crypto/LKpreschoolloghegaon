export type AccentTone = 'yellow' | 'sky' | 'pink' | 'purple';

export type PageRoute =
  | '/'
  | '/about'
  | '/programs'
  | '/facilities'
  | '/activities'
  | '/gallery'
  | '/admissions'
  | '/events'
  | '/contact'
  | '/terms'
  | '/privacy'
  | '/admin';

export interface SchoolProfile {
  schoolName: string;
  tagline: string;
  address: string;
  contactNumber: string;
  admissionNumber: string;
  whatsappNumber: string;
  centreHead: string;
  email: string;
  experienceYears: string;
  timings: string;
  timingsConfirmed: boolean;
  mapsUrl: string;
  mapsEmbedUrl: string;
  logoUrl: string;
  aboutSummary: string;
  vision: string;
  mission: string;
  methodology: string;
  centreHeadMessage: string;
  admissionsOpenBadge: string;
  updatedAt?: string;
}

export type DefaultThemeOption = 'navy' | 'maroon' | 'sky' | 'forest' | 'plum';
export type DefaultLanguageOption = 'en' | 'hi' | 'mr';

export interface SchoolSettings {
  siteTitle: string;
  metaDescription: string;
  footerNote: string;
  showTestimonials: boolean;
  showGallery: boolean;
  showHolidays: boolean;
  showPrincipal?: boolean;
  heroBannerEnabled?: boolean;
  defaultTheme?: DefaultThemeOption;
  defaultLanguage?: DefaultLanguageOption;
  showProspectusButton?: boolean;
  showBookVisitButton?: boolean;
  showLanguageSwitcher?: boolean;
  showThemeSwitcher?: boolean;
  showDarkModeToggle?: boolean;
  showWelcomeSplash?: boolean;
  showPrintableCalendar?: boolean;
  showVideosSection?: boolean;
  showReviewsSection?: boolean;
  showCampusMapSection?: boolean;
  showFaqSection?: boolean;
  visitSlots?: string;
  updatedAt?: string;
}

export interface ProspectusSettings {
  enabled: boolean;
  heading: string;
  tagline: string;
  note: string;
  qrLabel: string;
  externalPdfUrl: string;
  showLeadership: boolean;
  showFacilities: boolean;
  showDocuments: boolean;
  showSteps: boolean;
  showQrCode: boolean;
  updatedAt?: string;
}

export type AnalyticsMetricKey =
  | 'pageViews'
  | 'uniqueVisitors'
  | 'prospectusOpens'
  | 'prospectusPrints'
  | 'visitModalOpens'
  | 'whatsappClicks'
  | 'callClicks'
  | 'mapClicks'
  | 'enquirySubmits'
  | 'scholarshipClicks'
  | 'pvHome'
  | 'pvAbout'
  | 'pvPrograms'
  | 'pvFacilities'
  | 'pvActivities'
  | 'pvGallery'
  | 'pvAdmissions'
  | 'pvEvents'
  | 'pvContact';

export interface DailyAnalytics {
  date: string; // YYYY-MM-DD
  pageViews: number;
  uniqueVisitors?: number;
  prospectusOpens: number;
  prospectusPrints: number;
  visitModalOpens: number;
  whatsappClicks: number;
  callClicks: number;
  mapClicks: number;
  enquirySubmits: number;
  scholarshipClicks?: number;
  pvHome?: number;
  pvAbout?: number;
  pvPrograms?: number;
  pvFacilities?: number;
  pvActivities?: number;
  pvGallery?: number;
  pvAdmissions?: number;
  pvEvents?: number;
  pvContact?: number;
  updatedAt?: string;
}

export interface PublicSiteStats {
  totalHits: number;
  uniqueVisitors?: number;
  updatedAt?: string;
}

export interface HeroBanner {
  id: string;
  heading: string;
  subtitle: string;
  ctaText: string;
  ctaLink: string;
  desktopImageUrl: string;
  mobileImageUrl: string;
  enabled: boolean;
  updatedAt?: string;
}

export interface ClassProgram {
  id: string;
  name: string;
  slug: string;
  ageGroup: string;
  ageConfirmed?: boolean;
  timings: string;
  description: string;
  activities: string[];
  admissionsOpen: boolean;
  accent: AccentTone;
  sortOrder: number;
  isVisible: boolean;
  updatedAt?: string;
}

export interface Facility {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  category: string;
  accent: AccentTone;
  sortOrder: number;
  isVisible: boolean;
  updatedAt?: string;
}

export interface Teacher {
  id: string;
  name: string;
  role: string;
  qualification: string;
  experience: string;
  bio: string;
  photoUrl: string;
  sortOrder: number;
  isVisible: boolean;
  updatedAt?: string;
}

export interface GalleryCategory {
  id: string;
  name: string;
  description: string;
  sortOrder: number;
}

export interface GalleryItem {
  id: string;
  title: string;
  mediaType: 'photo' | 'video';
  category: string;
  url: string;
  caption: string;
  eventDate: string;
  consentConfirmed: boolean;
  published: boolean;
  createdAt?: string;
}

export interface AdmissionSettings {
  isOpen: boolean;
  academicYear: string;
  statusNote: string;
  brochureUrl: string;
  brochureLabel: string;
  procedureSteps: string[];
  requiredDocuments: string[];
  updatedAt?: string;
}

export interface AdmissionDocument {
  id: string;
  title: string;
  description: string;
  fileUrl: string;
  updatedAt?: string;
}

export type EnquiryStatus = 'New' | 'Contacted' | 'Follow-up' | 'Admitted' | 'Rejected';

export interface AdmissionEnquiry {
  id: string;
  enquiryId: string;
  parentName: string;
  childName: string;
  childDob: string;
  classApplying: string;
  phone: string;
  whatsapp: string;
  email: string;
  residentialArea: string;
  message: string;
  status: EnquiryStatus;
  internalNotes: string;
  submissionFingerprint: string;
  createdAt: string;
  updatedAt: string;
}

export type ContactStatus = 'New' | 'Replied' | 'Archived';

export interface ContactMessage {
  id: string;
  name: string;
  phone: string;
  email: string;
  subject: string;
  message: string;
  status: ContactStatus;
  createdAt: string;
}

export type EventStatus = 'upcoming' | 'completed';

export interface SchoolEvent {
  id: string;
  title: string;
  category: string;
  eventDate: string; // YYYY-MM-DD
  eventTime: string;
  venue: string;
  description: string;
  bannerUrl: string;
  status: EventStatus;
  featured: boolean;
  published: boolean;
  publishAt: string;
  createdAt?: string;
  updatedAt?: string;
}

export type NoticeCategory =
  | 'General Announcement'
  | 'Holiday Notice'
  | 'Examination Notice'
  | 'Admission Notice'
  | 'Important Announcement'
  | 'Parent Information';

export interface SchoolNotice {
  id: string;
  title: string;
  category: NoticeCategory;
  description: string;
  publishDate: string; // YYYY-MM-DD
  expiryDate: string; // YYYY-MM-DD or ''
  attachmentUrl: string;
  attachmentName: string;
  imageUrl: string;
  isImportant: boolean;
  isPinned: boolean;
  published: boolean;
  archived: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export type HolidayType = 'Holiday' | 'Festival' | 'Special Activity';

export interface Holiday {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD or ''
  type: HolidayType;
  description: string;
  createdAt?: string;
}

export interface Testimonial {
  id: string;
  parentName: string;
  childClass: string;
  quote: string;
  published: boolean;
  createdAt?: string;
}

export type SocialPlatform = 'YouTube' | 'Instagram' | 'Facebook' | 'WhatsApp' | 'Website';

export interface SocialLink {
  id: string;
  platform: SocialPlatform;
  label: string;
  url: string;
  isVisible: boolean;
  sortOrder: number;
}

export interface AdminProfile {
  uid: string;
  email: string;
  name: string;
  role: 'super_admin' | 'admin';
  createdAt?: string;
}

export interface PublicSiteData {
  profile: SchoolProfile;
  settings: SchoolSettings;
  heroBanner: HeroBanner | null;
  classes: ClassProgram[];
  facilities: Facility[];
  teachers: Teacher[];
  galleryCategories: GalleryCategory[];
  gallery: GalleryItem[];
  admissionSettings: AdmissionSettings;
  admissionDocuments: AdmissionDocument[];
  events: SchoolEvent[];
  notices: SchoolNotice[];
  holidays: Holiday[];
  testimonials: Testimonial[];
  socialLinks: SocialLink[];
  prospectusSettings?: ProspectusSettings;
  publicStats?: PublicSiteStats;
}
