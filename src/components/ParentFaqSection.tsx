import { useState } from 'react';
import { ChevronDown, HelpCircle } from 'lucide-react';

interface ParentFaqSectionProps {
  phone: string;
  timings: string;
}

export function ParentFaqSection({ phone, timings }: ParentFaqSectionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const faqs = [
    {
      q: 'Which classes are offered at London Kids Preschool, Lohegaon?',
      a: 'We offer four core early-childhood programs: Playgroup (2–3 years), Nursery (3–4 years), Junior Kindergarten (4–5 years), and Senior Kindergarten (5–6 years). Exact age cut-offs can be confirmed at our campus.',
    },
    {
      q: 'Do you provide a Daycare facility?',
      a: `No, our Lohegaon campus focuses exclusively on preschool programs (Playgroup to Senior Kindergarten) and does not offer a Daycare facility. Call ${phone} for batch timing details.`,
    },
    {
      q: 'What are the school timings?',
      a: `Typical preschool timings are ${timings}. Please confirm exact batch timings and seasonal schedules directly with our centre during your visit or phone call.`,
    },
    {
      q: 'How is child safety managed on campus?',
      a: 'Our Lohegaon campus is monitored by CCTV cameras across classrooms and key areas, with supervised entry and pickup by our caring educators and Principal Barkha Shrivastav.',
    },
    {
      q: 'How can parents apply for admission or book a campus visit?',
      a: `Submit the online Admission Enquiry form right on this website, message us on WhatsApp, or call ${phone} directly to schedule a personal tour of our classrooms and play lawn.`,
    },
  ];

  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
      <div className="text-center max-w-2xl mx-auto mb-8">
        <p className="text-xs font-bold uppercase tracking-wider text-lk-sky-deep mb-1.5 inline-flex items-center gap-1.5">
          <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
          Parent Quick Answers
        </p>
        <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-school-navy">
          Frequently Asked Questions
        </h2>
      </div>

      <div className="space-y-3">
        {faqs.map((item, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div
              key={item.q}
              className="rounded-2xl bg-white border border-lk-border overflow-hidden transition-colors"
            >
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenIndex(isOpen ? null : idx)}
                className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left cursor-pointer hover:bg-lk-cream/50 transition-colors"
              >
                <span className="font-display text-sm sm:text-base font-bold text-school-navy">
                  {item.q}
                </span>
                <ChevronDown
                  className={`w-4 h-4 text-school-navy/60 shrink-0 transition-transform duration-200 ${
                    isOpen ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>
              {isOpen && (
                <div className="px-5 pb-4 pt-0 text-sm text-school-navy/80 leading-relaxed border-t border-lk-border/50">
                  <p className="pt-3">{item.a}</p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
