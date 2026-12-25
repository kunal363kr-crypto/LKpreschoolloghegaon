import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  DEFAULT_ADMISSION_SETTINGS,
  DEFAULT_CLASSES,
  DEFAULT_FACILITIES,
  DEFAULT_HERO_BANNER,
  DEFAULT_SCHOOL_PROFILE,
  DEFAULT_SCHOOL_SETTINGS,
  DEFAULT_SOCIAL_LINKS,
} from './data/defaults';
import type { PageRoute, PublicSiteData } from './types/school';
import { auth, testConnection } from './lib/firebase';
import { fetchPublicSiteData } from './services/schoolService';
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
  '/': 'London Kids Preschool, Lohegaon | Pune',
  '/about': 'About Us | London Kids Preschool, Lohegaon',
  '/programs': 'Classes & Programs | London Kids Preschool, Lohegaon',
  '/facilities': 'Facilities | London Kids Preschool, Lohegaon',
  '/activities': 'Activities | London Kids Preschool, Lohegaon',
  '/gallery': 'Gallery | London Kids Preschool, Lohegaon',
  '/admissions': 'Admissions | London Kids Preschool, Lohegaon',
  '/events': 'Events & Notices | London Kids Preschool, Lohegaon',
  '/contact': 'Contact Us | London Kids Preschool, Lohegaon',
  '/terms': 'Developer Terms & Conditions | London Kids Preschool, Lohegaon',
  '/privacy': 'Privacy Policy | London Kids Preschool, Lohegaon',
  '/admin': 'Admin Portal | London Kids Preschool, Lohegaon',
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
};

function AppContent() {
  const [route, setRoute] = useState<PageRoute>(readCurrentRoute);
  const [admissionClassPrefill, setAdmissionClassPrefill] = useState<string | undefined>(undefined);
  const [siteData, setSiteData] = useState<PublicSiteData>(INITIAL_PUBLIC_DATA);
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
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
    } catch (err) {
      console.error('Failed to load school data:', err);
    }
  }, []);

  useEffect(() => {
    testConnection();
    loadPublicData();
  }, [loadPublicData]);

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

  useEffect(() => {
    document.title =
      route === '/' && siteData.settings.siteTitle
        ? siteData.settings.siteTitle
        : PAGE_TITLES[route];

    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc && siteData.settings.metaDescription) {
      metaDesc.setAttribute('content', siteData.settings.metaDescription);
    }
  }, [route, siteData.settings.siteTitle, siteData.settings.metaDescription]);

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

  return (
    <>
      {showSplash && (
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
        socialLinks={siteData.socialLinks}
        footerNote={siteData.settings.footerNote}
      >
        {route === '/' && <HomePage data={siteData} onNavigate={navigate} />}
        {route === '/about' && <AboutPage data={siteData} onNavigate={navigate} />}
        {route === '/programs' && <ProgramsPage data={siteData} onNavigate={navigate} />}
        {route === '/facilities' && <FacilitiesPage data={siteData} onNavigate={navigate} />}
        {route === '/activities' && <ActivitiesPage data={siteData} onNavigate={navigate} />}
        {route === '/gallery' && <GalleryPage data={siteData} />}
        {route === '/admissions' && (
          <AdmissionsPage data={siteData} initialClass={admissionClassPrefill} />
        )}
        {route === '/events' && <EventsNoticesPage data={siteData} />}
        {route === '/contact' && <ContactPage data={siteData} />}
        {route === '/terms' && <TermsPage data={siteData} onNavigate={navigate} />}
        {route === '/privacy' && <PrivacyPolicyPage data={siteData} onNavigate={navigate} />}
      </PublicLayout>
    </>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppContent />
    </ErrorBoundary>
  );
}
