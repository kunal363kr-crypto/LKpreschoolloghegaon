import { ArrowRight, Award, CheckCircle2, FileText, MessageCircle, Phone, ShieldCheck, Users } from 'lucide-react';
import { SCHOLARSHIP_INFO, SCHOOL_IMAGES, TRUST_INFO } from '../data/defaults';
import { trackSiteEvent } from '../services/schoolService';
import { buildWhatsAppLink } from '../utils/validation';
import { SafeImage } from './SafeImage';

interface ScholarshipSectionProps {
  phone: string;
  whatsappNumber: string;
  schoolName: string;
  onApply?: () => void;
  compact?: boolean;
}

export function ScholarshipSection({
  phone,
  whatsappNumber,
  schoolName,
  onApply,
  compact = false,
}: ScholarshipSectionProps) {
  const cleanPhone = phone.replace(/\s+/g, '');
  const whatsappUrl = buildWhatsAppLink(
    whatsappNumber || phone,
    `Hello ${schoolName}, I would like to enquire about the Hitarth Public Charitable Trust Preschool Admission Scholarship.`,
  );

  return (
    <section
      aria-label="Preschool Admission Scholarship"
      className="bg-lk-yellow-soft border-2 border-lk-yellow rounded-3xl p-6 sm:p-8 lg:p-10 shadow-xs"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Scholarship Poster Image */}
        <div className={compact ? 'lg:col-span-4' : 'lg:col-span-5'}>
          <div className="max-w-sm mx-auto rounded-2xl overflow-hidden border-4 border-white shadow-md bg-white">
            <SafeImage
              src={SCHOLARSHIP_INFO.posterUrl}
              alt="Scholarship for Preschool Admission by Hitarth Public Charitable Trust, Pune at London Kids Preschool, Lohegaon"
              className="w-full h-auto object-contain"
            />
          </div>
        </div>

        {/* Scholarship Details */}
        <div className={compact ? 'lg:col-span-8 space-y-5' : 'lg:col-span-7 space-y-5'}>
          <div>
            <p className="text-xs sm:text-sm font-bold uppercase tracking-wider text-lk-pink-deep inline-flex items-center gap-1.5">
              <Award className="w-4 h-4" aria-hidden="true" />
              {SCHOLARSHIP_INFO.trustName} · Reg No. {TRUST_INFO.regNo}
            </p>
            <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold text-school-navy leading-tight mt-1.5">
              {SCHOLARSHIP_INFO.title}
            </h2>
            <p className="font-baloo text-base sm:text-lg font-bold text-lk-sky-deep mt-1">
              {SCHOLARSHIP_INFO.subtitle}
            </p>
          </div>

          {/* Eligibility & Benefit Tiers */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {SCHOLARSHIP_INFO.tiers.map((tier, idx) => (
              <div
                key={tier.eligibility}
                className={`rounded-2xl border-2 p-4 bg-white ${
                  idx === 0 ? 'border-lk-mint' : 'border-lk-sky'
                }`}
              >
                <p className="text-xs font-semibold text-school-navy/75">{tier.eligibility}</p>
                <p
                  className={`font-display text-xl font-extrabold mt-1 ${
                    idx === 0 ? 'text-lk-mint-deep' : 'text-lk-sky-deep'
                  }`}
                >
                  {tier.benefit}
                </p>
              </div>
            ))}
          </div>

          {/* Required Documents */}
          <div className="rounded-2xl bg-white border border-lk-yellow/80 p-4 sm:p-5">
            <h3 className="font-display text-sm font-bold text-school-navy uppercase tracking-wider inline-flex items-center gap-1.5 mb-2.5">
              <FileText className="w-4 h-4 text-lk-saffron" aria-hidden="true" />
              Documents Required
            </h3>
            <ul className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-sm font-medium text-school-navy/90">
              {SCHOLARSHIP_INFO.documentsRequired.map((docName) => (
                <li key={docName} className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-lk-mint-deep shrink-0" aria-hidden="true" />
                  <span>{docName}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            {onApply && (
              <button
                type="button"
                onClick={() => {
                  trackSiteEvent('scholarshipClicks');
                  onApply();
                }}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-school-navy text-white text-sm font-bold hover:bg-school-navy-deep transition-colors cursor-pointer whitespace-nowrap"
              >
                Apply for Scholarship
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
            <a
              href={`tel:${cleanPhone}`}
              onClick={() => {
                trackSiteEvent('scholarshipClicks');
                trackSiteEvent('callClicks');
              }}
              className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-white border-2 border-lk-sky text-school-navy text-sm font-bold hover:bg-lk-sky-soft/60 tabular-nums whitespace-nowrap"
            >
              <Phone className="w-4 h-4 text-lk-sky-deep" aria-hidden="true" />
              {phone}
            </a>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => {
                trackSiteEvent('scholarshipClicks');
                trackSiteEvent('whatsappClicks');
              }}
              className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-[#15803D] text-white text-sm font-bold hover:bg-[#166534] whitespace-nowrap"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              Enquire on WhatsApp
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

export function TrustOverviewSection() {
  return (
    <section
      aria-label="Hitarth Public Charitable Trust"
      className="bg-white border-2 border-lk-yellow/80 rounded-3xl p-6 sm:p-9 lg:p-10 shadow-xs space-y-8"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-6 space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-lk-pink-deep">
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              {TRUST_INFO.marathiName}
            </span>
            <span className="text-xs font-bold text-school-navy bg-lk-yellow-soft border border-lk-yellow px-2.5 py-0.5 rounded-full tabular-nums">
              Reg No. {TRUST_INFO.regNo}
            </span>
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-school-navy leading-tight">
            {TRUST_INFO.name}
          </h2>
          <div className="rounded-2xl bg-lk-yellow-soft/80 border border-lk-yellow/70 p-4 space-y-1.5">
            <p className="text-xs font-bold uppercase tracking-wider text-lk-yellow-deep">
              मिशन कथन · Mission
            </p>
            <p className="font-baloo text-base font-bold text-school-navy">
              “{TRUST_INFO.missionQuote}”
            </p>
            <p className="text-sm text-school-navy/85 leading-relaxed">{TRUST_INFO.missionText}</p>
          </div>
          <div className="rounded-2xl bg-lk-sky-soft/80 border border-lk-sky/70 p-4 space-y-1.5">
            <p className="text-xs font-bold uppercase tracking-wider text-lk-sky-deep">
              विजन कथन · Vision
            </p>
            <p className="text-sm text-school-navy/85 leading-relaxed">{TRUST_INFO.visionText}</p>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="rounded-2xl overflow-hidden border-4 border-lk-cream shadow-md bg-white">
            <SafeImage
              src={TRUST_INFO.bannerUrl}
              alt="Hitarth Public Charitable Trust (Reg No. E0009606 PUN) mission, vision, and board of trustees — Mr. Vikas Mogadpalli, Dr. Kailas Tehare, Mr. Sanjay Gaikwad, and Namrata Lokhande - Mogadpalli"
              className="w-full h-auto object-contain"
            />
          </div>
        </div>
      </div>

      {/* Structured Trustees Table matching official Trust banner */}
      <div className="overflow-x-auto rounded-2xl border border-lk-border">
        <table className="w-full text-left text-sm border-collapse min-w-[540px]">
          <thead>
            <tr className="bg-school-navy text-white text-xs uppercase tracking-wider">
              <th className="py-3 px-4 font-bold w-16">Sr. No.</th>
              <th className="py-3 px-4 font-bold">Trustee Name</th>
              <th className="py-3 px-4 font-bold">Qualification</th>
              <th className="py-3 px-4 font-bold">Designation</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-lk-border bg-white">
            {TRUST_INFO.trustees.map((member) => (
              <tr key={member.srNo} className="hover:bg-lk-cream/60">
                <td className="py-3 px-4 font-bold text-school-navy tabular-nums">{member.srNo}.</td>
                <td className="py-3 px-4 font-display font-bold text-school-navy">{member.name}</td>
                <td className="py-3 px-4 text-school-navy/80">{member.qualification}</td>
                <td className="py-3 px-4 font-semibold text-lk-sky-deep">{member.designation}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export function StaffTeamSection() {
  return (
    <section
      aria-label="Our Teaching Team"
      className="bg-lk-pink-soft/75 border-2 border-lk-pink/70 rounded-3xl p-6 sm:p-8 lg:p-10 space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-lk-pink-deep inline-flex items-center gap-1.5 mb-1">
            <Users className="w-4 h-4" aria-hidden="true" />
            Our Dedicated Educators
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-school-navy">
            Meet Our Teaching Team at London Kids Lohegaon
          </h2>
        </div>
        <p className="text-xs sm:text-sm text-school-navy/75 max-w-md">
          Captured during our Happy Raksha Bandhan celebration — caring educators guiding young learners every day.
        </p>
      </div>
      <div className="rounded-2xl overflow-hidden border-4 border-white shadow-sm bg-white">
        <SafeImage
          src={SCHOOL_IMAGES.staffTeam}
          alt="Principal Barkha Shrivastav and teaching staff team during Happy Raksha Bandhan celebration at London Kids Preschool, Lohegaon, Pune"
          className="w-full h-auto max-h-[540px] object-cover object-top"
        />
      </div>
    </section>
  );
}
