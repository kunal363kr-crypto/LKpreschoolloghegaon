import { useState } from 'react';
import { ScholarshipSection, StaffTeamSection } from '../SchoolHighlights';
import {
  ArrowRight,
  MessageCircle,
  ShieldCheck,
  Monitor,
  Trees,
  Blocks,
  Calendar,
  FileText,
  MapPin,
  Phone,
  PlayCircle,
  Palette,
  Heart,
  BookOpen,
  Music,
  Mic,
  Sparkles,
  Smile,
  Star,
  ExternalLink,
  Clock,
  Copy,
  Check,
  Navigation,
  Quote,
  Download,
  CalendarDays,
  Eye,
  Users,
} from 'lucide-react';
import type { ClassProgram, PageRoute, PublicSiteData } from '../../types/school';
import { SCHOOL_IMAGES, SCHOOL_VIDEOS, VERIFIED_LISTINGS } from '../../data/defaults';
import { resolveLeadership } from '../../utils/trustees';
import { useLanguage } from '../../data/i18n';
import { SafeImage } from '../SafeImage';
import { FestiveToranStrip, LotusSectionDivider, PastelWaveDivider } from '../IndianMotifs';
import { ParentFaqSection } from '../ParentFaqSection';
import { AnimatedStatNumber, RevealOnScroll } from '../MotionPrimitives';
import { buildWhatsAppLink } from '../../utils/validation';
import { filterPublishedEvents, formatReadableDate, isNoticeVisiblePublicly, sortNoticesForDisplay } from '../../utils/calendar';
import { trackSiteEvent } from '../../services/schoolService';

interface HomePageProps {
  data: PublicSiteData;
  onNavigate: (route: PageRoute, options?: { classFilter?: string }) => void;
  onOpenProspectus?: () => void;
  onOpenBookVisit?: () => void;
}

const CLASS_PALETTE = [
  { header: 'bg-lk-yellow text-school-navy', border: 'border-lk-yellow', line: 'border-lk-border', accent: 'text-lk-yellow-deep' },
  { header: 'bg-lk-sky-deep text-white', border: 'border-lk-sky/80', line: 'border-lk-border', accent: 'text-lk-sky-deep' },
  { header: 'bg-lk-pink-deep text-white', border: 'border-lk-pink/80', line: 'border-lk-border', accent: 'text-lk-pink-deep' },
  { header: 'bg-lk-lavender-deep text-white', border: 'border-lk-lavender/80', line: 'border-lk-border', accent: 'text-lk-lavender-deep' },
  { header: 'bg-lk-mint-deep text-white', border: 'border-lk-mint/80', line: 'border-lk-border', accent: 'text-lk-mint-deep' },
];

function getClassStyle(cls: ClassProgram, idx: number) {
  const byTone = {
    yellow: CLASS_PALETTE[0],
    sky: CLASS_PALETTE[1],
    pink: CLASS_PALETTE[2],
    purple: CLASS_PALETTE[3],
  };
  return byTone[cls.accent] ?? CLASS_PALETTE[idx % CLASS_PALETTE.length];
}

const FACILITY_ICON_LIST = [Monitor, Blocks, Trees, ShieldCheck];

const WHY_CHOOSE_ITEMS = [
  {
    title: 'Activity-Based Learning',
    description: 'Hands-on classroom tasks, theme boards, and games that make everyday concepts easy to grasp.',
    icon: Blocks,
    tone: 'bg-lk-yellow-soft border-lk-yellow/80 text-lk-yellow-deep',
  },
  {
    title: 'Smart Classrooms',
    description: 'Theme-painted classrooms with solar system, water cycle, community helpers, and transport murals.',
    icon: Monitor,
    tone: 'bg-lk-sky-soft border-lk-sky/80 text-lk-sky-deep',
  },
  {
    title: 'Safe Learning Environment',
    description: 'Campus-wide CCTV monitoring and supervised entry points for complete parent peace of mind.',
    icon: ShieldCheck,
    tone: 'bg-lk-mint-soft border-lk-mint/90 text-lk-mint-deep',
  },
  {
    title: 'Indoor & Outdoor Play',
    description: 'Green outdoor play lawn and clean indoor activity spaces encouraging balance and movement.',
    icon: Trees,
    tone: 'bg-lk-pink-soft border-lk-pink/80 text-lk-pink-deep',
  },
  {
    title: 'Creative Development',
    description: 'Crafts, drawing, festival boards, and imaginative play that build fine motor skills and pride.',
    icon: Palette,
    tone: 'bg-lk-lavender-soft border-lk-lavender/80 text-lk-lavender-deep',
  },
  {
    title: 'Caring Educators',
    description: 'Warm, attentive guidance supporting every child’s comfort, speaking confidence, and routine.',
    icon: Heart,
    tone: 'bg-lk-yellow-soft border-lk-yellow/80 text-lk-yellow-deep',
  },
];

const PLAY_ACTIVITIES = [
  { label: 'Art & Craft', icon: Palette, color: 'text-lk-pink-deep bg-white border-lk-pink/70' },
  { label: 'Storytelling', icon: BookOpen, color: 'text-lk-sky-deep bg-white border-lk-sky/70' },
  { label: 'Music & Dance', icon: Music, color: 'text-lk-lavender-deep bg-white border-lk-lavender/70' },
  { label: 'Rhymes & Songs', icon: Smile, color: 'text-lk-yellow-deep bg-white border-lk-yellow/80' },
  { label: 'Speaking Confidence', icon: Mic, color: 'text-lk-mint-deep bg-white border-lk-mint/90' },
  { label: 'Festivals & Celebrations', icon: Sparkles, color: 'text-lk-pink-deep bg-white border-lk-pink/70' },
  { label: 'Smart Board Learning', icon: Monitor, color: 'text-lk-sky-deep bg-white border-lk-sky/70' },
  { label: 'Outdoor Play', icon: Trees, color: 'text-lk-mint-deep bg-white border-lk-mint/90' },
];

export function HomePage({ data, onNavigate, onOpenProspectus, onOpenBookVisit }: HomePageProps) {
  const [copiedAddress, setCopiedAddress] = useState(false);
  const { t } = useLanguage();

  const { profile, settings, heroBanner, classes, facilities, teachers, gallery, testimonials, events, notices, admissionSettings } = data;
  const principalVisible = settings?.showPrincipal !== false;
  const {
    displayPrincipal,
    primaryTrustee: displayCentreHead,
    extraTrustees,
  } = resolveLeadership(teachers, profile, principalVisible);

  const whatsappUrl = buildWhatsAppLink(
    profile.whatsappNumber || profile.admissionNumber,
    `Hello ${profile.schoolName}, I would like to enquire about admissions.`,
  );
  const whatsappDirectionsUrl = buildWhatsAppLink(
    profile.whatsappNumber || profile.admissionNumber,
    `Hello ${profile.schoolName}, please share directions to your Lohegaon campus.`,
  );

  const visibleEvents = filterPublishedEvents(events);
  const featuredOrUpcoming = visibleEvents.filter((e) => e.featured).length > 0
    ? visibleEvents.filter((e) => e.featured).slice(0, 3)
    : visibleEvents.slice(0, 3);

  const visibleNotices = sortNoticesForDisplay(
    notices.filter((n) => isNoticeVisiblePublicly(n)),
  ).slice(0, 3);

  const realPhotoCards = [
    {
      img: SCHOOL_IMAGES.independenceDay,
      label: 'Independence Day Celebration',
      sub: 'Students & teachers at Lohegaon',
      border: 'border-lk-pink/80',
    },
    {
      img: SCHOOL_IMAGES.foundationDay,
      label: 'Foundation Day',
      sub: 'London Kids Lohegaon campus mural',
      border: 'border-lk-lavender/80',
    },
    ...(displayPrincipal
      ? [
          {
            img: displayPrincipal.photoUrl,
            label: displayPrincipal.name,
            sub: `${displayPrincipal.role} · London Kids Lohegaon`,
            border: 'border-lk-sky/80',
          },
        ]
      : []),
  ];

  const previewPhotos = gallery.filter((g) => g.mediaType === 'photo' && g.published).slice(0, 3);

  const handleCopyAddress = async () => {
    try {
      await navigator.clipboard.writeText(profile.address);
      setCopiedAddress(true);
      window.setTimeout(() => setCopiedAddress(false), 2400);
    } catch {
      // Clipboard API unavailable; silently ignore
    }
  };

  return (
    <div className="bg-lk-cream">
      {/* 1. Hero Banner + Highlights Strip + Notice Ticker */}
      {heroBanner && heroBanner.enabled && (
        <section className="relative">
          <div className="relative overflow-hidden bg-navy-school text-white">
            <FestiveToranStrip />

            <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16 lg:pt-10 lg:pb-20">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
                <div className="lg:col-span-6 flex flex-col justify-center">
                  {admissionSettings.isOpen && (
                    <div className="inline-flex items-center gap-2.5 text-xs sm:text-sm font-bold text-lk-yellow mb-3">
                      <span className="inline-block w-8 h-[3px] rounded-full bg-lk-saffron" aria-hidden="true" />
                      <span className="uppercase tracking-wider">
                        {profile.admissionsOpenBadge || t.sections.admissionsOpen} · {t.hero.badgeSuffix}
                      </span>
                    </div>
                  )}

                  <h1
                    className="font-display font-extrabold tracking-tight text-white leading-[1.08]"
                    style={{ fontSize: 'clamp(2rem, 3.8vw, 3.45rem)' }}
                  >
                    {heroBanner.heading}
                  </h1>

                  <p className="font-baloo text-xl sm:text-2xl font-bold text-lk-yellow mt-3">
                    {t.hero.hindiTagline}
                  </p>

                  <p className="mt-4 text-base sm:text-lg text-white/85 leading-relaxed max-w-xl">
                    {heroBanner.subtitle}
                  </p>

                  <div className="mt-7 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => onNavigate((heroBanner.ctaLink as PageRoute) || '/admissions')}
                      className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl text-sm font-extrabold whitespace-nowrap cursor-pointer school-btn-gold"
                    >
                      {t.hero.applyBtn}
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                    {onOpenBookVisit && (
                      <button
                        type="button"
                        onClick={onOpenBookVisit}
                        className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-white/15 border border-white/35 text-white text-sm font-bold hover:bg-white/25 transition-colors whitespace-nowrap cursor-pointer"
                      >
                        <CalendarDays className="w-4 h-4 text-lk-yellow" aria-hidden="true" />
                        {t.hero.bookVisitBtn}
                      </button>
                    )}
                    {onOpenProspectus && (
                      <button
                        type="button"
                        onClick={onOpenProspectus}
                        className="inline-flex items-center justify-center gap-1.5 px-4 py-3.5 rounded-xl bg-white/8 border border-white/25 text-lk-yellow text-xs sm:text-sm font-bold hover:bg-white/18 transition-colors whitespace-nowrap cursor-pointer"
                      >
                        <Download className="w-4 h-4" aria-hidden="true" />
                        {t.hero.prospectusBtn}
                      </button>
                    )}
                  </div>

                  <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs sm:text-sm text-white/85 tabular-nums">
                    <span className="inline-flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-lk-yellow shrink-0" aria-hidden="true" />
                      <span>{t.hero.admissionDesk}</span>
                      <a href={`tel:${profile.admissionNumber.replace(/\s+/g, '')}`} className="font-bold text-white hover:text-lk-yellow">
                        {profile.admissionNumber}
                      </a>
                    </span>
                    <span className="text-white/30 hidden sm:inline" aria-hidden="true">·</span>
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 font-bold text-[#6EE7A0] hover:underline whitespace-nowrap"
                    >
                      <MessageCircle className="w-4 h-4" aria-hidden="true" />
                      {t.hero.whatsappEnquiry}
                    </a>
                  </div>
                </div>

                <div className="lg:col-span-6 flex items-center justify-center">
                  <div className="relative w-full max-w-lg mx-auto">
                    <div
                      className="hidden sm:block absolute -bottom-3 -right-3 w-full h-full rounded-t-[130px] rounded-b-3xl bg-lk-yellow/85"
                      aria-hidden="true"
                    />
                    <figure className="relative w-full rounded-t-[88px] sm:rounded-t-[130px] rounded-b-3xl overflow-hidden border-4 border-white shadow-2xl bg-white">
                      <div className="aspect-[4/3] sm:aspect-[5/4] lg:h-[340px] w-full overflow-hidden bg-lk-sky-soft">
                        <picture>
                          {heroBanner.mobileImageUrl && (
                            <source media="(max-width: 640px)" srcSet={heroBanner.mobileImageUrl} />
                          )}
                          <SafeImage
                            src={heroBanner.desktopImageUrl || SCHOOL_IMAGES.foundationDay}
                            alt="Students and educators at London Kids Preschool, Lohegaon"
                            eager
                            className="w-full h-full object-cover object-top"
                          />
                        </picture>
                      </div>
                      <figcaption className="px-5 py-3 bg-white text-center border-t-2 border-lk-yellow">
                        <p className="font-display text-sm font-extrabold text-school-navy">
                          {profile.schoolName}
                        </p>
                        <p className="text-xs font-semibold text-lk-saffron">
                          Playgroup · Nursery · Junior KG · Senior KG
                        </p>
                      </figcaption>
                    </figure>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              <div className="rounded-2xl bg-white border border-lk-border border-t-4 border-t-lk-yellow p-4 sm:p-5 shadow-xs">
                <p className="font-display text-xl sm:text-2xl font-extrabold text-school-navy tabular-nums">
                  <AnimatedStatNumber value={profile.experienceYears} />
                </p>
                <p className="text-xs sm:text-sm font-semibold text-school-navy/70 mt-1">{t.hero.statExperience}</p>
              </div>
              <div className="rounded-2xl bg-white border border-lk-border border-t-4 border-t-lk-sky p-4 sm:p-5 shadow-xs">
                <p className="font-display text-xl sm:text-2xl font-extrabold text-school-navy tabular-nums">
                  <AnimatedStatNumber value={`${classes.length} Programs`} />
                </p>
                <p className="text-xs sm:text-sm font-semibold text-school-navy/70 mt-1">{t.hero.statPrograms}</p>
              </div>
              <div className="rounded-2xl bg-white border border-lk-border border-t-4 border-t-lk-mint p-4 sm:p-5 shadow-xs">
                <p className="font-display text-base sm:text-2xl font-extrabold text-school-navy tabular-nums">{profile.timings}</p>
                <p className="text-xs sm:text-sm font-semibold text-school-navy/70 mt-1">
                  {t.hero.statTimings} {!profile.timingsConfirmed && '(confirm)'}
                </p>
              </div>
              <div className="rounded-2xl bg-white border border-lk-border border-t-4 border-t-lk-pink p-4 sm:p-5 shadow-xs">
                <p className="font-display text-lg sm:text-2xl font-extrabold text-school-navy">CCTV Campus</p>
                <p className="text-xs sm:text-sm font-semibold text-school-navy/70 mt-1">{t.hero.statSafety}</p>
              </div>
            </div>

            <div className="mt-4 rounded-2xl bg-white border border-lk-border shadow-xs flex flex-col sm:flex-row sm:items-center overflow-hidden">
              <div className="bg-lk-saffron text-white px-5 py-3 text-xs font-extrabold uppercase tracking-wider shrink-0 flex items-center gap-2">
                <FileText className="w-4 h-4" aria-hidden="true" />
                {t.hero.noticeBoard}
              </div>
              <div className="px-5 py-3 flex-1 text-sm font-semibold text-school-navy/90 flex flex-col sm:flex-row sm:items-center justify-between gap-2 min-w-0">
                <p className="truncate">
                  {visibleNotices[0]
                    ? `${visibleNotices[0].title} — ${formatReadableDate(visibleNotices[0].publishDate)}`
                    : `Admissions open for Playgroup, Nursery, Junior KG & Senior KG · Call ${profile.admissionNumber}`}
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate(visibleNotices[0] ? '/events' : '/admissions')}
                  className="text-xs font-extrabold text-lk-sky-deep hover:text-school-navy whitespace-nowrap cursor-pointer text-left sm:text-right"
                >
                  {visibleNotices[0] ? t.hero.viewNotice : t.hero.applyNow}
                </button>
              </div>
            </div>

            {/* Live Public Website Hit Counter */}
            <div className="mt-3 rounded-2xl bg-school-navy text-white px-5 py-3 flex flex-wrap items-center justify-between gap-3 border border-school-navy-deep shadow-xs">
              <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-lk-yellow">
                <Eye className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Website Hit Counter</span>
              </div>
              <div className="flex flex-wrap items-center gap-4 sm:gap-6 text-xs sm:text-sm tabular-nums">
                <span className="inline-flex items-center gap-1.5">
                  <span className="text-white/75">Total Hits:</span>
                  <span className="font-display text-base sm:text-lg font-extrabold text-white">
                    {(data.publicStats?.totalHits ?? 0).toLocaleString('en-IN')}
                  </span>
                </span>
                {(data.publicStats?.uniqueVisitors ?? 0) > 0 && (
                  <span className="inline-flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-lk-mint shrink-0" aria-hidden="true" />
                    <span className="text-white/75">Visitors:</span>
                    <span className="font-display text-base sm:text-lg font-extrabold text-lk-yellow">
                      {(data.publicStats?.uniqueVisitors ?? 0).toLocaleString('en-IN')}
                    </span>
                  </span>
                )}
              </div>
            </div>
          </div>

          <PastelWaveDivider fill="#FFFBF2" />
        </section>
      )}

      {(!heroBanner || !heroBanner.enabled) && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-6 flex flex-wrap items-center justify-between gap-4 border-b border-lk-border">
          <div>
            <h1 className="font-display text-3xl font-bold text-school-navy">{profile.schoolName}</h1>
            <p className="text-school-navy/75 mt-1">{profile.tagline}</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('/admissions')}
              className="px-5 py-2.5 rounded-xl bg-lk-yellow text-school-navy text-sm font-bold cursor-pointer"
            >
              Apply for Admission
            </button>
          </div>
        </section>
      )}

      {/* 2. Welcome Section — Principal & Trustees */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-6">
            <div
              className={`grid grid-cols-1 gap-5 max-w-xl mx-auto lg:max-w-none ${
                displayPrincipal ? 'sm:grid-cols-2' : 'max-w-xs'
              }`}
            >
              {displayPrincipal && (
                <div className="relative">
                  <div
                    className="hidden sm:block absolute -bottom-2.5 -left-2.5 w-full h-full rounded-t-[80px] rounded-b-3xl bg-lk-pink/45"
                    aria-hidden="true"
                  />
                  <figure className="relative w-full rounded-t-[72px] sm:rounded-t-[80px] rounded-b-3xl overflow-hidden border-4 border-white shadow-sm bg-white h-full flex flex-col">
                    <div className="aspect-[4/5] w-full bg-lk-pink-soft overflow-hidden">
                      <SafeImage
                        src={displayPrincipal.photoUrl}
                        alt={`${displayPrincipal.name}, ${displayPrincipal.role} at London Kids Preschool, Lohegaon`}
                        className="w-full h-full object-cover object-top"
                      />
                    </div>
                    <figcaption className="px-4 py-3 text-center bg-white border-t border-lk-pink/40 mt-auto">
                      <p className="font-display text-sm sm:text-base font-bold text-school-navy">{displayPrincipal.name}</p>
                      <p className="text-xs font-semibold text-lk-pink-deep">{displayPrincipal.role}</p>
                    </figcaption>
                  </figure>
                </div>
              )}

              <div className="relative">
                <div
                  className="hidden sm:block absolute -bottom-2.5 -right-2.5 w-full h-full rounded-t-[80px] rounded-b-3xl bg-lk-sky/50"
                  aria-hidden="true"
                />
                <figure className="relative w-full rounded-t-[72px] sm:rounded-t-[80px] rounded-b-3xl overflow-hidden border-4 border-white shadow-sm bg-white h-full flex flex-col">
                  <div className="aspect-[4/5] w-full bg-lk-sky-soft overflow-hidden">
                    <SafeImage
                      src={displayCentreHead.photoUrl}
                      alt={`${displayCentreHead.name}, ${displayCentreHead.role} at London Kids Preschool, Lohegaon`}
                      className="w-full h-full object-cover object-[50%_15%] scale-[1.07]"
                    />
                  </div>
                  <figcaption className="px-4 py-3 text-center bg-white border-t border-lk-sky/40 mt-auto">
                    <p className="font-display text-sm sm:text-base font-bold text-school-navy">{displayCentreHead.name}</p>
                    <p className="text-xs font-semibold text-lk-sky-deep">{displayCentreHead.role}</p>
                  </figcaption>
                </figure>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 space-y-5">
            <p className="text-sm font-semibold text-lk-pink-deep">{t.sections.welcomeEyebrow}</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-school-navy leading-tight">
              {t.sections.welcomeTitle}
            </h2>
            <p className="font-baloo text-lg font-bold text-lk-sky-deep">
              जहाँ खेल-खेल में सीखते हैं बच्चे!
            </p>
            <p className="text-base text-school-navy/80 leading-relaxed max-w-2xl">
              {profile.aboutSummary}
            </p>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-semibold text-school-navy">
              {displayPrincipal && (
                <>
                  <span>{displayPrincipal.role}: {displayPrincipal.name}</span>
                  <span className="text-lk-border" aria-hidden="true">·</span>
                </>
              )}
              <span>{displayCentreHead.role}: {displayCentreHead.name}</span>
              <span className="text-lk-border" aria-hidden="true">·</span>
              <span className="text-school-navy/75 font-medium">{profile.experienceYears} Experience · Lohegaon, Pune</span>
            </div>
            <div className="pt-2 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onNavigate('/about')}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-lk-sky text-school-navy text-sm font-bold hover:bg-[#5BB9EC] transition-colors cursor-pointer"
              >
                {t.sections.readMoreAbout}
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
              {onOpenProspectus && (
                <button
                  type="button"
                  onClick={onOpenProspectus}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl border-2 border-lk-border bg-white text-school-navy text-sm font-bold hover:bg-lk-yellow-soft transition-colors cursor-pointer"
                >
                  <Download className="w-4 h-4 text-lk-saffron" aria-hidden="true" />
                  {t.hero.prospectusBtn}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Additional Trustees Grid (4 Cards) */}
        {extraTrustees.length > 0 && (
          <div className="mt-14 pt-10 border-t border-lk-border/70">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-7">
              <div>
                <p className="text-sm font-semibold text-lk-lavender-deep">Board of Trustees</p>
                <h3 className="font-display text-2xl sm:text-3xl font-bold text-school-navy mt-1">
                  Our Trustees
                </h3>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('/about')}
                className="inline-flex items-center gap-1.5 text-sm font-bold text-school-navy hover:text-lk-lavender-deep cursor-pointer whitespace-nowrap"
              >
                View Leadership
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {extraTrustees.map((trustee, idx) => {
                const bgTones = [
                  'bg-lk-lavender-soft',
                  'bg-lk-yellow-soft',
                  'bg-lk-mint-soft',
                  'bg-lk-pink-soft',
                ];
                const borderTones = [
                  'border-lk-lavender/50',
                  'border-lk-yellow/60',
                  'border-lk-mint/60',
                  'border-lk-pink/50',
                ];
                const textTones = [
                  'text-lk-lavender-deep',
                  'text-lk-saffron',
                  'text-lk-mint-deep',
                  'text-lk-pink-deep',
                ];
                const backTones = [
                  'bg-lk-lavender/40',
                  'bg-lk-yellow/45',
                  'bg-lk-mint/45',
                  'bg-lk-pink/40',
                ];
                const toneIdx = idx % 4;
                return (
                  <div key={trustee.id} className="relative h-full">
                    <div
                      className={`hidden sm:block absolute -bottom-2 -right-2 w-full h-full rounded-t-[60px] rounded-b-3xl ${backTones[toneIdx]}`}
                      aria-hidden="true"
                    />
                    <figure className="relative w-full h-full rounded-t-[56px] sm:rounded-t-[60px] rounded-b-3xl overflow-hidden border-4 border-white shadow-sm bg-white flex flex-col">
                      <div className={`aspect-[4/5] w-full ${bgTones[toneIdx]} overflow-hidden flex items-center justify-center`}>
                        {(() => {
                          const avatarFallback = (
                            <div className="flex flex-col items-center justify-center gap-2 text-center px-4">
                              <span className={`w-20 h-20 rounded-full bg-white/85 border-2 ${borderTones[toneIdx]} flex items-center justify-center font-display text-4xl font-bold ${textTones[toneIdx]}`}>
                                {(trustee.name || 'T').slice(0, 1).toUpperCase()}
                              </span>
                              <span className="text-xs font-semibold text-school-navy/55">
                                {trustee.role}
                              </span>
                            </div>
                          );
                          return trustee.photoUrl ? (
                            <SafeImage
                              src={trustee.photoUrl}
                              alt={`${trustee.name}, ${trustee.role} at London Kids Preschool, Lohegaon`}
                              className="w-full h-full object-cover object-top"
                              fallback={avatarFallback}
                            />
                          ) : (
                            avatarFallback
                          );
                        })()}
                      </div>
                      <figcaption className={`px-4 py-3.5 text-center bg-white border-t ${borderTones[toneIdx]} mt-auto space-y-1`}>
                        <p className="font-display text-base font-bold text-school-navy truncate">
                          {trustee.name}
                        </p>
                        <p className={`text-xs font-semibold ${textTones[toneIdx]}`}>
                          {trustee.role}
                        </p>
                        {(trustee.qualification || trustee.experience) && (
                          <p className="text-[11px] font-medium text-school-navy/65 truncate">
                            {[trustee.qualification, trustee.experience].filter(Boolean).join(' · ')}
                          </p>
                        )}
                        {trustee.bio && (
                          <p className="text-xs text-school-navy/70 leading-relaxed line-clamp-2 pt-0.5">
                            {trustee.bio}
                          </p>
                        )}
                      </figcaption>
                    </figure>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </section>

      <div className="px-4">
        <LotusSectionDivider label="Our Programs" />
      </div>

      {/* 3. Classes & Programs — Right after Leadership for Parent-First Flow */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <RevealOnScroll>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-sm font-semibold text-lk-sky-deep mb-2">{t.sections.programsEyebrow}</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-school-navy">
              {t.sections.programsTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('/programs')}
            className="inline-flex items-center gap-2 text-sm font-bold text-school-navy hover:text-lk-sky-deep cursor-pointer whitespace-nowrap"
          >
            {t.sections.viewAllPrograms}
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
        </RevealOnScroll>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {classes.map((cls, idx) => {
            const style = getClassStyle(cls, idx);
            return (
              <article
                key={cls.id}
                className={`rounded-2xl bg-white border-2 overflow-hidden flex flex-col justify-between transition-transform duration-200 hover:-translate-y-1 shadow-sm ${style.border}`}
              >
                <div>
                  <div className={`px-6 py-4 flex items-center justify-between gap-3 ${style.header}`}>
                    <h3 className="font-display text-xl font-extrabold">{cls.name}</h3>
                    <span className="text-xs font-extrabold tabular-nums whitespace-nowrap opacity-95">
                      {cls.ageGroup}
                    </span>
                  </div>
                  <div className="p-6 pb-4">
                    <p className={`text-xs font-bold uppercase tracking-wide ${style.accent}`}>
                      {cls.admissionsOpen ? 'Admissions Open' : 'Enquiry Closed'}
                    </p>
                    <p className="text-sm text-school-navy/80 leading-relaxed mt-2.5">
                      {cls.description}
                    </p>
                  </div>
                </div>
                <div className={`mx-6 mb-5 pt-4 border-t flex items-center justify-between gap-3 ${style.line}`}>
                  <span className="text-xs font-semibold text-school-navy/70 tabular-nums">{cls.timings}</span>
                  <button
                    type="button"
                    onClick={() => onNavigate('/admissions', { classFilter: cls.name })}
                    className="text-sm font-extrabold text-school-navy hover:text-lk-saffron transition-colors whitespace-nowrap cursor-pointer"
                  >
                    Enquire →
                  </button>
                </div>
              </article>
            );
          })}

          {classes.length % 3 === 2 && (
            <article className="rounded-3xl border-2 border-dashed border-lk-border bg-white p-6 flex flex-col justify-between">
              <div>
                <p className="text-xs font-semibold text-lk-sky-deep">Parent Guidance</p>
                <h3 className="font-display text-2xl font-bold text-school-navy mt-2">
                  Not sure which class fits?
                </h3>
                <p className="text-sm text-school-navy/75 leading-relaxed mt-3">
                  Speak with Trustee {profile.centreHead} or visit our Lohegaon campus to confirm age criteria, timings, and seat availability.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-lk-border/80 flex items-center justify-between gap-3">
                <a
                  href={`tel:${profile.admissionNumber.replace(/\s+/g, '')}`}
                  className="text-xs font-bold text-school-navy tabular-nums hover:underline"
                >
                  {profile.admissionNumber}
                </a>
                <button
                  type="button"
                  onClick={() => onNavigate('/contact')}
                  className="text-sm font-bold text-lk-sky-deep hover:text-school-navy transition-colors whitespace-nowrap cursor-pointer"
                >
                  Book Visit →
                </button>
              </div>
            </article>
          )}
        </div>
      </section>

      {/* 4. Why Parents Trust Us */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 lg:pb-20">
        <RevealOnScroll>
        <div className="text-center max-w-2xl mx-auto mb-10">
          <p className="text-sm font-semibold text-lk-pink-deep mb-2">{t.sections.whyEyebrow}</p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-school-navy">
            {t.sections.whyTitle}
          </h2>
          <p className="font-baloo text-lg font-bold text-lk-sky-deep mt-1.5">
            सुरक्षित माहौल, खुशहाल बचपन!
          </p>
        </div>
        </RevealOnScroll>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {WHY_CHOOSE_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className={`rounded-3xl border-2 p-6 flex items-start gap-4 shadow-xs ${item.tone}`}
              >
                <span className="w-11 h-11 rounded-2xl bg-white inline-flex items-center justify-center shrink-0 shadow-xs">
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-display text-lg font-bold text-school-navy">{item.title}</h3>
                  <p className="text-sm text-school-navy/80 mt-1.5 leading-relaxed">{item.description}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 5. Campus Tour & Celebration Videos */}
      {settings?.showVideosSection !== false && (
      <section className="bg-navy-school border-y-4 border-lk-yellow py-16 lg:py-20 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <RevealOnScroll>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-sm font-bold text-lk-yellow mb-2 inline-flex items-center gap-1.5">
                <PlayCircle className="w-4 h-4" aria-hidden="true" />
                {t.sections.videosEyebrow}
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-white">
                {t.sections.videosTitle}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/gallery')}
              className="inline-flex items-center gap-2 text-sm font-bold text-lk-yellow hover:text-white cursor-pointer whitespace-nowrap"
            >
              {t.sections.openVideoGallery}
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
          </RevealOnScroll>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start max-w-5xl mx-auto">
            <article className="bg-white border-2 border-lk-sky/70 rounded-3xl overflow-hidden shadow-sm">
              <div className="bg-school-navy aspect-[9/16] max-h-[480px] w-full flex items-center justify-center">
                <video
                  src={`${SCHOOL_VIDEOS.campusTour}#t=0.5`}
                  controls
                  playsInline
                  preload="metadata"
                  className="w-full h-full object-contain"
                >
                  Your browser does not support video playback.
                </video>
              </div>
              <div className="p-6">
                <p className="text-xs font-semibold text-lk-sky-deep">Campus Walkthrough</p>
                <h3 className="font-display text-xl font-bold text-school-navy mt-1">
                  London Kids Lohegaon Campus Tour
                </h3>
                <p className="text-sm text-school-navy/75 mt-2 leading-relaxed">
                  See our bright entrance, green outdoor lawn, and theme-painted classrooms featuring the solar system, water cycle, community helpers, good habits, and air transport murals.
                </p>
              </div>
            </article>

            <article className="bg-white border-2 border-lk-pink/70 rounded-3xl overflow-hidden shadow-sm">
              <div className="bg-school-navy aspect-[9/16] max-h-[480px] w-full flex items-center justify-center">
                <video
                  src={`${SCHOOL_VIDEOS.greenRainyDay}#t=0.5`}
                  controls
                  playsInline
                  preload="metadata"
                  className="w-full h-full object-contain"
                >
                  Your browser does not support video playback.
                </video>
              </div>
              <div className="p-6">
                <p className="text-xs font-semibold text-lk-pink-deep">School Celebration</p>
                <h3 className="font-display text-xl font-bold text-school-navy mt-1">
                  Green Day &amp; Rainy Day Celebration
                </h3>
                <p className="text-sm text-school-navy/75 mt-2 leading-relaxed">
                  Watch our little learners celebrate Rainy Season and Green Colour Day with colourful umbrellas, microphone speaking activities, rhymes, and handcrafted boards.
                </p>
              </div>
            </article>
          </div>
        </div>
      </section>
      )}

      {/* 6. Learning Through Play & Real Photo Gallery */}
      <section className="lk-play-band bg-gradient-to-r from-lk-pink-soft via-white to-lk-lavender-soft border-b border-lk-lavender/50 py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-sm font-semibold text-lk-pink-deep mb-2">{t.sections.galleryEyebrow}</p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-school-navy">
                {t.sections.galleryTitle}
              </h2>
            </div>
            <div className="flex items-center gap-5">
              <button
                type="button"
                onClick={() => onNavigate('/activities')}
                className="text-sm font-bold text-school-navy hover:text-lk-lavender-deep cursor-pointer whitespace-nowrap"
              >
                {t.sections.activitiesLink}
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/gallery')}
                className="inline-flex items-center gap-1.5 text-sm font-bold text-school-navy hover:text-lk-pink-deep cursor-pointer whitespace-nowrap"
              >
                {t.sections.fullGalleryLink}
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-10">
            {PLAY_ACTIVITIES.map((act) => {
              const Icon = act.icon;
              return (
                <div
                  key={act.label}
                  className={`rounded-2xl border px-3.5 py-3 flex items-center gap-2.5 sm:gap-3 shadow-xs ${act.color}`}
                >
                  <Icon className="w-5 h-5 shrink-0" aria-hidden="true" />
                  <span className="text-xs sm:text-sm font-bold text-school-navy leading-snug">{act.label}</span>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {(previewPhotos.length > 0 ? previewPhotos : realPhotoCards).map((item) => {
              const isGalleryItem = 'mediaType' in item;
              const imgUrl = isGalleryItem ? item.url : item.img;
              const title = isGalleryItem ? item.title : item.label;
              const subtitle = isGalleryItem ? item.category : item.sub;
              const borderClass = isGalleryItem ? 'border-lk-pink/70' : item.border;
              return (
                <button
                  key={title}
                  type="button"
                  onClick={() => onNavigate('/gallery')}
                  className={`text-left rounded-3xl overflow-hidden bg-white border-2 group cursor-pointer shadow-xs ${borderClass}`}
                >
                  <div className="aspect-[3/4] overflow-hidden bg-lk-cream">
                    <SafeImage
                      src={imgUrl}
                      alt={`${title} at London Kids Preschool, Lohegaon, Pune`}
                      className="w-full h-full object-cover object-top group-hover:scale-[1.03] transition-transform duration-300"
                    />
                  </div>
                  <div className="p-4">
                    <p className="font-display font-bold text-school-navy text-sm truncate">{title}</p>
                    <p className="text-xs text-school-navy/70 mt-0.5 truncate">{subtitle}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 7. Facilities & Safe Discovery */}
      <section className="bg-lk-mint-soft border-b border-lk-mint/70 py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <RevealOnScroll>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-sm font-semibold text-lk-mint-deep mb-2">{t.sections.facilitiesEyebrow}</p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-school-navy">
                {t.sections.facilitiesTitle}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/facilities')}
              className="inline-flex items-center gap-2 text-sm font-bold text-school-navy hover:text-lk-mint-deep cursor-pointer whitespace-nowrap"
            >
              {t.sections.exploreFacilities}
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
          </RevealOnScroll>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-6 aspect-[4/4] lg:aspect-auto lg:min-h-[420px] rounded-3xl overflow-hidden border-4 border-white shadow-sm relative bg-lk-mint-soft">
              <SafeImage
                src={facilities.find((f) => f.imageUrl)?.imageUrl || SCHOOL_IMAGES.foundationDay}
                alt="London Kids Preschool Lohegaon campus mural and CCTV monitoring"
                className="w-full h-full object-cover object-top"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-school-navy/90 via-school-navy/45 to-transparent p-6 sm:p-8 text-white">
                <h3 className="font-display text-2xl font-bold">Safe, CCTV-Monitored Campus</h3>
                <p className="text-sm text-white/95 mt-1.5 max-w-lg leading-relaxed">
                  Real campus photo showing our vibrant Lohegaon celebration wall with mounted CCTV monitoring for parent peace of mind.
                </p>
              </div>
            </div>

            <div className="lg:col-span-6 grid grid-cols-1 gap-4">
              {facilities.slice(0, 4).map((facility, idx) => {
                const Icon = FACILITY_ICON_LIST[idx % FACILITY_ICON_LIST.length];
                return (
                  <div
                    key={facility.id}
                    className="bg-white border border-lk-mint/80 rounded-2xl p-5 flex items-start gap-4 hover:shadow-xs transition-shadow"
                  >
                    <span className="w-11 h-11 rounded-2xl bg-lk-mint/35 text-school-navy inline-flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </span>
                    <div>
                      <h3 className="font-display text-base font-bold text-school-navy">{facility.title}</h3>
                      <p className="text-sm text-school-navy/75 mt-1 leading-relaxed">{facility.description}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 8. Upcoming Events & School Notice Board */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-7">
            <div className="flex items-end justify-between gap-4 mb-6">
              <div>
                <p className="text-sm font-semibold text-lk-sky-deep mb-1">{t.sections.eventsEyebrow}</p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-school-navy">{t.sections.eventsTitle}</h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('/events')}
                className="text-sm font-bold text-school-navy hover:text-lk-sky-deep cursor-pointer whitespace-nowrap"
              >
                {t.sections.viewAll}
              </button>
            </div>

            {featuredOrUpcoming.length === 0 ? (
              <div className="bg-lk-sky-soft/70 border border-lk-sky/60 rounded-3xl p-8 text-center">
                <Calendar className="w-8 h-8 text-lk-sky-deep mx-auto mb-3" aria-hidden="true" />
                <p className="font-display font-bold text-school-navy">No upcoming events published yet</p>
                <p className="text-sm text-school-navy/75 mt-1">
                  Events, celebrations, and parent-teacher meetings added by the school will appear here automatically.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {featuredOrUpcoming.map((ev) => (
                  <article
                    key={ev.id}
                    className="bg-white border-2 border-lk-sky/60 rounded-2xl p-5 flex flex-col sm:flex-row gap-5 items-start"
                  >
                    {ev.bannerUrl && (
                      <div className="w-full sm:w-36 aspect-[4/3] rounded-xl overflow-hidden shrink-0 border border-lk-sky/40">
                        <SafeImage src={ev.bannerUrl} alt={`${ev.title} – event at London Kids Preschool, Lohegaon, Pune`} />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-school-navy/65 tabular-nums">
                        {ev.category}
                        <span className="mx-2 text-lk-border" aria-hidden="true">·</span>
                        <span>{formatReadableDate(ev.eventDate)}</span>
                      </p>
                      <h3 className="font-display text-lg font-bold text-school-navy mt-1">{ev.title}</h3>
                      <p className="text-sm text-school-navy/75 mt-1.5 line-clamp-2">{ev.description}</p>
                      <p className="text-xs text-school-navy/65 mt-2 flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-lk-sky-deep" aria-hidden="true" />
                        {ev.venue}
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-5">
            <div className="flex items-end justify-between gap-4 mb-6">
              <div>
                <p className="text-sm font-semibold text-lk-pink-deep mb-1">{t.sections.noticesEyebrow}</p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-school-navy">{t.sections.noticesTitle}</h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('/events')}
                className="text-sm font-bold text-school-navy hover:text-lk-pink-deep cursor-pointer whitespace-nowrap"
              >
                {t.sections.noticesLink}
              </button>
            </div>

            {visibleNotices.length === 0 ? (
              <div className="bg-lk-pink-soft/75 border border-lk-pink/60 rounded-3xl p-8 text-center">
                <FileText className="w-8 h-8 text-lk-pink-deep mx-auto mb-3" aria-hidden="true" />
                <p className="font-display font-bold text-school-navy">No active notices right now</p>
                <p className="text-sm text-school-navy/75 mt-1">
                  Holiday announcements and important parent notices will be posted here as soon as they are published.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-lk-pink/40 border-2 border-lk-pink/60 rounded-2xl bg-white overflow-hidden">
                {visibleNotices.map((notice) => (
                  <article key={notice.id} className="p-5 hover:bg-lk-pink-soft/40 transition-colors">
                    <p className="text-xs text-school-navy/65 tabular-nums">
                      {notice.isImportant && (
                        <>
                          <span className="font-semibold text-lk-pink-deep">Important</span>
                          <span className="mx-2 text-lk-border" aria-hidden="true">·</span>
                        </>
                      )}
                      <span>{notice.category}</span>
                      <span className="mx-2 text-lk-border" aria-hidden="true">·</span>
                      <span>{formatReadableDate(notice.publishDate)}</span>
                    </p>
                    <h3 className="font-display text-base font-bold text-school-navy mt-1">{notice.title}</h3>
                    <p className="text-sm text-school-navy/75 mt-1 line-clamp-2">{notice.description}</p>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 9. Unified Reviews & Verified Public Ratings Showcase */}
      {settings?.showReviewsSection !== false && (
      <section className="bg-lk-lavender-soft border-y border-lk-lavender/60 py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <RevealOnScroll>
          <div className="rounded-3xl bg-white border-2 border-lk-yellow/80 p-6 sm:p-10 shadow-sm">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-7 space-y-4">
                <p className="text-sm font-bold text-lk-yellow-deep inline-flex items-center gap-1.5">
                  <Star className="w-4 h-4 fill-lk-yellow text-lk-yellow-deep" aria-hidden="true" />
                  {t.sections.reviewsEyebrow}
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-school-navy leading-tight">
                  {t.sections.reviewsTitle}
                </h2>
                <p className="text-sm sm:text-base text-school-navy/80 leading-relaxed">
                  {VERIFIED_LISTINGS.ratingNote} Read authentic feedback from parents on Google Maps and Justdial highlighting our cooperative staff, clean colourful classrooms, CCTV safety, and activity-based learning.
                </p>
                <div className="flex flex-wrap gap-3 pt-1">
                  <a
                    href={VERIFIED_LISTINGS.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => trackSiteEvent('mapClicks')}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-lk-yellow text-school-navy text-sm font-extrabold hover:brightness-105 transition whitespace-nowrap"
                  >
                    {t.sections.readLeaveReview}
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                  <a
                    href={VERIFIED_LISTINGS.justdialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-lk-border bg-lk-cream text-school-navy text-sm font-semibold hover:bg-lk-sky-soft/60 transition-colors whitespace-nowrap"
                  >
                    Justdial Listing (Moje Chal)
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                  <a
                    href={VERIFIED_LISTINGS.officialWebsiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-lk-border bg-white text-school-navy text-sm font-semibold hover:bg-lk-cream transition-colors whitespace-nowrap"
                  >
                    londonkids.co.in
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="rounded-3xl bg-lk-yellow-soft border-2 border-lk-yellow/80 p-6 sm:p-7 text-center space-y-2.5">
                  <div className="inline-flex items-center gap-1" aria-hidden="true">
                    {[0, 1, 2, 3, 4].map((s) => (
                      <Star key={s} className="w-6 h-6 fill-lk-yellow text-lk-yellow-deep" />
                    ))}
                  </div>
                  <p className="font-display text-3xl sm:text-4xl font-extrabold text-school-navy tabular-nums">
                    {VERIFIED_LISTINGS.ratingSummary}
                  </p>
                  <p className="text-xs sm:text-sm font-semibold text-school-navy/75">
                    Public preschool directory ratings for Lohegaon branches
                  </p>
                  <div className="pt-2 flex flex-wrap justify-center gap-2 text-[11px] font-bold text-school-navy/80">
                    <span className="px-2.5 py-1 rounded-full bg-white border border-lk-border">CCTV Safety</span>
                    <span className="px-2.5 py-1 rounded-full bg-white border border-lk-border">Caring Staff</span>
                    <span className="px-2.5 py-1 rounded-full bg-white border border-lk-border">Play-Based Learning</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          </RevealOnScroll>

          {data.settings.showTestimonials && testimonials.length > 0 && (
            <div className="space-y-5">
              <h3 className="font-display text-xl sm:text-2xl font-bold text-school-navy">
                Shared directly by our school families
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {testimonials.map((t) => (
                  <blockquote
                    key={t.id}
                    className="bg-white border-2 border-lk-lavender/60 rounded-3xl p-6 flex flex-col justify-between shadow-xs"
                  >
                    <div className="space-y-3">
                      <Quote className="w-6 h-6 text-lk-lavender" aria-hidden="true" />
                      <p className="text-sm text-school-navy/85 leading-relaxed">{t.quote}</p>
                    </div>
                    <footer className="mt-5 pt-4 border-t border-lk-lavender/30">
                      <p className="font-display text-sm font-bold text-school-navy">{t.parentName}</p>
                      {t.childClass && <p className="text-xs text-school-navy/65 mt-0.5">{t.childClass}</p>}
                    </footer>
                  </blockquote>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
      )}

      {/* 10. Creative & Impactful Visit Our Lohegaon Campus Map Showcase */}
      {settings?.showCampusMapSection !== false && (
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <RevealOnScroll>
        <div className="rounded-3xl bg-navy-school text-white overflow-hidden border-2 border-lk-yellow/80 shadow-xl">
          {/* Top Campus Info Strip */}
          <div className="px-6 py-6 sm:px-9 sm:py-7 border-b border-white/15 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <p className="text-xs sm:text-sm font-bold uppercase tracking-wider text-lk-yellow inline-flex items-center gap-1.5">
                <Navigation className="w-4 h-4" aria-hidden="true" />
                {t.sections.visitEyebrow}
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
                {t.sections.visitTitle}
              </h2>
            </div>

            <div className="flex flex-wrap gap-2 text-xs font-bold">
              <span className="px-3 py-1.5 rounded-full bg-white/12 border border-white/20 text-white">
                Moje Chal · Lohegaon 411047
              </span>
              <span className="px-3 py-1.5 rounded-full bg-white/12 border border-white/20 text-lk-yellow tabular-nums">
                Plus Code: JW2G+FF7
              </span>
              <span className="px-3 py-1.5 rounded-full bg-lk-mint/25 border border-lk-mint/50 text-[#A7F3C4]">
                CCTV Monitored
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
            {/* Left Interactive Campus Card */}
            <div className="lg:col-span-5 p-6 sm:p-9 flex flex-col justify-between gap-7">
              <div className="space-y-5">
                <div className="flex items-start gap-3">
                  <span className="w-10 h-10 rounded-2xl bg-lk-pink/25 text-lk-pink flex items-center justify-center shrink-0">
                    <MapPin className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-bold uppercase tracking-wider text-white/60">Address</p>
                    <p className="text-sm sm:text-base text-white/95 leading-relaxed mt-0.5">
                      {profile.address}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <span className="w-10 h-10 rounded-2xl bg-lk-mint/25 text-[#6EE7A0] flex items-center justify-center shrink-0">
                    <Phone className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-white/60">Admission Desk</p>
                    <a
                      href={`tel:${profile.contactNumber.replace(/\s+/g, '')}`}
                      className="text-base font-extrabold text-white hover:text-lk-yellow tabular-nums mt-0.5 inline-block"
                    >
                      {profile.contactNumber}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <span className="w-10 h-10 rounded-2xl bg-lk-sky/25 text-lk-sky flex items-center justify-center shrink-0">
                    <Clock className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-white/60">Visiting Hours</p>
                    <p className="text-sm text-white/90 tabular-nums mt-0.5">
                      {profile.timings} {!profile.timingsConfirmed && '(confirm with centre)'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-3 pt-2">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <a
                    href={VERIFIED_LISTINGS.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => trackSiteEvent('mapClicks')}
                    className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-extrabold school-btn-gold whitespace-nowrap"
                  >
                    <Navigation className="w-4 h-4" aria-hidden="true" />
                    {t.sections.getDirections}
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyAddress}
                    className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-white/12 border border-white/25 text-white text-sm font-bold hover:bg-white/20 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {copiedAddress ? (
                      <>
                        <Check className="w-4 h-4 text-[#6EE7A0]" aria-hidden="true" />
                        {t.sections.copied}
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4 text-lk-yellow" aria-hidden="true" />
                        {t.sections.copyAddress}
                      </>
                    )}
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <a
                    href={whatsappDirectionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => trackSiteEvent('whatsappClicks')}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#1EBE57] text-white text-xs sm:text-sm font-bold hover:brightness-110 transition whitespace-nowrap"
                  >
                    <MessageCircle className="w-4 h-4" aria-hidden="true" />
                    {t.sections.whatsappPin}
                  </a>
                  <button
                    type="button"
                    onClick={() => onNavigate('/contact')}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-lk-sky text-school-navy text-xs sm:text-sm font-extrabold hover:brightness-105 transition cursor-pointer whitespace-nowrap"
                  >
                    {t.sections.contactCentre}
                  </button>
                </div>
              </div>
            </div>

            {/* Right Embedded Google Map Frame */}
            <div className="lg:col-span-7 p-3 sm:p-5 lg:pl-0">
              <div className="h-full min-h-[280px] sm:min-h-[340px] lg:min-h-[400px] rounded-2xl overflow-hidden border-2 border-lk-yellow/70 bg-lk-sky-soft shadow-inner">
                <iframe
                  title="London Kids Preschool, Lohegaon Google Map"
                  src={profile.mapsEmbedUrl}
                  className="w-full h-full min-h-[280px] sm:min-h-[340px] lg:min-h-[400px] border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            </div>
          </div>
        </div>
        </RevealOnScroll>
      </section>
      )}

      {/* 10B. Preschool Admission Scholarship & Teaching Team */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-8 space-y-10">
        <ScholarshipSection
          phone={profile.admissionNumber}
          whatsappNumber={profile.whatsappNumber}
          schoolName={profile.schoolName}
          onApply={() => onNavigate('/admissions')}
        />
        <StaffTeamSection />
      </section>

      {/* 11. Parent Quick Answers FAQ */}
      {settings?.showFaqSection !== false && (
        <ParentFaqSection phone={profile.admissionNumber} timings={profile.timings} />
      )}

      {/* 12. Admission CTA — Mint Green Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-16 lg:pb-20">
        <RevealOnScroll>
        <div className="rounded-3xl bg-lk-mint-soft border-2 border-lk-mint p-7 sm:p-10 lg:p-12 flex flex-col lg:flex-row lg:items-center justify-between gap-8 shadow-xs">
          <div className="max-w-2xl">
            <p className="text-sm text-lk-mint-deep font-bold mb-2">{t.sections.admissionsOpen} · {t.hero.badgeSuffix}</p>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-school-navy leading-tight">
              {t.sections.ctaTitle}
            </h2>
            <p className="mt-3 text-school-navy/80 leading-relaxed text-sm sm:text-base">
              Speak directly with our admissions desk on {profile.admissionNumber} or submit the online enquiry form for Playgroup, Nursery, Junior KG, and Senior KG.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('/admissions')}
              className="px-6 py-3.5 rounded-xl text-sm font-extrabold whitespace-nowrap cursor-pointer school-btn-gold"
            >
              {t.sections.ctaEnquire}
            </button>
            {onOpenProspectus && (
              <button
                type="button"
                onClick={onOpenProspectus}
                className="px-5 py-3.5 rounded-xl bg-white border-2 border-lk-mint/70 text-school-navy text-sm font-extrabold hover:bg-lk-cream transition inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
              >
                <Download className="w-4 h-4 text-lk-mint-deep" aria-hidden="true" />
                {t.hero.prospectusBtn}
              </button>
            )}
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-6 py-3.5 rounded-xl bg-[#1EBE57] text-white text-sm font-extrabold hover:brightness-110 transition inline-flex items-center justify-center gap-2 whitespace-nowrap shadow-xs"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              {t.sections.ctaWhatsapp}
            </a>
          </div>
        </div>
        </RevealOnScroll>
      </section>
    </div>
  );
}
