import { useEffect, useRef, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  LayoutDashboard,
  School,
  Image as ImageIcon,
  Info,
  GraduationCap,
  Building2,
  Camera,
  ClipboardList,
  Calendar,
  FileText,
  CalendarDays,
  Users,
  MessageSquareQuote,
  Phone,
  Share2,
  Settings,
  LogOut,
  Menu,
  X,
  ArrowLeft,
  Cloud,
  BarChart3,
  BookOpen,
  Eye,
} from 'lucide-react';
import { ADMIN_EMAILS, ALLOWED_ADMIN_LOGINS, DEFAULT_PROSPECTUS_SETTINGS } from '../../data/defaults';
import { logOut, signInWithGoogle } from '../../lib/firebase';
import {
  fetchAdminData,
  fetchPublicSiteData,
  initializeConfirmedSchoolDefaults,
  syncPublicHitCounter,
  type AdminAllData,
} from '../../services/schoolService';
import type { PageRoute, ProspectusSettings } from '../../types/school';
import { formatReadableDate } from '../../utils/calendar';
import { SchoolLogo } from '../SchoolLogo';
import { ProspectusModal } from '../ProspectusModal';
import { AdminLoginGate, type AdminIdSession } from './AdminLoginGate';
import { AdminAdmissionsTab } from './AdminAdmissionsTab';
import { AdminEventsTab, AdminHolidaysTab, AdminNoticesTab } from './AdminEventsNoticesTab';
import { AdminAnalyticsTab } from './AdminAnalyticsTab';
import { computeHitSummary } from '../../utils/analytics';
import { AdminProspectusTab } from './AdminProspectusTab';
import {
  AdminAboutTab,
  AdminClassesTab,
  AdminContactDetailsTab,
  AdminFacilitiesTab,
  AdminGalleryTab,
  AdminHeroBannerTab,
  AdminProfileTab,
  AdminSettingsTab,
  AdminSocialLinksTab,
  AdminTeachersTab,
  AdminTestimonialsTab,
} from './AdminContentTabs';
import { runAdminWrite } from './adminAction';

interface AdminDashboardProps {
  user: User | null;
  authReady: boolean;
  onNavigate: (route: PageRoute) => void;
  onPublicDataRefresh: () => Promise<void>;
}

type SectionId =
  | 'overview'
  | 'analytics'
  | 'prospectus'
  | 'profile'
  | 'hero'
  | 'about'
  | 'classes'
  | 'facilities'
  | 'gallery'
  | 'admissions'
  | 'events'
  | 'notices'
  | 'holidays'
  | 'teachers'
  | 'testimonials'
  | 'contact'
  | 'social'
  | 'settings';

const NAV_ITEMS: { id: SectionId; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'prospectus', label: 'Prospectus', icon: BookOpen },
  { id: 'profile', label: 'School Profile', icon: School },
  { id: 'hero', label: 'Hero Banner', icon: ImageIcon },
  { id: 'about', label: 'About School', icon: Info },
  { id: 'classes', label: 'Classes', icon: GraduationCap },
  { id: 'facilities', label: 'Facilities', icon: Building2 },
  { id: 'gallery', label: 'Gallery', icon: Camera },
  { id: 'admissions', label: 'Admissions', icon: ClipboardList },
  { id: 'events', label: 'Events', icon: Calendar },
  { id: 'notices', label: 'Notices', icon: FileText },
  { id: 'holidays', label: 'Holiday Calendar', icon: CalendarDays },
  { id: 'teachers', label: 'Principal & Trustees', icon: Users },
  { id: 'testimonials', label: 'Testimonials', icon: MessageSquareQuote },
  { id: 'contact', label: 'Contact Details', icon: Phone },
  { id: 'social', label: 'Social Links', icon: Share2 },
  { id: 'settings', label: 'Website Settings', icon: Settings },
];

export function AdminDashboard({
  user,
  authReady,
  onNavigate,
  onPublicDataRefresh,
}: AdminDashboardProps) {
  const [section, setSection] = useState<SectionId>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [googleAdmin, setGoogleAdmin] = useState<boolean | null>(null);
  const [idSession, setIdSession] = useState<AdminIdSession | null>(null);
  const [data, setData] = useState<AdminAllData | null>(null);
  const [loading, setLoading] = useState(false);
  const [authError, setAuthError] = useState('');
  const [toast, setToast] = useState('');
  const [previewProspectus, setPreviewProspectus] = useState<ProspectusSettings | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const notify = (msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    const isGuidance = /google|permission|could not/i.test(msg);
    toastTimerRef.current = window.setTimeout(() => setToast(''), isGuidance ? 6000 : 3500);
  };

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const loadDashboardData = async (hasGoogleAdmin: boolean) => {
    if (hasGoogleAdmin) {
      const adminData = await fetchAdminData();
      const summary = computeHitSummary(adminData.analytics);
      const publicTotal = adminData.publicStats?.totalHits ?? 0;
      const publicUv = adminData.publicStats?.uniqueVisitors ?? 0;
      if (summary.allTimeHits > publicTotal || summary.allTimeUniqueVisitors > publicUv) {
        const nextTotal = Math.max(summary.allTimeHits, publicTotal);
        const nextUv = Math.max(summary.allTimeUniqueVisitors, publicUv);
        syncPublicHitCounter(nextTotal, nextUv).catch(() => {});
        adminData.publicStats = { totalHits: nextTotal, uniqueVisitors: nextUv };
      }
      setData(adminData);
      return;
    }
    const pub = await fetchPublicSiteData();
    setData({
      ...pub,
      heroBanners: pub.heroBanner ? [pub.heroBanner] : [],
      enquiries: [],
      contactMessages: [],
      prospectusSettings: pub.prospectusSettings ?? DEFAULT_PROSPECTUS_SETTINGS,
      analytics: [],
    });
  };

  const refresh = async () => {
    if (googleAdmin) {
      await loadDashboardData(true);
    } else {
      await loadDashboardData(false);
      notify('Sign in with your verified Admin Email & Password to save changes to the cloud database.');
    }
    await onPublicDataRefresh();
  };

  useEffect(() => {
    if (!authReady) return;
    if (!user) {
      setGoogleAdmin(false);
      return;
    }

    let active = true;
    const email = user.email?.toLowerCase() ?? '';
    const isAllowlistedEmail = ADMIN_EMAILS.includes(email);

    if (!isAllowlistedEmail) {
      logOut().catch(() => {});
      if (active) {
        setGoogleAdmin(false);
        setAuthError(
          `Access denied for ${user.email || 'this account'}. Only ${ADMIN_EMAILS.join(' and ')} are allowed.`,
        );
      }
      return () => {
        active = false;
      };
    }

    setGoogleAdmin(Boolean(user.emailVerified));
    return () => {
      active = false;
    };
  }, [authReady, user]);

  useEffect(() => {
    if (googleAdmin === null) return;
    if (!googleAdmin && !idSession) {
      setData(null);
      return;
    }

    let active = true;
    setLoading(true);
    (async () => {
      try {
        if (idSession && !googleAdmin) {
          const check = await fetch('/api/admin/session', {
            headers: { Authorization: `Bearer ${idSession.token}` },
          });
          if (!check.ok) {
            if (active) {
              setIdSession(null);
              setData(null);
              setAuthError('Your admin session expired. Please sign in again.');
            }
            return;
          }
        }
        await loadDashboardData(Boolean(googleAdmin));
        if (active) setAuthError('');
      } catch (err) {
        console.error(err);
        if (active) {
          setAuthError('Could not load dashboard data. Please confirm Firestore rules and try again.');
        }
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [googleAdmin, idSession]);

  const handleRefreshVerification = async () => {
    if (!user) return;
    setAuthError('');
    try {
      await user.reload();
      const email = user.email?.toLowerCase() ?? '';
      if (!ADMIN_EMAILS.includes(email)) {
        await logOut();
        setGoogleAdmin(false);
        setAuthError(`Only ${ADMIN_EMAILS.join(' and ')} are allowed.`);
        return;
      }
      setGoogleAdmin(Boolean(user.emailVerified));
      if (!user.emailVerified) {
        setAuthError('Email is not verified yet. Please click the verification link in your inbox first.');
      }
    } catch {
      setAuthError('Could not refresh verification status. Please sign in again.');
    }
  };

  const handleGoogleSignIn = async (loginHint: string) => {
    setAuthError('');
    const normalizedHint = loginHint.trim().toLowerCase();
    if (!ADMIN_EMAILS.includes(normalizedHint)) {
      setAuthError(`Only ${ADMIN_EMAILS.join(' and ')} are allowed.`);
      return;
    }
    try {
      const cred = await signInWithGoogle(normalizedHint);
      const email = cred.user.email?.toLowerCase() ?? '';
      const authorized = cred.user.emailVerified && ADMIN_EMAILS.includes(email);
      if (!authorized) {
        await logOut();
        setGoogleAdmin(false);
        setAuthError(
          `Access denied for ${cred.user.email || 'this account'}. Only ${ADMIN_EMAILS.join(' and ')} can sign in.`,
        );
        return;
      }
      setGoogleAdmin(true);
    } catch (err) {
      const code = (err as { code?: string })?.code || '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        return;
      }
      if (code === 'auth/popup-blocked') {
        setAuthError(
          'Browser blocked the Google sign-in popup. Please allow popups for this site and try again.',
        );
        return;
      }
      if (code === 'auth/unauthorized-domain') {
        const host = typeof window !== 'undefined' ? window.location.hostname : 'this domain';
        const isWwwMismatch = host === 'www.lkpreschoollohegaon.in';
        setAuthError(
          isWwwMismatch
            ? `Add "www.lkpreschoollohegaon.in" (with "www.") in Firebase Console → Authentication → Settings → Authorized domains. Only "lkpreschoollohegaon.in" without "www." is currently added. (${code})`
            : `Google Sign-In is not authorized for "${host}". Add "${host}" in Firebase Console → Authentication → Settings → Authorized domains. (${code})`,
        );
        return;
      }
      if (code === 'auth/operation-not-allowed') {
        setAuthError(
          `Google Sign-In is currently disabled in Firebase Console. Enable Authentication → Sign-in method → Google. (${code})`,
        );
        return;
      }
      if (code === 'auth/web-storage-unsupported') {
        setAuthError(
          `Your browser blocked storage/cookies required for Google Sign-In. Open this link directly in Chrome or Safari (not inside an in-app browser). (${code})`,
        );
        return;
      }
      if (code === 'auth/network-request-failed') {
        setAuthError(
          `Network error during Google Sign-In. Check your internet connection and try again. (${code})`,
        );
        return;
      }
      if (code === 'auth/internal-error') {
        setAuthError(
          `Google Sign-In could not finish inside this window. Try opening the site in a new browser tab or use Password Sign-In below. (${code})`,
        );
        return;
      }
      if (code === 'auth/user-disabled') {
        setAuthError(`This Google account has been disabled in Firebase Authentication. (${code})`);
        return;
      }
      console.error('Google Sign-In error:', code, err);
      setAuthError(
        code
          ? `Could not complete Google Sign-In (${code}). Try opening the link in a new tab or use Password Sign-In below.`
          : 'Could not complete Google Sign-In. Try opening the link in a new tab or use Password Sign-In below.',
      );
    }
  };

  const handleSignOutAll = async () => {
    if (idSession) {
      fetch('/api/admin/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${idSession.token}` },
      }).catch(() => {});
      setIdSession(null);
    }
    if (user) {
      await logOut();
    }
    setData(null);
  };

  const validIdSession =
    idSession &&
    ALLOWED_ADMIN_LOGINS.map((x) => x.toLowerCase()).includes(idSession.adminId.toLowerCase())
      ? idSession
      : null;
  const isAuthenticated = Boolean(googleAdmin || validIdSession);

  if (!authReady || (user && googleAdmin === null)) {
    return (
      <div className="min-h-screen bg-lk-cream flex items-center justify-center p-6">
        <p className="text-sm text-school-navy/75 font-medium">Checking administrator access...</p>
      </div>
    );
  }

  // Protected Login Gate — Authorized Google Sign-In or Email / Admin ID & Password
  if (!isAuthenticated) {
    return (
      <AdminLoginGate
        user={user}
        emailAuthorized={Boolean(googleAdmin)}
        authError={authError}
        onGoogleSignIn={handleGoogleSignIn}
        onEmailSignOut={logOut}
        onEmailVerifiedRefresh={handleRefreshVerification}
        onAdminIdAuthenticated={(session) => {
          setAuthError('');
          setIdSession(session);
        }}
        onNavigate={onNavigate}
      />
    );
  }

  const displayIdentity = googleAdmin && user?.email ? user.email : idSession?.adminId || 'Admin';
  const totalEnquiries = data?.enquiries.length ?? 0;
  const newEnquiries = data?.enquiries.filter((e) => e.status === 'New').length ?? 0;
  const admittedCount = data?.enquiries.filter((e) => e.status === 'Admitted').length ?? 0;
  const upcomingEvents = data?.events.filter((e) => e.published && e.status === 'upcoming').length ?? 0;
  const publishedNotices = data?.notices.filter((n) => n.published && !n.archived).length ?? 0;

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex">
      {/* Dark Navy Sidebar (#263D59) */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-40 h-screen w-64 bg-school-navy text-white border-r border-school-navy-deep flex flex-col transition-transform duration-200 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="h-16 px-5 border-b border-white/10 flex items-center justify-between">
          <button type="button" onClick={() => onNavigate('/')} className="flex items-center gap-2.5 cursor-pointer">
            <SchoolLogo logoUrl={data?.profile.logoUrl} compact />
            <span className="font-display font-bold text-white text-sm whitespace-nowrap">London Kids Admin</span>
          </button>
          <button type="button" onClick={() => setSidebarOpen(false)} aria-label="Close sidebar" className="lg:hidden p-1.5 text-white/70 hover:text-white cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav aria-label="Admin dashboard navigation" className="flex-1 overflow-y-auto p-3 space-y-0.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = section === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setSection(item.id);
                  setSidebarOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-lk-yellow text-school-navy font-bold shadow-xs'
                    : 'text-white/80 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-2">
          <p className="text-xs text-white/70 truncate px-2" title={displayIdentity}>
            {displayIdentity}
          </p>
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium text-white/80 hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            View Public Website
          </button>
          <button
            type="button"
            onClick={handleSignOutAll}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium text-lk-pink hover:bg-white/10 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open sidebar"
              className="lg:hidden p-2 rounded-xl border border-slate-200 text-school-navy cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="font-display text-lg sm:text-xl font-bold text-school-navy truncate">
              {NAV_ITEMS.find((i) => i.id === section)?.label}
            </h1>
          </div>
          {toast && (() => {
            const isWarning = /google|permission|could not/i.test(toast);
            return (
              <p
                role="status"
                className={`text-xs font-medium px-3 py-1.5 rounded-lg border max-w-md leading-snug ${
                  isWarning
                    ? 'text-amber-900 bg-amber-50 border-amber-300'
                    : 'text-emerald-800 bg-emerald-50 border-emerald-200 whitespace-nowrap'
                }`}
              >
                {toast}
              </p>
            );
          })()}
        </header>

        <main className="p-4 sm:p-6 lg:p-8 max-w-6xl w-full space-y-6">
          {!googleAdmin && (
            <div className="bg-lk-sky-soft border border-lk-sky rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-3">
                <Cloud className="w-5 h-5 text-school-navy shrink-0 mt-0.5" aria-hidden="true" />
                <div className="text-xs sm:text-sm text-school-navy">
                  <p className="font-bold">Signed in via Admin ID ({idSession?.adminId})</p>
                  <p className="text-school-navy/80 mt-0.5">
                    Viewing live public content. To edit photos, trustees, and view private enquiries, sign in with an authorized Google account.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  handleGoogleSignIn(
                    validIdSession && ADMIN_EMAILS.includes(validIdSession.adminId.toLowerCase())
                      ? validIdSession.adminId
                      : ADMIN_EMAILS[0],
                  )
                }
                className="px-4 py-2 rounded-xl bg-school-navy text-white text-xs font-bold hover:bg-school-navy-deep whitespace-nowrap shrink-0 cursor-pointer"
              >
                Sign in with Google
              </button>
            </div>
          )}

          {authError && (
            <div role="alert" className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
              {authError}
            </div>
          )}

          {loading || !data ? (
            <div className="py-12 text-sm text-slate-600">Loading school data...</div>
          ) : (
            <>
              {section === 'overview' && (() => {
                const hitSummary = computeHitSummary(data.analytics);
                const liveTotalHits = Math.max(hitSummary.allTimeHits, data.publicStats?.totalHits ?? 0);
                const liveUniqueVisitors = Math.max(
                  hitSummary.allTimeUniqueVisitors,
                  data.publicStats?.uniqueVisitors ?? 0,
                );
                return (
                <div className="space-y-6">
                  {/* Live Website Hit Counter */}
                  <div className="rounded-2xl bg-school-navy text-white p-5 sm:p-6 border border-school-navy-deep shadow-xs">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/15">
                      <div>
                        <p className="text-xs font-bold uppercase tracking-wider text-lk-yellow inline-flex items-center gap-1.5">
                          <Eye className="w-4 h-4" aria-hidden="true" />
                          Live Website Hit Counter
                        </p>
                        <p className="font-display text-3xl sm:text-4xl font-extrabold tabular-nums mt-1">
                          {liveTotalHits.toLocaleString('en-IN')}
                          <span className="text-sm font-semibold text-white/75 ml-2">total hits</span>
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSection('analytics')}
                        className="px-4 py-2.5 rounded-xl bg-lk-yellow text-school-navy text-xs font-extrabold hover:bg-[#F7C23B] cursor-pointer whitespace-nowrap self-start sm:self-center"
                      >
                        Open Full Analytics →
                      </button>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4">
                      {[
                        { label: "Today's Hits", value: hitSummary.todayHits },
                        { label: 'Last 7 Days', value: hitSummary.last7Hits },
                        { label: 'Last 30 Days', value: hitSummary.last30Hits },
                        { label: 'Unique Visitors', value: liveUniqueVisitors },
                      ].map((item) => (
                        <div key={item.label} className="rounded-xl bg-white/10 border border-white/15 p-3">
                          <p className="text-[11px] text-white/75 font-medium">{item.label}</p>
                          <p className="font-display text-2xl font-extrabold tabular-nums mt-0.5">
                            {item.value.toLocaleString('en-IN')}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
                    {[
                      { label: 'Total Enquiries', value: totalEnquiries, tone: 'bg-white' },
                      { label: 'New Enquiries', value: newEnquiries, tone: 'bg-school-sky' },
                      { label: 'Admitted', value: admittedCount, tone: 'bg-emerald-50' },
                      { label: 'Upcoming Events', value: upcomingEvents, tone: 'bg-school-yellow' },
                      { label: 'Published Notices', value: publishedNotices, tone: 'bg-school-pink' },
                    ].map((stat) => (
                      <div key={stat.label} className={`${stat.tone} border border-slate-200 rounded-2xl p-5`}>
                        <p className="text-xs text-slate-600">{stat.label}</p>
                        <p className="font-display text-3xl font-bold text-school-navy tabular-nums mt-1">{stat.value}</p>
                      </div>
                    ))}
                  </div>

                  {/* Quick Actions */}
                  <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
                    <h2 className="font-display text-lg font-bold text-school-navy">Quick Actions</h2>
                    <div className="flex flex-wrap gap-3">
                      <button type="button" onClick={() => setSection('analytics')} className="px-4 py-2.5 rounded-xl bg-school-navy text-white text-sm font-semibold cursor-pointer">
                        View Analytics
                      </button>
                      <button type="button" onClick={() => setSection('prospectus')} className="px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-school-navy text-sm font-semibold hover:bg-slate-50 cursor-pointer">
                        Edit Prospectus
                      </button>
                      <button type="button" onClick={() => setSection('events')} className="px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-school-navy text-sm font-semibold hover:bg-slate-50 cursor-pointer">
                        Add Event
                      </button>
                      <button type="button" onClick={() => setSection('notices')} className="px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-school-navy text-sm font-semibold hover:bg-slate-50 cursor-pointer">
                        Post Notice
                      </button>
                      <button type="button" onClick={() => setSection('holidays')} className="px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-school-navy text-sm font-semibold hover:bg-slate-50 cursor-pointer">
                        Add Holiday
                      </button>
                      <button type="button" onClick={() => setSection('admissions')} className="px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-school-navy text-sm font-semibold hover:bg-slate-50 cursor-pointer">
                        Review Enquiries
                      </button>
                      <button
                        type="button"
                        disabled={!googleAdmin}
                        onClick={async () => {
                          await runAdminWrite(
                            async () => {
                              await initializeConfirmedSchoolDefaults();
                              await refresh();
                            },
                            notify,
                            'Confirmed school profile, classes, and facilities saved to Firestore.',
                          );
                        }}
                        className="px-4 py-2.5 rounded-xl border border-sky-200 bg-school-sky text-school-navy text-sm font-medium hover:bg-sky-100 disabled:opacity-50 cursor-pointer"
                      >
                        Sync Initial School Defaults
                      </button>
                    </div>
                  </div>

                  {/* Recent Enquiries */}
                  <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
                    <div className="p-5 border-b border-slate-100 flex items-center justify-between">
                      <h2 className="font-display text-lg font-bold text-school-navy">Recent Admission Enquiries</h2>
                      <button type="button" onClick={() => setSection('admissions')} className="text-xs font-semibold text-school-sky-accent hover:underline cursor-pointer">
                        Manage All →
                      </button>
                    </div>
                    {data.enquiries.length === 0 ? (
                      <p className="p-8 text-center text-sm text-slate-500">
                        No enquiries submitted yet. Once parents submit the online form, they appear here in real time.
                      </p>
                    ) : (
                      <div className="divide-y divide-slate-100">
                        {data.enquiries.slice(0, 6).map((enq) => (
                          <div key={enq.id} className="p-4 flex items-center justify-between gap-4 text-sm">
                            <div>
                              <p className="font-medium text-school-navy">
                                {enq.childName} <span className="text-slate-400 font-normal">· {enq.classApplying}</span>
                              </p>
                              <p className="text-xs text-slate-500 tabular-nums">
                                {enq.enquiryId} · {enq.parentName} · {enq.phone}
                              </p>
                            </div>
                            <span className="text-xs font-medium text-school-navy tabular-nums whitespace-nowrap">
                              {enq.status} · {formatReadableDate(enq.createdAt)}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
                );
              })()}

              {section === 'analytics' && <AdminAnalyticsTab data={data} />}
              {section === 'prospectus' && (
                <AdminProspectusTab
                  prospectus={data.prospectusSettings}
                  onRefresh={refresh}
                  onPreview={(draft) => setPreviewProspectus(draft)}
                  onJumpToSection={(target) => setSection(target)}
                  notify={notify}
                />
              )}
              {section === 'profile' && <AdminProfileTab profile={data.profile} onRefresh={refresh} notify={notify} />}
              {section === 'hero' && <AdminHeroBannerTab banner={data.heroBanners[0]} onRefresh={refresh} notify={notify} />}
              {section === 'about' && <AdminAboutTab profile={data.profile} onRefresh={refresh} notify={notify} />}
              {section === 'classes' && <AdminClassesTab classes={data.classes} onRefresh={refresh} notify={notify} />}
              {section === 'facilities' && <AdminFacilitiesTab facilities={data.facilities} onRefresh={refresh} notify={notify} />}
              {section === 'gallery' && <AdminGalleryTab gallery={data.gallery} categories={data.galleryCategories} onRefresh={refresh} notify={notify} />}
              {section === 'admissions' && (
                <AdminAdmissionsTab
                  enquiries={data.enquiries}
                  settings={data.admissionSettings}
                  documents={data.admissionDocuments}
                  classes={data.classes}
                  onRefresh={refresh}
                  notify={notify}
                />
              )}
              {section === 'events' && <AdminEventsTab events={data.events} onRefresh={refresh} notify={notify} />}
              {section === 'notices' && <AdminNoticesTab notices={data.notices} onRefresh={refresh} notify={notify} />}
              {section === 'holidays' && <AdminHolidaysTab holidays={data.holidays} onRefresh={refresh} notify={notify} />}
              {section === 'teachers' && (
                <AdminTeachersTab
                  teachers={data.teachers}
                  settings={data.settings}
                  onRefresh={refresh}
                  notify={notify}
                />
              )}
              {section === 'testimonials' && <AdminTestimonialsTab testimonials={data.testimonials} onRefresh={refresh} notify={notify} />}
              {section === 'contact' && (
                <AdminContactDetailsTab profile={data.profile} messages={data.contactMessages} onRefresh={refresh} notify={notify} />
              )}
              {section === 'social' && <AdminSocialLinksTab links={data.socialLinks} onRefresh={refresh} notify={notify} />}
              {section === 'settings' && <AdminSettingsTab settings={data.settings} onRefresh={refresh} notify={notify} />}
            </>
          )}
        </main>
      </div>

      {data && previewProspectus && (
        <ProspectusModal
          open
          onClose={() => setPreviewProspectus(null)}
          data={{ ...data, prospectusSettings: previewProspectus }}
        />
      )}
    </div>
  );
}
