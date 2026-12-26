import { ArrowRight, Monitor, Blocks, Trees, ShieldCheck, Sparkles } from 'lucide-react';
import type { PageRoute, PublicSiteData } from '../../types/school';
import { SafeImage } from '../SafeImage';

interface FacilitiesPageProps {
  data: PublicSiteData;
  onNavigate: (route: PageRoute) => void;
}

const ICONS = [Monitor, Blocks, Trees, ShieldCheck, Sparkles];

export function FacilitiesPage({ data, onNavigate }: FacilitiesPageProps) {
  const { facilities } = data;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 space-y-14">
      <div className="max-w-2xl">
        <p className="text-sm font-semibold text-lk-mint-deep mb-2">Campus Facilities & Learning</p>
        <h1 className="font-display text-4xl sm:text-5xl font-bold text-school-navy leading-tight">
          Safe, bright spaces built for early learners
        </h1>
        <p className="mt-4 text-base text-school-navy/80 leading-relaxed">
          From theme-painted classrooms and play areas to CCTV monitoring across our Lohegaon campus. Real facility photos are uploaded directly through the Admin Portal.
        </p>
      </div>

      <div className="space-y-8">
        {facilities.map((facility, idx) => {
          const Icon = ICONS[idx % ICONS.length];
          const hasPhoto = Boolean(facility.imageUrl?.trim());
          return (
            <article
              key={facility.id}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center bg-white border-2 border-lk-mint/70 rounded-3xl p-5 sm:p-7 shadow-xs"
            >
              {hasPhoto ? (
                <div
                  className={`lg:col-span-5 aspect-[3/4] max-h-[380px] mx-auto w-full rounded-2xl overflow-hidden border border-lk-mint/50 ${
                    idx % 2 === 1 ? 'lg:order-2' : ''
                  }`}
                >
                  <SafeImage
                    src={facility.imageUrl}
                    alt={`${facility.title} at London Kids Preschool, Lohegaon, Pune`}
                    className="w-full h-full object-cover object-top"
                  />
                </div>
              ) : (
                <div
                  className={`lg:col-span-4 rounded-2xl bg-lk-mint-soft border border-lk-mint/80 p-8 flex flex-col items-center justify-center text-center min-h-[180px] ${
                    idx % 2 === 1 ? 'lg:order-2' : ''
                  }`}
                >
                  <span className="w-14 h-14 rounded-2xl bg-white text-school-navy inline-flex items-center justify-center shadow-xs mb-3">
                    <Icon className="w-7 h-7" aria-hidden="true" />
                  </span>
                  <span className="text-xs font-semibold text-lk-mint-deep">{facility.category || 'Campus Space'}</span>
                </div>
              )}
              <div
                className={`${hasPhoto ? 'lg:col-span-7' : 'lg:col-span-8'} space-y-3 ${
                  idx % 2 === 1 ? 'lg:order-1' : ''
                }`}
              >
                <p className="text-xs font-semibold text-lk-mint-deep">
                  {String(idx + 1).padStart(2, '0')}. {facility.category || 'Facility'}
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-school-navy">{facility.title}</h2>
                <p className="text-base text-school-navy/80 leading-relaxed">{facility.description}</p>
              </div>
            </article>
          );
        })}
      </div>

      <div className="bg-lk-mint-soft border-2 border-lk-mint rounded-3xl p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <h2 className="font-display text-2xl font-bold text-school-navy">Want to see our campus in person?</h2>
          <p className="text-sm text-school-navy/80 mt-1">Contact us to book a morning tour of our classrooms and play zones.</p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('/contact')}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-lk-yellow text-school-navy text-sm font-bold hover:bg-[#F7C23B] cursor-pointer whitespace-nowrap shadow-xs"
        >
          Book a Visit
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
