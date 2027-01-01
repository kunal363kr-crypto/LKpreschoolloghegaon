import React, { useEffect, useRef, useState } from 'react';
import {
  Menu,
  X,
  Phone,
  Mail,
  MapPin,
  MessageCircle,
  ExternalLink,
  Lock,
  ArrowUp,
  Clock,
  Volume2,
  Sun,
  Moon,
  Sparkles,
  Palette,
  Check,
  Eye,
} from 'lucide-react';
import type { PageRoute, PublicSiteStats, SchoolProfile, SchoolSettings, SocialLink } from '../types/school';
import { SchoolLogo } from './SchoolLogo';
import { PastelRainbowBar } from './IndianMotifs';
import { VERIFIED_LISTINGS } from '../data/defaults';
import { trackSiteEvent } from '../services/schoolService';
import {
  applyColorTheme,
  applyDarkMode,
  COLOR_THEMES,
  readStoredColorTheme,
  readStoredDarkMode,
  type ColorThemeId,
} from '../data/themes';
import { buildWhatsAppLink, sanitizeExternalUrl } from '../utils/validation';
import { triggerWelcomeSound } from '../utils/welcomeAudio';
import { LANGUAGE_OPTIONS, useLanguage } from '../data/i18n';

interface PublicLayoutProps {
  currentRoute: PageRoute;
  onNavigate: (route: PageRoute, options?: { classFilter?: string }) => void;
  profile: SchoolProfile;
  settings?: SchoolSettings;
  socialLinks: SocialLink[];
  footerNote?: string;
  publicStats?: PublicSiteStats;
  children: React.ReactNode;
}

const ALL_PAGES: { label: string; route: PageRoute }[] = [
  { label: 'Home', route: '/' },
  { label: 'About Us', route: '/about' },
  { label: 'Classes & Programs', route: '/programs' },
  { label: 'Facilities', route: '/facilities' },
  { label: 'Activities', route: '/activities' },
  { label: 'Gallery', route: '/gallery' },
  { label: 'Admissions', route: '/admissions' },
  { label: 'Events & Notices', route: '/events' },
  { label: 'Contact Us', route: '/contact' },
];

function YouTubeIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M23.5 6.2a3.02 3.02 0 0 0-2.12-2.14C19.5 3.55 12 3.55 12 3.55s-7.5 0-9.38.51A3.02 3.02 0 0 0 .5 6.2 31.3 31.3 0 0 0 0 12a31.3 31.3 0 0 0 .5 5.8 3.02 3.02 0 0 0 2.12 2.14c1.88.51 9.38.51 9.38.51s7.5 0 9.38-.51a3.02 3.02 0 0 0 2.12-2.14A31.3 31.3 0 0 0 24 12a31.3 31.3 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.24 3.6-6.24 3.6Z" />
    </svg>
  );
}

function FacebookIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M13.5 21.5v-8.6h2.9l.44-3.36H13.5V7.4c0-.97.27-1.64 1.67-1.64h1.78V2.75A24.1 24.1 0 0 0 14.35 2.6c-2.57 0-4.33 1.57-4.33 4.45v2.49H7.1v3.36h2.92v8.6h3.48Z" />
    </svg>
  );
}

export function PublicLayout({
  currentRoute,
  onNavigate,
  profile,
  settings,
  socialLinks,
  footerNote,
  publicStats,
  children,
}: PublicLayoutProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [isDark, setIsDark] = useState<boolean>(readStoredDarkMode);
  const [colorTheme, setColorTheme] = useState<ColorThemeId>(readStoredColorTheme);
  const [themeMenuOpen, setThemeMenuOpen] = useState(false);
  const themeMenuRef = useRef<HTMLDivElement | null>(null);
  const { lang, setLang, t } = useLanguage();

  const topNavItems: { label: string; route: PageRoute }[] = [
    { label: t.nav.about, route: '/about' },
    { label: t.nav.programs, route: '/programs' },
    { label: t.nav.events, route: '/events' },
    { label: t.nav.gallery, route: '/gallery' },
    { label: t.nav.contact, route: '/contact' },
  ];

  const showLanguageSwitcher = settings?.showLanguageSwitcher !== false;
  const showThemeSwitcher = settings?.showThemeSwitcher !== false;
  const showDarkModeToggle = settings?.showDarkModeToggle !== false;
  const showWelcomeSoundBtn = settings?.showWelcomeSplash !== false;

  useEffect(() => {
    applyDarkMode(isDark);
  }, [isDark]);

  useEffect(() => {
    applyColorTheme(colorTheme);
  }, [colorTheme]);

  useEffect(() => {
    if (!themeMenuOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (themeMenuRef.current && !themeMenuRef.current.contains(e.target as Node)) {
        setThemeMenuOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setThemeMenuOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [themeMenuOpen]);

  useEffect(() => {
    const onScroll = () => {
      const scrollY = window.scrollY;
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, scrollY / maxScroll)) : 0;
      setScrollProgress(ratio);
      setShowScrollTop(scrollY > 260);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [currentRoute]);

  const navigate = (route: PageRoute) => {
    setMobileMenuOpen(false);
    onNavigate(route);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const whatsappUrl = buildWhatsAppLink(
    profile.whatsappNumber || profile.admissionNumber,
    `Hello ${profile.schoolName}, I would like to enquire about admissions.`,
  );

  const youtubeLink = socialLinks.find((l) => l.platform === 'YouTube' && l.isVisible);
  const youtubeUrl = sanitizeExternalUrl(youtubeLink?.url) || VERIFIED_LISTINGS.youtubeUrl;

  const facebookLink = socialLinks.find((l) => l.platform === 'Facebook' && l.isVisible);
  const configuredFacebookUrl = sanitizeExternalUrl(facebookLink?.url);
  const facebookUrl = configuredFacebookUrl || VERIFIED_LISTINGS.facebookUrl;
  const facebookLabel = 'Facebook Page';

  const safeMapsUrl = sanitizeExternalUrl(profile.mapsUrl) || VERIFIED_LISTINGS.googleMapsUrl;

  return (
    <div className="min-h-screen flex flex-col bg-lk-cream text-school-navy overflow-x-hidden transition-colors duration-200">
      {/* Modern Indian School Top Utility Ribbon */}
      <div className="bg-school-navy-deep text-white/90 border-b-2 border-lk-yellow">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-10 flex items-center justify-between gap-2 sm:gap-4 text-xs">
          <div className="flex items-center gap-3 sm:gap-4 min-w-0 overflow-hidden">
            <a
              href={`tel:${profile.admissionNumber.replace(/\s+/g, '')}`}
              className="inline-flex items-center gap-1.5 font-semibold text-lk-yellow hover:text-white transition-colors tabular-nums whitespace-nowrap shrink-0"
            >
              <Phone className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{profile.admissionNumber}</span>
            </a>
            <span className="hidden sm:inline-flex items-center gap-1.5 text-white/80 whitespace-nowrap shrink-0 tabular-nums">
              <Clock className="w-3.5 h-3.5 text-lk-sky shrink-0" aria-hidden="true" />
              <span>{profile.timings}</span>
            </span>
            <span className="hidden lg:inline-flex items-center gap-1.5 text-white/75 truncate">
              <MapPin className="w-3.5 h-3.5 text-lk-pink shrink-0" aria-hidden="true" />
              <span className="truncate">Lohegaon, Pune, Maharashtra 411047</span>
            </span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Language Switcher: EN / हि / म */}
            {showLanguageSwitcher && (
              <div
                role="group"
                aria-label="Language switcher"
                className="inline-flex items-center h-6 p-0.5 rounded-full bg-white/12 text-[10px] font-extrabold shrink-0"
              >
                {LANGUAGE_OPTIONS.map((opt) => {
                  const active = lang === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setLang(opt.id)}
                      aria-label={`Switch language to ${opt.label}`}
                      aria-pressed={active}
                      title={opt.label}
                      className={`px-1.5 h-5 rounded-full transition-colors cursor-pointer whitespace-nowrap leading-none ${
                        active
                          ? 'bg-lk-yellow text-school-navy'
                          : 'text-white/80 hover:text-white'
                      }`}
                    >
                      {opt.short}
                    </button>
                  );
                })}
              </div>
            )}

            {showThemeSwitcher && (
            <div className="relative" ref={themeMenuRef}>
              <button
                type="button"
                onClick={() => setThemeMenuOpen((prev) => !prev)}
                aria-label="Choose color theme"
                aria-expanded={themeMenuOpen}
                aria-haspopup="menu"
                title="Change theme"
                className="inline-flex items-center gap-1 px-2 h-6 rounded-full bg-white/15 text-white text-[11px] font-bold hover:bg-white/25 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Palette className="w-3.5 h-3.5 text-lk-yellow" aria-hidden="true" />
                <span className="hidden sm:inline">Theme</span>
              </button>

              {themeMenuOpen && (
                <div
                  role="menu"
                  aria-label="Color theme options"
                  className="absolute right-0 mt-2 w-60 rounded-2xl bg-white border-2 border-lk-border shadow-2xl p-2 z-50 text-school-navy"
                >
                  <p className="px-2.5 pt-1 pb-1.5 text-[11px] font-extrabold uppercase tracking-wider text-school-navy/60">
                    Choose School Theme
                  </p>
                  <div className="space-y-1">
                    {COLOR_THEMES.map((option) => {
                      const active = colorTheme === option.id;
                      return (
                        <button
                          key={option.id}
                          type="button"
                          role="menuitemradio"
                          aria-checked={active}
                          onClick={() => {
                            setColorTheme(option.id);
                            setThemeMenuOpen(false);
                          }}
                          className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-left transition-colors cursor-pointer ${
                            active
                              ? 'bg-lk-cream-deep ring-1 ring-lk-border'
                              : 'hover:bg-lk-cream'
                          }`}
                        >
                          <span
                            className="w-6 h-6 rounded-full shrink-0 border border-black/15 shadow-xs relative overflow-hidden"
                            style={{ backgroundColor: option.primaryHex }}
                            aria-hidden="true"
                          >
                            <span
                              className="absolute bottom-0 right-0 w-3 h-3 rounded-tl-full"
                              style={{ backgroundColor: option.accentHex }}
                            />
                          </span>
                          <span className="min-w-0 flex-1 leading-tight">
                            <span className="block text-xs font-extrabold text-school-navy truncate">
                              {option.name}
                            </span>
                            <span className="block text-[10px] text-school-navy/65 truncate">
                              {option.subtitle}
                            </span>
                          </span>
                          {active && (
                            <Check className="w-4 h-4 text-lk-mint shrink-0" aria-hidden="true" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
            )}

            {showDarkModeToggle && (
              <button
                type="button"
                onClick={() => setIsDark((prev) => !prev)}
                aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
                title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
                className="inline-flex items-center gap-1 px-2 h-6 rounded-full bg-white/15 text-white text-[11px] font-bold hover:bg-white/25 transition-colors cursor-pointer whitespace-nowrap"
              >
                {isDark ? (
                  <>
                    <Sun className="w-3.5 h-3.5 text-lk-yellow" aria-hidden="true" />
                    <span className="hidden sm:inline">Light</span>
                  </>
                ) : (
                  <>
                    <Moon className="w-3.5 h-3.5 text-lk-yellow" aria-hidden="true" />
                    <span className="hidden sm:inline">Dark</span>
                  </>
                )}
              </button>
            )}
            {showWelcomeSoundBtn && (
              <button
                type="button"
                onClick={() => triggerWelcomeSound()}
                aria-label="Play welcome announcement"
                title="Play welcome announcement"
                className="w-6 h-6 rounded-full bg-white/15 text-lk-yellow inline-flex items-center justify-center hover:bg-white/25 transition-colors cursor-pointer"
              >
                <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackSiteEvent('whatsappClicks')}
              aria-label="WhatsApp Enquiry"
              title="WhatsApp Enquiry"
              className="w-6 h-6 rounded-full bg-[#25D366] text-white inline-flex items-center justify-center hover:scale-110 transition-transform"
            >
              <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
            <a
              href={youtubeUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="YouTube Channel"
              title="YouTube Channel"
              className="hidden sm:inline-flex w-6 h-6 rounded-full bg-[#E51D1D] text-white items-center justify-center hover:scale-110 transition-transform"
            >
              <YouTubeIcon className="w-3.5 h-3.5" />
            </a>
            <a
              href={facebookUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={facebookLabel}
              title={facebookLabel}
              className="hidden sm:inline-flex w-6 h-6 rounded-full bg-[#1877F2] text-white items-center justify-center hover:scale-110 transition-transform"
            >
              <FacebookIcon className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>

      {/* Crisp Sticky School Navigation Header + Smooth Scroll Progress Bar */}
      <header className="sticky top-0 z-40 bg-white border-b border-lk-border shadow-[0_2px_14px_rgba(22,48,79,0.08)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4 sm:gap-6">
          {/* School Crest & 2-Line Institutional Lockup */}
          <button
            type="button"
            onClick={() => navigate('/')}
            className="flex items-center gap-3 whitespace-nowrap shrink-0 cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lk-sky rounded-xl"
            aria-label="Go to London Kids Preschool home page"
          >
            <SchoolLogo logoUrl={profile.logoUrl} compact />
            <span className="flex flex-col leading-none">
              <span className="font-display text-lg sm:text-xl font-extrabold tracking-tight text-school-navy">
                London Kids
              </span>
              <span className="text-[11px] font-bold tracking-wide text-lk-saffron uppercase mt-0.5">
                Preschool · Lohegaon, Pune
              </span>
            </span>
          </button>

          {/* Academic Navigation Links */}
          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7">
            {topNavItems.map((item) => {
              const active =
                currentRoute === item.route ||
                (item.route === '/programs' && (currentRoute === '/facilities' || currentRoute === '/activities'));
              return (
                <button
                  key={item.route}
                  type="button"
                  onClick={() => navigate(item.route)}
                  className={`text-sm font-bold whitespace-nowrap shrink-0 py-1.5 transition-colors cursor-pointer border-b-[3px] ${
                    active
                      ? 'text-school-navy border-lk-saffron'
                      : 'text-school-navy/75 border-transparent hover:text-school-navy hover:border-lk-yellow'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Tactile Gold Admission Button + Mobile Menu Trigger */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => navigate('/admissions')}
              className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 rounded-xl text-sm font-extrabold whitespace-nowrap shrink-0 cursor-pointer school-btn-gold"
            >
              {t.nav.admissionEnquiry}
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-xl border-2 border-lk-border bg-white text-school-navy hover:bg-lk-cream cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Dynamic Scroll Progress Indicator Bar */}
        <div
          className="h-1 w-full bg-lk-border/30 overflow-hidden"
          role="progressbar"
          aria-label="Reading progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(scrollProgress * 100)}
        >
          <div
            data-testid="scroll-progress-bar"
            className="h-full w-full lk-scroll-bar origin-left transition-transform duration-75 ease-out"
            style={{ transform: `scaleX(${scrollProgress})` }}
          />
        </div>

        {/* Mobile Menu Drawer */}
        {mobileMenuOpen && (
          <nav
            aria-label="Mobile navigation"
            className="md:hidden border-t border-lk-border bg-white px-4 py-4 space-y-1 shadow-xl max-h-[75vh] overflow-y-auto"
          >
            {ALL_PAGES.map((item) => (
              <button
                key={item.route}
                type="button"
                onClick={() => navigate(item.route)}
                className={`w-full text-left px-4 py-3 rounded-xl text-sm font-bold transition-colors cursor-pointer ${
                  currentRoute === item.route
                    ? 'bg-lk-yellow-soft text-school-navy border-l-4 border-lk-saffron'
                    : 'text-school-navy/80 hover:bg-lk-cream'
                }`}
              >
                {item.label}
              </button>
            ))}
            <div className="pt-3 mt-2 border-t border-lk-border flex flex-col gap-2">
              <button
                type="button"
                onClick={() => navigate('/admissions')}
                className="w-full py-3 rounded-xl text-sm font-extrabold text-center cursor-pointer school-btn-gold"
              >
                Apply for Admission
              </button>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3 rounded-xl bg-lk-mint-soft text-lk-mint-deep text-sm font-bold flex items-center justify-center gap-2 border border-lk-mint/40"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                Enquire on WhatsApp
              </a>
            </div>
          </nav>
        )}
      </header>

      <main className="flex-1">{children}</main>

      {/* Desktop Sleek Flat Quick-Action Icons (Hidden on mobile where bottom bar is used) */}
      <div
        aria-label="Quick contact and scroll actions"
        className="hidden md:flex fixed bottom-5 right-5 z-40 flex-col items-center gap-2"
      >
        <a
          href={youtubeUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Watch London Kids Lohegaon on YouTube"
          title="Watch on YouTube"
          className="fab-flat fab-flat-youtube w-10 h-10 rounded-full text-white flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          <YouTubeIcon className="w-[18px] h-[18px]" />
        </a>

        <a
          href={facebookUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={facebookLabel}
          title={facebookLabel}
          className="fab-flat fab-flat-facebook w-10 h-10 rounded-full text-white flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          <FacebookIcon className="w-[18px] h-[18px]" />
        </a>

        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat on WhatsApp"
          title="Enquire on WhatsApp"
          className="fab-flat fab-flat-whatsapp w-10 h-10 rounded-full text-white flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          <MessageCircle className="w-5 h-5" aria-hidden="true" />
        </a>

        <button
          type="button"
          onClick={scrollToTop}
          aria-label="Scroll to top"
          title="Back to top"
          className={`fab-flat fab-flat-top w-10 h-10 rounded-full text-school-navy flex items-center justify-center cursor-pointer transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-school-navy ${
            showScrollTop
              ? 'opacity-100 scale-100 pointer-events-auto'
              : 'opacity-0 scale-90 pointer-events-none h-0 !p-0 -mt-2 overflow-hidden'
          }`}
        >
          <ArrowUp className="w-[18px] h-[18px] stroke-[2.5]" aria-hidden="true" />
        </button>
      </div>

      {/* Royal Navy Modern Indian School Footer */}
      <footer className="bg-navy-school text-white/85 pb-20 md:pb-0">
        <PastelRainbowBar />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
            <div className="md:col-span-4 space-y-4">
              <div className="flex items-center gap-3.5">
                <SchoolLogo logoUrl={profile.logoUrl} />
                <div>
                  <p className="font-display text-lg font-extrabold text-white leading-tight">
                    {profile.schoolName}
                  </p>
                  <p className="font-baloo text-sm text-lk-yellow mt-0.5">
                    जहाँ खेल-खेल में सीखते हैं बच्चे!
                  </p>
                </div>
              </div>
              <p className="text-sm text-white/80 leading-relaxed max-w-sm">
                {profile.tagline}
              </p>
              <div className="flex flex-wrap items-center gap-2.5 pt-2">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1EBE57] text-white text-xs font-bold hover:brightness-110 transition whitespace-nowrap"
                >
                  <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                  WhatsApp
                </a>
                <a
                  href={youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#E51D1D] text-white text-xs font-bold hover:brightness-110 transition whitespace-nowrap"
                >
                  <YouTubeIcon className="w-3.5 h-3.5" />
                  YouTube
                </a>
                <a
                  href={facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1877F2] text-white text-xs font-bold hover:brightness-110 transition whitespace-nowrap"
                >
                  <FacebookIcon className="w-3.5 h-3.5" />
                  Facebook
                </a>
                {socialLinks
                  .filter(
                    (l) =>
                      l.isVisible &&
                      (l.platform === 'Instagram' || l.platform === 'Website') &&
                      sanitizeExternalUrl(l.url),
                  )
                  .map((link) => (
                    <a
                      key={link.id}
                      href={sanitizeExternalUrl(link.url)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white/15 text-white text-xs font-bold hover:bg-white/25 transition whitespace-nowrap"
                    >
                      {link.label || link.platform}
                      <ExternalLink className="w-3 h-3" aria-hidden="true" />
                    </a>
                  ))}
              </div>
            </div>

            <div className="md:col-span-4 grid grid-cols-2 gap-6">
              <div>
                <h3 className="font-display text-sm font-bold text-lk-yellow uppercase tracking-wider mb-3">
                  Explore
                </h3>
                <ul className="space-y-2.5 text-sm">
                  {ALL_PAGES.slice(0, 5).map((p) => (
                    <li key={p.route}>
                      <button
                        type="button"
                        onClick={() => navigate(p.route)}
                        className="text-white/80 hover:text-lk-yellow transition-colors cursor-pointer"
                      >
                        {p.label}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="font-display text-sm font-bold text-lk-yellow uppercase tracking-wider mb-3">
                  Admissions
                </h3>
                <ul className="space-y-2.5 text-sm">
                  {ALL_PAGES.slice(5).map((p) => (
                    <li key={p.route}>
                      <button
                        type="button"
                        onClick={() => navigate(p.route)}
                        className="text-white/80 hover:text-lk-yellow transition-colors cursor-pointer"
                      >
                        {p.label}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="md:col-span-4 space-y-3">
              <h3 className="font-display text-sm font-bold text-lk-yellow uppercase tracking-wider">
                Contact &amp; Visit
              </h3>
              <p className="text-sm text-white/85 leading-relaxed flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-lk-pink shrink-0 mt-1" aria-hidden="true" />
                <span>{profile.address}</span>
              </p>
              <p className="text-sm text-white/85 flex items-center gap-2.5 tabular-nums">
                <Phone className="w-4 h-4 text-lk-mint shrink-0" aria-hidden="true" />
                <a href={`tel:${profile.contactNumber.replace(/\s+/g, '')}`} className="font-bold text-white hover:text-lk-yellow">
                  {profile.contactNumber}
                </a>
              </p>
              <p className="text-sm text-white/85 flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-lk-sky shrink-0" aria-hidden="true" />
                <a href={`mailto:${profile.email}`} className="hover:text-lk-yellow break-all">
                  {profile.email}
                </a>
              </p>

              <div className="pt-1 flex flex-col items-start gap-3">
                {safeMapsUrl && (
                  <a
                    href={safeMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm font-bold text-lk-yellow hover:underline"
                  >
                    Open in Google Maps
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                )}

                {/* Admin Panel placed directly below Open in Google Maps and above Copyright */}
                <button
                  type="button"
                  onClick={() => navigate('/admin')}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-extrabold whitespace-nowrap shrink-0 cursor-pointer school-btn-gold"
                >
                  <Lock className="w-4 h-4" aria-hidden="true" />
                  Admin Panel
                </button>
              </div>
            </div>
          </div>

          <div className="mt-12 pt-6 border-t border-white/15 space-y-5">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-white/75">
              <p>
                © {new Date().getFullYear()} {footerNote || profile.schoolName} · Main Trustee: {profile.centreHead}
              </p>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                {publicStats && (
                  <div
                    className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-lk-yellow/40 text-white font-semibold tabular-nums"
                    aria-label={`Website hit counter: ${publicStats.totalHits} total visits`}
                  >
                    <Eye className="w-3.5 h-3.5 text-lk-yellow shrink-0" aria-hidden="true" />
                    <span className="text-white/80">Total Hits:</span>
                    <span className="font-display font-extrabold text-lk-yellow tracking-wide">
                      {publicStats.totalHits.toLocaleString('en-IN')}
                    </span>
                    {(publicStats.uniqueVisitors ?? 0) > 0 && (
                      <>
                        <span className="text-white/30" aria-hidden="true">·</span>
                        <span className="text-white/80">
                          {(publicStats.uniqueVisitors ?? 0).toLocaleString('en-IN')} visitors
                        </span>
                      </>
                    )}
                  </div>
                )}
                <nav aria-label="School legal links" className="flex flex-wrap items-center gap-x-5 gap-y-2">
                  <button
                    type="button"
                    onClick={() => navigate('/privacy')}
                    className="text-white/80 hover:text-lk-yellow transition-colors cursor-pointer whitespace-nowrap underline-offset-4 hover:underline"
                  >
                    Privacy Policy
                  </button>
                </nav>
              </div>
            </div>

            <div className="pt-5 border-t border-white/10 text-left space-y-1.5">
              <p className="text-xs text-white/75 leading-relaxed">
                Designed &amp; Developed by{' '}
                <span className="font-display font-bold text-lk-yellow">Kunal</span>
                <span className="mx-2 text-white/30" aria-hidden="true">·</span>
                <span>Website Development &amp; Digital Solutions</span>
              </p>
              <div className="text-xs">
                <button
                  type="button"
                  onClick={() => navigate('/terms')}
                  className="font-semibold text-lk-yellow/90 hover:text-white transition-colors cursor-pointer underline underline-offset-4"
                >
                  Developer Terms &amp; Conditions
                </button>
              </div>
            </div>
          </div>
        </div>
      </footer>

      {/* Mobile Sticky Bottom Quick-Action Bar */}
      <nav
        aria-label="Mobile quick actions"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-school-navy-deep/95 backdrop-blur-md border-t border-white/15 shadow-[0_-4px_20px_rgba(0,0,0,0.22)]"
      >
        <div className="grid grid-cols-4 h-16">
          <a
            href={`tel:${profile.admissionNumber.replace(/\s+/g, '')}`}
            onClick={() => trackSiteEvent('callClicks')}
            className="flex flex-col items-center justify-center gap-1 text-white/90 hover:text-lk-yellow transition-colors text-[11px] font-bold"
          >
            <Phone className="w-4 h-4 text-lk-yellow" aria-hidden="true" />
            <span>{t.mobileBar.call}</span>
          </a>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackSiteEvent('whatsappClicks')}
            className="flex flex-col items-center justify-center gap-1 text-white/90 hover:text-[#6EE7A0] transition-colors text-[11px] font-bold"
          >
            <MessageCircle className="w-4 h-4 text-[#25D366]" aria-hidden="true" />
            <span>{t.mobileBar.whatsapp}</span>
          </a>
          <a
            href={safeMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackSiteEvent('mapClicks')}
            className="flex flex-col items-center justify-center gap-1 text-white/90 hover:text-lk-sky transition-colors text-[11px] font-bold"
          >
            <MapPin className="w-4 h-4 text-lk-pink" aria-hidden="true" />
            <span>{t.mobileBar.map}</span>
          </a>
          <button
            type="button"
            onClick={() => navigate('/admissions')}
            className="flex flex-col items-center justify-center gap-1 bg-lk-yellow text-school-navy text-[11px] font-extrabold cursor-pointer"
          >
            <Sparkles className="w-4 h-4" aria-hidden="true" />
            <span>{t.mobileBar.apply}</span>
          </button>
        </div>
      </nav>
    </div>
  );
}
