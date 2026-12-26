import { ArrowLeft, Printer, ShieldAlert, ShieldCheck } from 'lucide-react';
import type { PageRoute, PublicSiteData } from '../../types/school';

interface PrivacyPolicyPageProps {
  data: PublicSiteData;
  onNavigate: (route: PageRoute) => void;
}

const LAST_UPDATED = '25 December 2026';

export function PrivacyPolicyPage({ data, onNavigate }: PrivacyPolicyPageProps) {
  const { profile } = data;

  const sections = [
    {
      number: '1',
      title: 'Information We Collect',
      body: [
        'When parents or guardians submit the online Admission Enquiry form or Contact form, we collect the information you voluntarily provide: parent/guardian name, child’s name, child’s date of birth, class applying for, phone number, WhatsApp number, email address, residential area, and enquiry message.',
        'We do not require children to submit personal information directly through this website.',
      ],
    },
    {
      number: '2',
      title: 'How We Use Your Information',
      body: [
        'Enquiry and contact details are used solely to respond to admission requests, schedule campus visits, confirm age eligibility and timings, and communicate important school updates requested by parents.',
        'London Kids Preschool, Lohegaon does not sell, rent, or trade parent or child contact information to third parties for marketing purposes.',
      ],
    },
    {
      number: '3',
      title: 'Student Photos, Videos & Parent Consent',
      body: [
        'School celebration photos and campus videos displayed on this website are published for informational and community purposes. Gallery uploads in the admin portal require confirmation of parent/guardian permission before publishing.',
        'If any parent or guardian would like a photograph or video removed from the website, please contact the centre directly and it will be reviewed and removed promptly.',
      ],
    },
    {
      number: '4',
      title: 'Data Storage & Security',
      body: [
        'Enquiries, contact messages, and website content are stored using cloud database services (Firebase / Firestore) with role-based access rules intended to restrict private enquiries to authorized school administrators.',
        'Reasonable security practices are followed; however, no online transmission or storage system can guarantee absolute security.',
      ],
    },
    {
      number: '5',
      title: 'Third-Party Links & Embedded Services',
      body: [
        'This website links to or embeds external platforms including Google Maps, WhatsApp, YouTube, Justdial, the official franchise website (londonkids.co.in), and Facebook. Once you navigate to or interact with those external services, their respective privacy policies apply.',
      ],
    },
    {
      number: '6',
      title: 'Your Privacy Choices & Data Requests',
      body: [
        'Parents and guardians may request access to, correction of, or deletion of their submitted admission enquiry or contact message at any time by contacting Main Trustee Vikas Mogadpalli.',
      ],
    },
    {
      number: '7',
      title: 'Updates to This Policy',
      body: [
        'This Privacy Policy may be updated when school practices or website features change. The latest revision date is displayed at the top of this page.',
      ],
    },
  ];

  return (
    <div className="bg-lk-cream py-10 sm:py-14 lg:py-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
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

        <div className="rounded-2xl bg-lk-sky-soft border-2 border-lk-sky/70 p-4 sm:p-5 flex items-start gap-3">
          <ShieldAlert className="w-5 h-5 text-lk-sky-deep shrink-0 mt-0.5" aria-hidden="true" />
          <div className="text-xs sm:text-sm text-school-navy/90 leading-relaxed">
            <p className="font-bold text-school-navy">School Owner Review Notice</p>
            <p className="mt-0.5">
              Please review and approve this Privacy Policy to ensure it matches your centre’s official admission and student media consent practices before final publication.
            </p>
          </div>
        </div>

        <article className="bg-white border border-lk-border rounded-3xl shadow-sm overflow-hidden">
          <header className="bg-navy-school text-white px-6 sm:px-10 py-8 sm:py-10 border-b-4 border-lk-sky">
            <p className="text-xs font-bold uppercase tracking-wider text-lk-sky inline-flex items-center gap-2">
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              Privacy &amp; Data Protection
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold mt-2">
              Privacy Policy
            </h1>
            <p className="text-sm sm:text-base text-white/85 mt-1.5 font-medium">
              {profile.schoolName}
            </p>
            <div className="mt-5 pt-4 border-t border-white/15 flex flex-wrap gap-x-6 gap-y-1 text-xs text-white/80 tabular-nums">
              <span>
                <strong className="text-white">Last Updated:</strong> {LAST_UPDATED}
              </span>
              <span>
                <strong className="text-white">Contact:</strong> {profile.contactNumber}
              </span>
            </div>
          </header>

          <div className="px-6 sm:px-10 py-8 sm:py-10 space-y-6 divide-y divide-lk-border/70">
            {sections.map((sec, idx) => (
              <section key={sec.number} className={idx === 0 ? '' : 'pt-6'}>
                <h2 className="font-display text-lg sm:text-xl font-bold text-school-navy flex items-baseline gap-2.5">
                  <span className="text-lk-sky-deep tabular-nums">{sec.number}.</span>
                  <span>{sec.title}</span>
                </h2>
                <div className="mt-2.5 space-y-2.5 text-sm sm:text-base text-school-navy/85 leading-relaxed pl-0 sm:pl-6">
                  {sec.body.map((p, i) => (
                    <p key={i}>{p}</p>
                  ))}
                </div>
              </section>
            ))}

            <section className="pt-6">
              <h2 className="font-display text-lg sm:text-xl font-bold text-school-navy">
                Contact for Privacy Questions
              </h2>
              <div className="mt-3 rounded-2xl bg-lk-cream border border-lk-border p-5 text-sm text-school-navy/85 space-y-1">
                <p className="font-bold text-school-navy">{profile.schoolName}</p>
                <p>{profile.address}</p>
                <p className="tabular-nums">Phone: {profile.contactNumber}</p>
                <p>Email: {profile.email}</p>
                <p>Trustee: {profile.centreHead}</p>
              </div>
            </section>

            <footer className="mt-10 pt-6 border-t-2 border-lk-border flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <p className="font-display text-sm font-bold text-school-navy">
                  Designed &amp; Developed by Kunal
                </p>
                <p className="text-xs text-school-navy/70">
                  Website Development &amp; Digital Solutions
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('/terms')}
                className="text-xs sm:text-sm font-bold text-lk-saffron hover:underline cursor-pointer print:hidden"
              >
                Read Developer Terms &amp; Conditions →
              </button>
            </footer>
          </div>
        </article>
      </div>
    </div>
  );
}
