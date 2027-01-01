import { ArrowRight } from 'lucide-react';
import type { PageRoute, PublicSiteData } from '../../types/school';
import { SCHOOL_IMAGES } from '../../data/defaults';
import { resolveLeadership } from '../../utils/trustees';
import { SafeImage } from '../SafeImage';
import { LotusSectionDivider } from '../IndianMotifs';
import { ScholarshipSection, StaffTeamSection, TrustOverviewSection } from '../SchoolHighlights';

interface AboutPageProps {
  data: PublicSiteData;
  onNavigate: (route: PageRoute) => void;
}

export function AboutPage({ data, onNavigate }: AboutPageProps) {
  const { profile, settings, teachers } = data;
  const {
    displayPrincipal,
    primaryTrustee: displayCentreHead,
    extraTrustees,
  } = resolveLeadership(teachers, profile, settings?.showPrincipal !== false);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 space-y-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-6 space-y-5">
          <p className="text-sm font-semibold text-lk-pink-deep">Namaste · About Us</p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-school-navy leading-tight">
            {profile.schoolName}
          </h1>
          <p className="text-base text-school-navy/80 leading-relaxed">{profile.aboutSummary}</p>
          <p className="text-sm text-school-navy/75 leading-relaxed">
            Located on Lohgaon-Shinde Vadgaon Road, Moje Chal, Lohegaon, Pune, Maharashtra, our campus welcomes families looking for a caring nursery school and kindergarten in Lohegaon Pune. Explore our{' '}
            <button type="button" onClick={() => onNavigate('/programs')} className="font-semibold text-lk-sky-deep hover:underline cursor-pointer">
              Playgroup, Nursery &amp; KG programs
            </button>
            , tour our{' '}
            <button type="button" onClick={() => onNavigate('/facilities')} className="font-semibold text-lk-sky-deep hover:underline cursor-pointer">
              campus facilities
            </button>
            , or start your{' '}
            <button type="button" onClick={() => onNavigate('/admissions')} className="font-semibold text-lk-sky-deep hover:underline cursor-pointer">
              preschool admission enquiry
            </button>
            .
          </p>
          <div className="pt-4 grid grid-cols-2 gap-4 border-t border-lk-border">
            <div>
              <span className="font-display text-xl font-bold text-school-navy block tabular-nums">{profile.experienceYears}</span>
              <span className="text-xs text-school-navy/65">Operating Experience</span>
            </div>
            {displayPrincipal && (
              <div>
                <span className="font-display text-xl font-bold text-school-navy block">{displayPrincipal.name}</span>
                <span className="text-xs text-school-navy/65">{displayPrincipal.role}</span>
              </div>
            )}
            <div>
              <span className="font-display text-xl font-bold text-school-navy block">{profile.centreHead}</span>
              <span className="text-xs text-school-navy/65">Main Trustee</span>
            </div>
            <div>
              <span className="font-display text-xl font-bold text-school-navy block tabular-nums">{profile.timings}</span>
              <span className="text-xs text-school-navy/65">School Timings {!profile.timingsConfirmed && '(confirm with centre)'}</span>
            </div>
          </div>
        </div>
        <div className="lg:col-span-6">
          <div className="relative">
            <div
              className="hidden sm:block absolute -bottom-3 -right-3 w-full h-full rounded-t-[110px] rounded-b-3xl bg-lk-yellow/55"
              aria-hidden="true"
            />
            <div className="relative aspect-[3/4] max-h-[480px] max-w-md mx-auto rounded-t-[90px] sm:rounded-t-[110px] rounded-b-3xl overflow-hidden border-4 border-white shadow-sm">
              <SafeImage
                src={SCHOOL_IMAGES.independenceDay}
                alt="Independence Day celebration at London Kids Preschool, Lohegaon"
                eager
                className="w-full h-full object-cover object-top"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Vision, Mission, Methodology */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-lk-sky-soft border-2 border-lk-sky/80 rounded-3xl p-7">
          <h2 className="font-display text-xl font-bold text-school-navy">Our Vision</h2>
          <p className="mt-3 text-sm text-school-navy/80 leading-relaxed">{profile.vision}</p>
        </div>
        <div className="bg-lk-yellow-soft border-2 border-lk-yellow/80 rounded-3xl p-7">
          <h2 className="font-display text-xl font-bold text-school-navy">Our Mission</h2>
          <p className="mt-3 text-sm text-school-navy/80 leading-relaxed">{profile.mission}</p>
        </div>
        <div className="bg-lk-mint-soft border-2 border-lk-mint/90 rounded-3xl p-7">
          <h2 className="font-display text-xl font-bold text-school-navy">Teaching Methodology</h2>
          <p className="mt-3 text-sm text-school-navy/80 leading-relaxed">{profile.methodology}</p>
        </div>
      </div>

      <LotusSectionDivider label="School Leadership" />

      {/* Leadership Section — Dynamic Principal & Trustees */}
      <section className="bg-lk-lavender-soft border-2 border-lk-lavender/65 rounded-3xl p-8 sm:p-12 space-y-10">
        {/* Principal Row */}
        {displayPrincipal && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <figure className="lg:col-span-4 rounded-t-[60px] rounded-b-2xl overflow-hidden border-4 border-white shadow-xs bg-white max-w-xs mx-auto w-full">
              <div className="aspect-[4/5] w-full overflow-hidden bg-lk-lavender-soft">
                <SafeImage
                  src={displayPrincipal.photoUrl}
                  alt={`${displayPrincipal.name}, ${displayPrincipal.role} at London Kids Preschool, Lohegaon`}
                  className="w-full h-full object-cover object-top"
                />
              </div>
              <figcaption className="px-4 py-3 text-center bg-white border-t border-lk-lavender/40">
                <p className="font-display text-base font-bold text-school-navy">{displayPrincipal.name}</p>
                <p className="text-xs font-semibold text-lk-lavender-deep">{displayPrincipal.role} · London Kids Lohegaon</p>
              </figcaption>
            </figure>
            <div className="lg:col-span-8 space-y-3">
              <p className="text-sm font-semibold text-lk-lavender-deep">{displayPrincipal.role}</p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-school-navy">
                {displayPrincipal.name}
              </h2>
              <p className="text-base text-school-navy/85 leading-relaxed">
                {displayPrincipal.bio}
              </p>
            </div>
          </div>
        )}

        {/* Trustee Row */}
        <div
          className={`grid grid-cols-1 lg:grid-cols-12 gap-8 items-center ${
            displayPrincipal ? 'pt-10 border-t border-lk-lavender/50' : ''
          }`}
        >
          <figure className="lg:col-span-4 rounded-t-[60px] rounded-b-2xl overflow-hidden border-4 border-white shadow-xs bg-white max-w-xs mx-auto w-full">
            <div className="aspect-[4/5] w-full overflow-hidden bg-lk-sky-soft">
              <SafeImage
                src={displayCentreHead.photoUrl}
                alt={`${displayCentreHead.name}, ${displayCentreHead.role} at London Kids Preschool, Lohegaon`}
                className="w-full h-full object-cover object-[50%_15%] scale-[1.07]"
              />
            </div>
            <figcaption className="px-4 py-3 text-center bg-white border-t border-lk-sky/40">
              <p className="font-display text-base font-bold text-school-navy">{displayCentreHead.name}</p>
              <p className="text-xs font-semibold text-lk-sky-deep">{displayCentreHead.role} · London Kids Lohegaon</p>
            </figcaption>
          </figure>
          <div className="lg:col-span-8 space-y-4">
            <div className="space-y-2">
              <p className="text-sm font-semibold text-lk-sky-deep">Trustee’s Message</p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-school-navy">
                {displayCentreHead.name}
              </h2>
              <p className="text-base text-school-navy/85 leading-relaxed">{displayCentreHead.bio}</p>
            </div>
            <div className="pt-1">
              <button
                type="button"
                onClick={() => onNavigate('/contact')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-lk-yellow text-school-navy text-sm font-bold hover:bg-[#F7C23B] cursor-pointer"
              >
                Schedule a Campus Visit
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* Additional Trustees Grid */}
        {extraTrustees.length > 0 && (
          <div className="pt-10 border-t border-lk-lavender/50 space-y-6">
            <div className="text-center">
              <p className="text-sm font-semibold text-lk-lavender-deep">Board of Trustees</p>
              <h3 className="font-display text-2xl sm:text-3xl font-bold text-school-navy mt-1">
                Our Trustees
              </h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {extraTrustees.map((trustee) => (
                <figure
                  key={trustee.id}
                  className="rounded-t-[56px] rounded-b-3xl overflow-hidden border-4 border-white shadow-xs bg-white flex flex-col h-full"
                >
                  <div className="aspect-[4/5] w-full overflow-hidden bg-lk-lavender-soft flex items-center justify-center">
                    {(() => {
                      const avatarFallback = (
                        <div className="flex flex-col items-center justify-center gap-2 text-center px-4">
                          <span className="w-20 h-20 rounded-full bg-white/85 border-2 border-lk-lavender/50 flex items-center justify-center font-display text-4xl font-bold text-lk-lavender-deep">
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
                  <figcaption className="p-4 text-center bg-white border-t border-lk-lavender/40 mt-auto space-y-1">
                    <p className="font-display text-base font-bold text-school-navy">{trustee.name}</p>
                    <p className="text-xs font-semibold text-lk-lavender-deep">{trustee.role}</p>
                    {(trustee.qualification || trustee.experience) && (
                      <p className="text-[11px] text-school-navy/65">
                        {[trustee.qualification, trustee.experience].filter(Boolean).join(' · ')}
                      </p>
                    )}
                    {trustee.bio && (
                      <p className="text-xs text-school-navy/75 leading-relaxed line-clamp-2 pt-0.5">
                        {trustee.bio}
                      </p>
                    )}
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        )}
      </section>

      <TrustOverviewSection />

      <StaffTeamSection />

      <ScholarshipSection
        phone={profile.admissionNumber}
        whatsappNumber={profile.whatsappNumber}
        schoolName={profile.schoolName}
        onApply={() => onNavigate('/admissions')}
        compact
      />
    </div>
  );
}
