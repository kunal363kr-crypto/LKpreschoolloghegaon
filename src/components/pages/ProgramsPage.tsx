import { useState } from 'react';
import { ArrowRight, Clock, X, CheckCircle2 } from 'lucide-react';
import type { ClassProgram, PageRoute, PublicSiteData } from '../../types/school';

interface ProgramsPageProps {
  data: PublicSiteData;
  onNavigate: (route: PageRoute, options?: { classFilter?: string }) => void;
}

const CARD_STYLES = [
  { card: 'bg-lk-yellow-soft border-lk-yellow', divider: 'border-lk-yellow/60', accent: 'text-lk-yellow-deep' },
  { card: 'bg-lk-sky-soft border-lk-sky', divider: 'border-lk-sky/60', accent: 'text-lk-sky-deep' },
  { card: 'bg-lk-pink-soft border-lk-pink', divider: 'border-lk-pink/60', accent: 'text-lk-pink-deep' },
  { card: 'bg-lk-lavender-soft border-lk-lavender', divider: 'border-lk-lavender/60', accent: 'text-lk-lavender-deep' },
  { card: 'bg-lk-mint-soft border-lk-mint', divider: 'border-lk-mint/70', accent: 'text-lk-mint-deep' },
];

function getProgramStyle(cls: ClassProgram, idx: number) {
  const map = {
    yellow: CARD_STYLES[0],
    sky: CARD_STYLES[1],
    pink: CARD_STYLES[2],
    purple: CARD_STYLES[3],
  };
  return map[cls.accent] ?? CARD_STYLES[idx % CARD_STYLES.length];
}

export function ProgramsPage({ data, onNavigate }: ProgramsPageProps) {
  const { classes, profile } = data;
  const [selectedProgram, setSelectedProgram] = useState<ClassProgram | null>(null);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 space-y-12">
      <div className="max-w-2xl">
        <p className="text-sm font-semibold text-lk-sky-deep mb-2">Classes & Programs</p>
        <h1 className="font-display text-4xl sm:text-5xl font-bold text-school-navy leading-tight">
          Playschool, Nursery &amp; Kindergarten in Lohegaon Pune
        </h1>
        <p className="mt-4 text-base text-school-navy/80 leading-relaxed">
          Discover structured Playgroup, Nursery, Junior KG, and Senior KG programs at our preschool in Lohegaon, Pune. Age guidelines below can be confirmed directly with our admissions desk at {profile.admissionNumber}.
        </p>
      </div>

      <div className="flex flex-wrap gap-3 text-sm">
        <button
          type="button"
          onClick={() => onNavigate('/admissions')}
          className="px-4 py-2.5 rounded-xl border-2 border-lk-sky bg-lk-sky-soft text-school-navy font-semibold hover:bg-lk-sky/40 cursor-pointer"
        >
          Apply for Admission
        </button>
        <button
          type="button"
          onClick={() => onNavigate('/facilities')}
          className="px-4 py-2.5 rounded-xl border-2 border-lk-mint bg-lk-mint-soft text-school-navy font-semibold hover:bg-lk-mint/40 cursor-pointer"
        >
          View Facilities
        </button>
        <button
          type="button"
          onClick={() => onNavigate('/activities')}
          className="px-4 py-2.5 rounded-xl border-2 border-lk-yellow bg-lk-yellow-soft text-school-navy font-semibold hover:bg-lk-yellow/40 cursor-pointer"
        >
          Explore Activities
        </button>
        <button
          type="button"
          onClick={() => onNavigate('/about')}
          className="px-4 py-2.5 rounded-xl border-2 border-lk-pink bg-lk-pink-soft text-school-navy font-semibold hover:bg-lk-pink/40 cursor-pointer"
        >
          About Our School
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {classes.map((cls, idx) => {
          const style = getProgramStyle(cls, idx);
          return (
            <article
              key={cls.id}
              className={`rounded-3xl border-2 p-7 sm:p-8 flex flex-col justify-between shadow-xs ${style.card}`}
            >
              <div>
                <p className="text-xs font-semibold text-school-navy/75 tabular-nums flex flex-wrap items-center gap-2">
                  <span>
                    {cls.ageGroup}
                    {!cls.ageConfirmed && ' (confirm with school)'}
                  </span>
                  <span className="text-school-navy/35" aria-hidden="true">·</span>
                  <span className={style.accent}>{cls.admissionsOpen ? 'Admissions Open' : 'Currently Closed'}</span>
                </p>
                <h2 className="font-display text-2xl font-bold text-school-navy mt-2">{cls.name}</h2>
                <p className="mt-3 text-sm sm:text-base text-school-navy/80 leading-relaxed">{cls.description}</p>

                <p className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-school-navy/80 tabular-nums">
                  <Clock className="w-4 h-4 text-school-navy/70" aria-hidden="true" />
                  {cls.timings}
                </p>

                {cls.activities && cls.activities.length > 0 && (
                  <div className={`mt-5 pt-5 border-t ${style.divider}`}>
                    <p className="text-xs font-bold text-school-navy mb-2">Key Activities</p>
                    <p className="text-sm text-school-navy/80 leading-relaxed">
                      {cls.activities.join(' · ')}
                    </p>
                  </div>
                )}
              </div>

              <div className="mt-7 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate('/admissions', { classFilter: cls.name })}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-school-navy text-white text-sm font-semibold hover:bg-school-navy-deep transition-colors cursor-pointer whitespace-nowrap"
                >
                  Enquire for {cls.name}
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedProgram(cls)}
                  className="px-4 py-2.5 rounded-xl bg-white/85 border border-school-navy/15 text-school-navy text-sm font-bold hover:bg-white transition-colors cursor-pointer whitespace-nowrap"
                >
                  View Details
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {/* Interactive Program Detail Modal */}
      {selectedProgram && (
        <div
          className="fixed inset-0 z-50 bg-school-navy/75 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`${selectedProgram.name} program details`}
          onClick={() => setSelectedProgram(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-xl w-full overflow-hidden shadow-2xl border border-lk-border"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-school-navy text-white px-6 py-5 flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-lk-yellow">
                  {selectedProgram.ageGroup}
                  {!selectedProgram.ageConfirmed && ' (confirm with campus)'}
                </p>
                <h2 className="font-display text-2xl font-bold mt-1">{selectedProgram.name}</h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedProgram(null)}
                aria-label="Close program details"
                className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 inline-flex items-center justify-center cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-5">
              <p className="text-sm sm:text-base text-school-navy/85 leading-relaxed">
                {selectedProgram.description}
              </p>

              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="rounded-2xl bg-lk-sky-soft border border-lk-sky/60 p-4">
                  <p className="text-xs font-semibold text-lk-sky-deep">Timings</p>
                  <p className="font-bold text-school-navy mt-1 tabular-nums">{selectedProgram.timings}</p>
                </div>
                <div className="rounded-2xl bg-lk-mint-soft border border-lk-mint/70 p-4">
                  <p className="text-xs font-semibold text-lk-mint-deep">Admission Status</p>
                  <p className="font-bold text-school-navy mt-1">
                    {selectedProgram.admissionsOpen ? 'Admissions Open' : 'Currently Closed'}
                  </p>
                </div>
              </div>

              {selectedProgram.activities && selectedProgram.activities.length > 0 && (
                <div>
                  <h3 className="font-display text-sm font-bold text-school-navy mb-2.5">
                    Included Learning Activities
                  </h3>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {selectedProgram.activities.map((activity) => (
                      <li key={activity} className="flex items-center gap-2 text-sm text-school-navy/85">
                        <CheckCircle2 className="w-4 h-4 text-lk-mint-deep shrink-0" aria-hidden="true" />
                        <span>{activity}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="pt-2 flex flex-wrap gap-3 justify-end border-t border-lk-border">
                <button
                  type="button"
                  onClick={() => setSelectedProgram(null)}
                  className="px-4 py-2.5 rounded-xl border border-lk-border text-sm font-semibold text-school-navy/80 hover:bg-lk-cream cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const name = selectedProgram.name;
                    setSelectedProgram(null);
                    onNavigate('/admissions', { classFilter: name });
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-lk-yellow text-school-navy text-sm font-bold hover:bg-[#F7C23B] cursor-pointer"
                >
                  Apply for {selectedProgram.name}
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
