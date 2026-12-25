import { ArrowLeft, Printer, ShieldAlert, FileText } from 'lucide-react';
import type { PageRoute, PublicSiteData } from '../../types/school';

interface TermsPageProps {
  data: PublicSiteData;
  onNavigate: (route: PageRoute) => void;
}

const LAST_UPDATED = '25 December 2026';

const SECTIONS = [
  {
    number: '1',
    title: 'Website Development',
    paragraphs: [
      'The website will be developed according to the features and requirements agreed upon with the client under the selected Standard Plan.',
    ],
  },
  {
    number: '2',
    title: 'Client Responsibilities',
    paragraphs: [
      'The client must provide accurate school information, photographs, videos, logo, contact details and other required content.',
      'The client is responsible for ensuring that they have permission to share all supplied photographs, videos and other materials.',
    ],
  },
  {
    number: '3',
    title: 'Content & Approval',
    paragraphs: [
      'The client must review and approve the website content and design before final publication.',
      "Any incorrect information supplied by the client remains the client's responsibility.",
    ],
  },
  {
    number: '4',
    title: 'Additional Requirements',
    paragraphs: [
      'Features or modifications outside the agreed project scope may require additional charges and separate approval.',
    ],
  },
  {
    number: '5',
    title: 'Domain & Hosting',
    paragraphs: [
      'Domain registration, renewal, hosting and third-party service charges will be handled according to the agreed project package.',
    ],
  },
  {
    number: '6',
    title: 'Payment Terms',
    paragraphs: [
      'Payment milestones and final payment arrangements will be mutually agreed upon before project handover.',
    ],
  },
  {
    number: '7',
    title: 'Refund Policy',
    paragraphs: [
      'Once development work has commenced, payments made for completed development work are non-refundable.',
    ],
  },
  {
    number: '8',
    title: 'Maintenance & Support',
    paragraphs: [
      'Post-delivery maintenance, major modifications and additional features are not automatically included unless agreed upon separately.',
    ],
  },
  {
    number: '9',
    title: 'Third-Party Services',
    paragraphs: [
      'The developer is not responsible for interruptions, price changes or service failures caused by external platforms, hosting providers, domain registrars or third-party services.',
    ],
  },
  {
    number: '10',
    title: 'Website Security',
    paragraphs: [
      'Reasonable security practices will be implemented. However, no online system can guarantee absolute protection against every possible security threat.',
    ],
  },
  {
    number: '11',
    title: 'Intellectual Property',
    paragraphs: [
      'The client may use the completed website for its school business after fulfilling the agreed payment obligations. Third-party assets, fonts, libraries and services remain subject to their respective licences.',
    ],
  },
  {
    number: '12',
    title: 'Termination',
    paragraphs: [
      'Any cancellation or termination of the project will be handled according to the mutually agreed payment and delivery terms.',
    ],
  },
  {
    number: '13',
    title: 'Agreement',
    paragraphs: [
      'By approving the project and proceeding with development, the client acknowledges these terms.',
    ],
  },
];

export function TermsPage({ data, onNavigate }: TermsPageProps) {
  return (
    <div className="bg-lk-cream py-10 sm:py-14 lg:py-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Top Navigation & Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="inline-flex items-center gap-2 text-sm font-bold text-school-navy hover:text-lk-saffron transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Back to Home
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border-2 border-lk-border bg-white text-xs sm:text-sm font-bold text-school-navy hover:bg-lk-yellow-soft transition-colors cursor-pointer"
          >
            <Printer className="w-4 h-4" aria-hidden="true" />
            Print / Save PDF
          </button>
        </div>

        {/* Review Notice */}
        <div className="rounded-2xl bg-lk-yellow-soft border-2 border-lk-yellow p-4 sm:p-5 flex items-start gap-3">
          <ShieldAlert className="w-5 h-5 text-lk-yellow-deep shrink-0 mt-0.5" aria-hidden="true" />
          <div className="text-xs sm:text-sm text-school-navy/90 leading-relaxed">
            <p className="font-bold text-school-navy">Developer Terms Only — Not School Policy</p>
            <p className="mt-0.5">
              These Terms &amp; Conditions are the <strong>developer’s website design &amp; development terms</strong> (by Kunal) for client review and approval before final project handover. They are <strong>not</strong> school admission, fee, or parent-facing rules for {data.profile.schoolName}, and do not constitute a signed agreement until mutually approved by {data.profile.centreHead} and Kunal.
            </p>
          </div>
        </div>

        {/* Legal Document Sheet */}
        <article className="bg-white border border-lk-border rounded-3xl shadow-sm overflow-hidden">
          <header className="bg-navy-school text-white px-6 sm:px-10 py-8 sm:py-10 border-b-4 border-lk-yellow">
            <p className="text-xs font-bold uppercase tracking-wider text-lk-yellow inline-flex items-center gap-2">
              <FileText className="w-4 h-4" aria-hidden="true" />
              Developer Service Terms · Not School Terms
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold mt-2">
              Developer Terms &amp; Conditions
            </h1>
            <p className="text-sm sm:text-base text-white/85 mt-1.5 font-medium">
              Website Design &amp; Development Agreement · Prepared by Developer Kunal for {data.profile.schoolName}
            </p>
            <div className="mt-5 pt-4 border-t border-white/15 flex flex-wrap gap-x-6 gap-y-1 text-xs text-white/80">
              <span>
                <strong className="text-white">Document Owner:</strong> Developer (Kunal)
              </span>
              <span>
                <strong className="text-white">Client:</strong> {data.profile.schoolName} ({data.profile.centreHead})
              </span>
              <span>
                <strong className="text-white">Plan Scope:</strong> Standard Plan
              </span>
              <span className="tabular-nums">
                <strong className="text-white">Last Updated:</strong> {LAST_UPDATED}
              </span>
            </div>
          </header>

          <div className="px-6 sm:px-10 py-8 sm:py-10 space-y-8">
            <p className="text-sm sm:text-base text-school-navy/85 leading-relaxed border-l-4 border-lk-saffron pl-4 py-1 bg-lk-cream rounded-r-xl">
              These are the <strong>developer’s terms</strong> governing the design, development, delivery and maintenance of the{' '}
              <strong>London Kids Preschool</strong> website by <strong>Kunal</strong>. They apply solely between the developer and the school client — for school admissions, timings, or parent enquiries, please contact the school directly.
            </p>

            {/* Quick Section Jump List */}
            <nav
              aria-label="Developer Terms & Conditions sections"
              className="rounded-2xl bg-lk-cream/80 border border-lk-border p-4 sm:p-5 print:hidden"
            >
              <p className="text-xs font-bold uppercase tracking-wider text-school-navy/65 mb-2.5">
                Contents
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1.5 text-xs sm:text-sm">
                {SECTIONS.map((sec) => (
                  <a
                    key={sec.number}
                    href={`#terms-sec-${sec.number}`}
                    className="text-school-navy/80 hover:text-lk-saffron font-medium transition-colors"
                  >
                    {sec.number}. {sec.title}
                  </a>
                ))}
              </div>
            </nav>

            {/* Numbered Terms */}
            <div className="space-y-6 divide-y divide-lk-border/70">
              {SECTIONS.map((sec, idx) => (
                <section
                  key={sec.number}
                  id={`terms-sec-${sec.number}`}
                  className={idx === 0 ? 'scroll-mt-24' : 'pt-6 scroll-mt-24'}
                >
                  <h2 className="font-display text-lg sm:text-xl font-bold text-school-navy flex items-baseline gap-2.5">
                    <span className="text-lk-saffron tabular-nums">{sec.number}.</span>
                    <span>{sec.title}</span>
                  </h2>
                  <div className="mt-2.5 space-y-2.5 text-sm sm:text-base text-school-navy/85 leading-relaxed pl-0 sm:pl-6">
                    {sec.paragraphs.map((p, i) => (
                      <p key={i}>{p}</p>
                    ))}
                  </div>
                </section>
              ))}
            </div>

            {/* Developer Signature Block */}
            <footer className="mt-10 pt-6 border-t-2 border-lk-border flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <p className="font-display text-base font-extrabold text-school-navy">
                  Developed by Kunal
                </p>
                <p className="text-xs sm:text-sm text-school-navy/70">
                  Website Development &amp; Digital Solutions
                </p>
              </div>
              <div className="flex flex-wrap gap-3 print:hidden">
                <button
                  type="button"
                  onClick={() => onNavigate('/privacy')}
                  className="text-xs sm:text-sm font-bold text-lk-sky-deep hover:underline cursor-pointer"
                >
                  Read Privacy Policy →
                </button>
              </div>
            </footer>
          </div>
        </article>
      </div>
    </div>
  );
}
