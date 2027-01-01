import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  DEFAULT_ADMISSION_SETTINGS,
  DEFAULT_CLASSES,
  DEFAULT_FACILITIES,
  DEFAULT_HERO_BANNER,
  DEFAULT_PROSPECTUS_SETTINGS,
  DEFAULT_SCHOOL_PROFILE,
  DEFAULT_SCHOOL_SETTINGS,
  DEFAULT_SOCIAL_LINKS,
} from './data/defaults';
import { LanguageProvider, useLanguage } from './data/i18n';
import { applyColorTheme } from './data/themes';
import type { PageRoute, PublicSiteData } from './types/school';
import { auth, testConnection } from './lib/firebase';
import { fetchPublicSiteData, trackPageHit, trackSiteEvent } from './services/schoolService';
import { getRouteAnalyticsKey } from './utils/analytics';
import { ErrorBoundary } from './components/ErrorBoundary';
import { PublicLayout } from './components/PublicLayout';
import { HomePage } from './components/pages/HomePage';
import { AboutPage } from './components/pages/AboutPage';
import { ProgramsPage } from './components/pages/ProgramsPage';
import { FacilitiesPage } from './components/pages/FacilitiesPage';
import { ActivitiesPage } from './components/pages/ActivitiesPage';
import { GalleryPage } from './components/pages/GalleryPage';
import { AdmissionsPage } from './components/pages/AdmissionsPage';
import { EventsNoticesPage } from './components/pages/EventsNoticesPage';
import { ContactPage } from './components/pages/ContactPage';
import { TermsPage } from './components/pages/TermsPage';
import { PrivacyPolicyPage } from './components/pages/PrivacyPolicyPage';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { WelcomeSplash } from './components/WelcomeSplash';
import { ProspectusModal } from './components/ProspectusModal';
import { CampusVisitModal } from './components/CampusVisitModal';

const VALID_ROUTES = new Set<PageRoute>([
  '/',
  '/about',
  '/programs',
  '/facilities',
  '/activities',
  '/gallery',
  '/admissions',
  '/events',
  '/contact',
  '/terms',
  '/privacy',
  '/admin',
]);

function readCurrentRoute(): PageRoute {
  const path = window.location.pathname.replace(/\/+$/, '') || '/';
  if (path === '/admin/login') return '/admin';
  return VALID_ROUTES.has(path as PageRoute) ? (path as PageRoute) : '/';
}

const PAGE_TITLES: Record<PageRoute, string> = {
  '/': 'London Kids Preschool, Lohegaon | Playschool & Nursery Pune',
  '/about': 'About Us | Preschool & Nursery School in Lohegaon, Pune',
  '/programs': 'Playgroup, Nursery & Kindergarten in Lohegaon Pune',
  '/facilities': 'Campus Facilities & CCTV Safety | Preschool in Lohegaon',
  '/activities': 'Activities & Play Learning | Playschool in Lohegaon Pune',
  '/gallery': 'Campus Photos & Videos | London Kids Preschool, Lohegaon',
  '/admissions': 'Preschool Admission in Lohegaon | London Kids Pune',
  '/events': 'Events, Notices & Holidays | London Kids Lohegaon',
  '/contact': 'Contact & Directions | London Kids Preschool, Lohegaon',
  '/terms': 'Terms & Conditions | London Kids Preschool, Lohegaon',
  '/privacy': 'Privacy Policy | London Kids Preschool, Lohegaon',
  '/admin': 'Admin Portal | London Kids Preschool, Lohegaon',
};

const PAGE_DESCRIPTIONS: Record<PageRoute, string> = {
  '/': 'Preschool & playschool in Lohegaon, Pune by Hitarth Public Charitable Trust (E0009606 PUN). Playgroup, Nursery, KG, scholarships & CCTV safety. Enquire now.',
  '/about': 'About London Kids Preschool & Hitarth Public Charitable Trust (Reg No. E0009606 PUN), Lohegaon, Pune. Meet our Trustees, Principal, and teaching team.',
  '/programs': 'Explore Playgroup, Nursery, Junior KG, and Senior KG programs at our playschool and kindergarten in Lohegaon, Pune. Check age groups and timings.',
  '/facilities': 'Tour our smart classrooms, indoor and outdoor play areas, and CCTV-monitored preschool campus on Lohgaon-Shinde Vadgaon Road, Lohegaon, Pune.',
  '/activities': 'See activity-based learning, festival celebrations, crafts, rhymes, and play routines at our playschool in Lohegaon, Pune, Maharashtra.',
  '/gallery': 'Browse real campus photos, teaching team, scholarship info, trust banner, classroom murals & videos from London Kids Preschool, Lohegaon, Pune.',
  '/admissions': 'Preschool admission & scholarship in Lohegaon, Pune! Full scholarship up to ₹3.5L income, 50% up to ₹5L / two girl child. Apply online for Nursery & KG.',
  '/events': 'Stay updated with upcoming school events, parent notices, and the annual holiday calendar for London Kids Preschool, Lohegaon, Pune.',
  '/contact': 'Visit London Kids Preschool at Moje Chal, Lohgaon-Shinde Vadgaon Road, Lohegaon, Pune 411047. Call +91 9011011320 or message us on WhatsApp.',
  '/terms': 'Read the website terms and conditions for London Kids Preschool, Lohegaon, Pune, Maharashtra.',
  '/privacy': 'Learn how London Kids Preschool, Lohegaon protects parent and student enquiry information shared through our website.',
  '/admin': 'Authorized admin portal for London Kids Preschool, Lohegaon.',
};

const INITIAL_PUBLIC_DATA: PublicSiteData = {
  profile: DEFAULT_SCHOOL_PROFILE,
  settings: DEFAULT_SCHOOL_SETTINGS,
  heroBanner: DEFAULT_HERO_BANNER,
  classes: DEFAULT_CLASSES,
  facilities: DEFAULT_FACILITIES,
  teachers: [],
  galleryCategories: [],
  gallery: [],
  admissionSettings: DEFAULT_ADMISSION_SETTINGS,
  admissionDocuments: [],
  events: [],
  notices: [],
  holidays: [],
  testimonials: [],
  socialLinks: DEFAULT_SOCIAL_LINKS,
  prospectusSettings: DEFAULT_PROSPECTUS_SETTINGS,
  publicStats: { totalHits: 0, uniqueVisitors: 0 },
};

function setMetaProperty(attr: 'name' | 'property', key: string, content: string) {
  let el = document.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function setCanonicalUrl(url: string) {
  let link = document.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', url);
}

function AppContent() {
  const [route, setRoute] = useState<PageRoute>(readCurrentRoute);
  const [admissionClassPrefill, setAdmissionClassPrefill] = useState<string | undefined>(undefined);
  const [siteData, setSiteData] = useState<PublicSiteData>(INITIAL_PUBLIC_DATA);
  const [sessionHitBump, setSessionHitBump] = useState(0);
  const [sessionUvBump, setSessionUvBump] = useState(0);
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [prospectusOpen, setProspectusOpen] = useState(false);
  const [visitModalOpen, setVisitModalOpen] = useState(false);
  const [showSplash, setShowSplash] = useState<boolean>(() => {
    try {
      if (typeof window === 'undefined') return false;
      const path = window.location.pathname.replace(/\/+$/, '') || '/';
      if (path === '/admin' || path === '/admin/login') return false;
      return window.sessionStorage.getItem('lk_splash_seen') !== '1';
    } catch {
      return false;
    }
  });
  const { setLang } = useLanguage();

  const handleSplashFinish = useCallback(() => {
    try {
      window.sessionStorage.setItem('lk_splash_seen', '1');
    } catch {
      // ignore storage errors
    }
    setShowSplash(false);
  }, []);

  const loadPublicData = useCallback(async () => {
    try {
      const data = await fetchPublicSiteData();
      setSiteData(data);
      // Apply admin-configured defaults only if visitor hasn't explicitly chosen a preference
      try {
        if (!window.localStorage.getItem('lk_color_theme') && data.settings.defaultTheme) {
          applyColorTheme(data.settings.defaultTheme);
        }
        if (!window.localStorage.getItem('lk_lang') && data.settings.defaultLanguage) {
          setLang(data.settings.defaultLanguage);
        }
      } catch {
        // Ignore storage errors
      }
    } catch (err) {
      console.error('Failed to load school data:', err);
    }
  }, [setLang]);

  useEffect(() => {
    testConnection();
    loadPublicData();
  }, [loadPublicData]);

  useEffect(() => {
    if (route === '/admin') return;
    const result = trackPageHit(route, getRouteAnalyticsKey(route));
    if (result.recorded) {
      setSessionHitBump((v) => v + 1);
      if (result.uniqueToday) {
        setSessionUvBump((v) => v + 1);
      }
    }
  }, [route]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    const handlePop = () => setRoute(readCurrentRoute());
    window.addEventListener('popstate', handlePop);
    return () => window.removeEventListener('popstate', handlePop);
  }, []);

  // Dynamically sync SEO, OpenGraph, Twitter, and canonical URL for rich WhatsApp/Google previews
  useEffect(() => {
    const title =
      route === '/' && siteData.settings.siteTitle
        ? siteData.settings.siteTitle
        : PAGE_TITLES[route];
    const description =
      route === '/' && siteData.settings.metaDescription
        ? siteData.settings.metaDescription
        : PAGE_DESCRIPTIONS[route];
    const canonicalOrigin = 'https://www.lkpreschoollohegaon.in';
    const currentUrl = route === '/' ? `${canonicalOrigin}/` : `${canonicalOrigin}${route}`;
    const rawLogo = (siteData.profile.logoUrl || '/assets/aistudio/logo_a377b49b.jpeg').trim();
    const safeShareLogo = rawLogo.startsWith('/api/media/')
      ? '/assets/aistudio/logo_a377b49b.jpeg'
      : rawLogo;
    const absoluteLogo = /^https?:\/\//i.test(safeShareLogo)
      ? safeShareLogo
      : `${canonicalOrigin}${safeShareLogo.startsWith('/') ? safeShareLogo : `/${safeShareLogo}`}`;

    document.title = title;
    setMetaProperty('name', 'robots', route === '/admin' ? 'noindex, nofollow' : 'index, follow');
    setMetaProperty('name', 'description', description);
    setMetaProperty('property', 'og:title', title);
    setMetaProperty('property', 'og:description', description);
    setMetaProperty('property', 'og:url', currentUrl);
    setMetaProperty('property', 'og:image', absoluteLogo);
    setMetaProperty('name', 'twitter:title', title);
    setMetaProperty('name', 'twitter:description', description);
    setMetaProperty('name', 'twitter:image', absoluteLogo);
    setCanonicalUrl(currentUrl);
  }, [route, siteData.settings.siteTitle, siteData.settings.metaDescription, siteData.profile.logoUrl]);

  const navigate = useCallback((nextRoute: PageRoute, options?: { classFilter?: string }) => {
    if (options?.classFilter) {
      setAdmissionClassPrefill(options.classFilter);
    } else if (nextRoute !== '/admissions') {
      setAdmissionClassPrefill(undefined);
    }
    if (window.location.pathname !== nextRoute) {
      window.history.pushState({}, '', nextRoute);
    }
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  if (route === '/admin') {
    return (
      <AdminDashboard
        user={user}
        authReady={authReady}
        onNavigate={navigate}
        onPublicDataRefresh={loadPublicData}
      />
    );
  }

  const canShowProspectus =
    siteData.settings.showProspectusButton !== false &&
    siteData.prospectusSettings?.enabled !== false;
  const canShowBookVisit = siteData.settings.showBookVisitButton !== false;
  const canShowSplash = showSplash && siteData.settings.showWelcomeSplash !== false;

  const openProspectus = canShowProspectus
    ? () => {
        trackSiteEvent('prospectusOpens');
        setProspectusOpen(true);
      }
    : undefined;

  const openBookVisit = canShowBookVisit
    ? () => {
        trackSiteEvent('visitModalOpens');
        setVisitModalOpen(true);
      }
    : undefined;

  return (
    <>
      {canShowSplash && (
        <WelcomeSplash
          logoUrl={siteData.profile.logoUrl}
          schoolName={siteData.profile.schoolName}
          onFinish={handleSplashFinish}
        />
      )}
      <PublicLayout
        currentRoute={route}
        onNavigate={navigate}
        profile={siteData.profile}
        settings={siteData.settings}
        socialLinks={siteData.socialLinks}
        footerNote={siteData.settings.footerNote}
        publicStats={{
          totalHits: (siteData.publicStats?.totalHits ?? 0) + sessionHitBump,
          uniqueVisitors: (siteData.publicStats?.uniqueVisitors ?? 0) + sessionUvBump,
        }}
      >
        {route === '/' && (
          <HomePage
            data={{
              ...siteData,
              publicStats: {
                totalHits: (siteData.publicStats?.totalHits ?? 0) + sessionHitBump,
                uniqueVisitors: (siteData.publicStats?.uniqueVisitors ?? 0) + sessionUvBump,
              },
            }}
            onNavigate={navigate}
            onOpenProspectus={openProspectus}
            onOpenBookVisit={openBookVisit}
          />
        )}
        {route === '/about' && <AboutPage data={siteData} onNavigate={navigate} />}
        {route === '/programs' && <ProgramsPage data={siteData} onNavigate={navigate} />}
        {route === '/facilities' && <FacilitiesPage data={siteData} onNavigate={navigate} />}
        {route === '/activities' && <ActivitiesPage data={siteData} onNavigate={navigate} />}
        {route === '/gallery' && <GalleryPage data={siteData} />}
        {route === '/admissions' && (
          <AdmissionsPage
            data={siteData}
            initialClass={admissionClassPrefill}
            onNavigate={navigate}
            onOpenProspectus={openProspectus}
            onOpenBookVisit={openBookVisit}
          />
        )}
        {route === '/events' && <EventsNoticesPage data={siteData} />}
        {route === '/contact' && <ContactPage data={siteData} onNavigate={navigate} />}
        {route === '/terms' && <TermsPage data={siteData} onNavigate={navigate} />}
        {route === '/privacy' && <PrivacyPolicyPage data={siteData} onNavigate={navigate} />}
      </PublicLayout>

      <ProspectusModal
        open={prospectusOpen}
        onClose={() => setProspectusOpen(false)}
        data={siteData}
      />
      <CampusVisitModal
        open={visitModalOpen}
        onClose={() => setVisitModalOpen(false)}
        data={siteData}
      />
    </>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <LanguageProvider>
        <AppContent />
      </LanguageProvider>
    </ErrorBoundary>
  );
}
