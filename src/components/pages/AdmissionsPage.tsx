import React, { useEffect, useState } from 'react';
import { ArrowRight, CalendarCheck, CalendarDays, CheckCircle2, Download, FileText, MessageCircle, Phone } from 'lucide-react';
import type { PageRoute, PublicSiteData } from '../../types/school';
import { submitAdmissionEnquiry, trackSiteEvent } from '../../services/schoolService';
import { recommendPreschoolClass } from '../../utils/ageEligibility';
import { buildWhatsAppLink, sanitizeExternalUrl, validateAdmissionForm } from '../../utils/validation';
import { ScholarshipSection } from '../SchoolHighlights';

interface AdmissionsPageProps {
  data: PublicSiteData;
  initialClass?: string;
  onNavigate?: (route: PageRoute) => void;
  onOpenProspectus?: () => void;
  onOpenBookVisit?: () => void;
}

export function AdmissionsPage({ data, initialClass, onNavigate, onOpenProspectus, onOpenBookVisit }: AdmissionsPageProps) {
  const { profile, admissionSettings, admissionDocuments, classes } = data;
  const openClasses = classes.filter((c) => c.admissionsOpen);

  const [form, setForm] = useState({
    parentName: '',
    childName: '',
    childDob: '',
    classApplying: initialClass || openClasses[0]?.name || 'Playgroup',
    phone: '',
    whatsapp: '',
    email: '',
    residentialArea: '',
    message: '',
  });
  const [sameAsPhone, setSameAsPhone] = useState(false);
  const [checkerDob, setCheckerDob] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [success, setSuccess] = useState<{ enquiryId: string; duplicate: boolean } | null>(null);

  const todayIso = new Date().toISOString().slice(0, 10);
  const ageResult = checkerDob ? recommendPreschoolClass(checkerDob, classes) : null;

  const applyCheckerToForm = () => {
    if (!ageResult || !ageResult.recommendedClass || ageResult.status === 'invalid') return;
    setForm((prev) => ({
      ...prev,
      childDob: checkerDob,
      classApplying: ageResult.recommendedClass,
    }));
    setErrors((prev) => {
      const copy = { ...prev };
      delete copy.childDob;
      delete copy.classApplying;
      return copy;
    });
    const el = document.getElementById('enq-parentName');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      el.focus({ preventScroll: true });
    }
  };

  useEffect(() => {
    if (initialClass) {
      setForm((prev) => ({ ...prev, classApplying: initialClass }));
    }
  }, [initialClass]);

  const updateField = (key: keyof typeof form, value: string) => {
    setForm((prev) => {
      const next = { ...prev, [key]: value };
      if (key === 'phone' && sameAsPhone) {
        next.whatsapp = value;
      }
      return next;
    });
    if (errors[key]) {
      setErrors((prev) => {
        const copy = { ...prev };
        delete copy[key];
        return copy;
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');

    const validation = validateAdmissionForm(form);
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    setSubmitting(true);
    try {
      const result = await submitAdmissionEnquiry(form);
      if (!result.duplicate) {
        trackSiteEvent('enquirySubmits');
      }
      setSuccess(result);
    } catch (err) {
      console.error(err);
      setSubmitError('We could not submit your enquiry right now. Please try again or call +91 9011011320.');
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappUrl = buildWhatsAppLink(
    profile.whatsappNumber || profile.admissionNumber,
    success
      ? `Hello ${profile.schoolName}, I just submitted admission enquiry ${success.enquiryId} for ${form.childName} (${form.classApplying}).`
      : `Hello ${profile.schoolName}, I would like to enquire about admissions.`,
  );

  const brochureHref = sanitizeExternalUrl(admissionSettings.brochureUrl);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 space-y-14">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold text-lk-sky-deep mb-2">
            Admissions · {admissionSettings.academicYear}
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-school-navy leading-tight">
            {admissionSettings.isOpen ? 'Preschool Admission in Lohegaon' : 'Admission enquiries'}
          </h1>
          <p className="mt-4 text-base text-school-navy/80 leading-relaxed">
            {admissionSettings.statusNote}
          </p>
          <p className="mt-2 text-sm text-school-navy/75 leading-relaxed">
            Enquire online for Playgroup, Nursery school, Junior KG, and Senior KG at our campus in Moje Chal, Lohegaon, Pune ({profile.address}).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <a
            href={`tel:${profile.admissionNumber.replace(/\s+/g, '')}`}
            className="inline-flex items-center gap-2 px-4 py-3 rounded-xl border-2 border-lk-sky bg-white text-sm font-bold text-school-navy hover:bg-lk-sky-soft/60 tabular-nums whitespace-nowrap"
          >
            <Phone className="w-4 h-4 text-lk-sky-deep" aria-hidden="true" />
            {profile.admissionNumber}
          </a>
          {onOpenBookVisit && (
            <button
              type="button"
              onClick={onOpenBookVisit}
              className="inline-flex items-center gap-2 px-4 py-3 rounded-xl border-2 border-lk-mint bg-lk-mint-soft text-sm font-bold text-lk-mint-deep hover:brightness-95 cursor-pointer whitespace-nowrap"
            >
              <CalendarDays className="w-4 h-4" aria-hidden="true" />
              Book Campus Visit
            </button>
          )}
          {onOpenProspectus ? (
            <button
              type="button"
              onClick={onOpenProspectus}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-extrabold school-btn-gold cursor-pointer whitespace-nowrap"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              Download Prospectus
            </button>
          ) : (
            brochureHref && (
              <a
                href={brochureHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-lk-yellow border border-[#F5BD33] text-sm font-bold text-school-navy hover:bg-[#F7C23B] whitespace-nowrap"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                {admissionSettings.brochureLabel || 'Admission Brochure'}
              </a>
            )
          )}
        </div>
      </div>

      <ScholarshipSection
        phone={profile.admissionNumber}
        whatsappNumber={profile.whatsappNumber}
        schoolName={profile.schoolName}
        onApply={() => {
          const el = document.getElementById('enq-parentName');
          if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'center' });
            el.focus({ preventScroll: true });
          }
        }}
        compact
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left: Admission Details & Interactive Age Eligibility Checker */}
        <div className="lg:col-span-5 space-y-6">
          <section className="bg-lk-lavender-soft border-2 border-lk-lavender/80 rounded-3xl p-6 space-y-4">
            <div className="flex items-start gap-3">
              <span className="w-10 h-10 rounded-2xl bg-white text-lk-lavender-deep inline-flex items-center justify-center shrink-0 shadow-xs">
                <CalendarCheck className="w-5 h-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="font-display text-lg font-bold text-school-navy">Find Your Child’s Class</h2>
                <p className="text-xs text-school-navy/75 mt-0.5 leading-relaxed">
                  Enter date of birth to check the suggested preschool stage before applying.
                </p>
              </div>
            </div>

            <div>
              <label htmlFor="age-checker-dob" className="block text-xs font-semibold text-school-navy mb-1.5">
                Child’s Date of Birth
              </label>
              <input
                id="age-checker-dob"
                type="date"
                max={todayIso}
                value={checkerDob}
                onChange={(e) => setCheckerDob(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-lk-lavender/70 bg-white text-sm text-school-navy tabular-nums focus:outline-none focus:ring-2 focus:ring-lk-lavender-deep"
              />
            </div>

            {ageResult && (
              <div className="rounded-2xl bg-white border border-lk-lavender/60 p-4 space-y-2.5">
                {ageResult.status === 'invalid' ? (
                  <p className="text-xs font-medium text-red-700">{ageResult.note}</p>
                ) : (
                  <>
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="text-xs font-medium text-school-navy/70">Current Age</span>
                      <span className="text-sm font-bold text-school-navy tabular-nums">
                        {ageResult.age?.label}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-baseline justify-between gap-2 pt-2 border-t border-lk-lavender/30">
                      <span className="text-xs font-medium text-school-navy/70">Suggested Class</span>
                      <span className="font-display text-base font-bold text-lk-lavender-deep">
                        {ageResult.recommendedClass}
                      </span>
                    </div>
                    <p className="text-xs text-school-navy/75 leading-relaxed">{ageResult.note}</p>
                    <button
                      type="button"
                      onClick={applyCheckerToForm}
                      className="w-full mt-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-lk-yellow text-school-navy text-xs font-bold hover:bg-[#F7C23B] transition-colors cursor-pointer"
                    >
                      Use in Enquiry Form
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </>
                )}
              </div>
            )}
          </section>

          <section className="bg-lk-sky-soft border-2 border-lk-sky/80 rounded-3xl p-6">
            <h2 className="font-display text-lg font-bold text-school-navy mb-3">Age Eligibility & Open Classes</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="border-b border-lk-sky/60 text-xs text-school-navy/70">
                    <th className="py-2 pr-3 font-semibold">Class</th>
                    <th className="py-2 pr-3 font-semibold">Age Group</th>
                    <th className="py-2 font-semibold text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-lk-sky/40">
                  {classes.map((cls) => (
                    <tr key={cls.id}>
                      <td className="py-2.5 pr-3 font-semibold text-school-navy">{cls.name}</td>
                      <td className="py-2.5 pr-3 text-school-navy/80 tabular-nums">{cls.ageGroup}</td>
                      <td className="py-2.5 text-right text-xs font-semibold text-school-navy/80 whitespace-nowrap">
                        {cls.admissionsOpen ? 'Open' : 'Closed'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-xs text-school-navy/70 mt-3">
              Age eligibility is subject to confirmation by the school during admission counselling.
            </p>
          </section>

          <section className="bg-lk-mint-soft border-2 border-lk-mint/90 rounded-3xl p-6">
            <h2 className="font-display text-lg font-bold text-school-navy mb-3">Admission Procedure</h2>
            <ol className="space-y-3 text-sm text-school-navy/85 list-decimal list-inside leading-relaxed">
              {admissionSettings.procedureSteps.map((step, i) => (
                <li key={i}>{step}</li>
              ))}
            </ol>
          </section>

          <section className="bg-white border-2 border-lk-pink/70 rounded-3xl p-6">
            <h2 className="font-display text-lg font-bold text-school-navy mb-3">Required Documents</h2>
            <ul className="space-y-2.5 text-sm text-school-navy/85">
              {admissionSettings.requiredDocuments.map((docItem, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <FileText className="w-4 h-4 text-lk-pink-deep shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{docItem}</span>
                </li>
              ))}
            </ul>
          </section>

          {admissionDocuments.length > 0 && (
            <section className="bg-lk-yellow-soft border-2 border-lk-yellow rounded-3xl p-6">
              <h2 className="font-display text-lg font-bold text-school-navy mb-3">Downloads</h2>
              <ul className="space-y-3">
                {admissionDocuments.map((docItem) => (
                  <li key={docItem.id} className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-school-navy">{docItem.title}</p>
                      {docItem.description && <p className="text-xs text-school-navy/70">{docItem.description}</p>}
                    </div>
                    {sanitizeExternalUrl(docItem.fileUrl) && (
                      <a
                        href={sanitizeExternalUrl(docItem.fileUrl)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-bold text-school-navy hover:underline whitespace-nowrap"
                      >
                        <Download className="w-3.5 h-3.5" aria-hidden="true" />
                        PDF
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        {/* Right: Online Admission Enquiry Form */}
        <div className="lg:col-span-7 bg-white border-2 border-lk-yellow/80 rounded-3xl p-6 sm:p-8 lg:p-10 shadow-xs">
          {success ? (
            <div className="py-8 text-center space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8" aria-hidden="true" />
              </div>
              <h2 className="font-display text-2xl font-bold text-school-navy">
                {success.duplicate ? 'Enquiry already received' : 'Admission enquiry submitted'}
              </h2>
              <p className="text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
                {success.duplicate
                  ? 'We already recorded a recent enquiry for this child and phone number. Our admissions team will reach out shortly.'
                  : 'Thank you for reaching out to London Kids Preschool, Lohegaon. Our admissions team will contact you soon.'}
              </p>
              <div className="inline-block bg-[#F6F9FC] border border-slate-200 rounded-xl px-5 py-3">
                <p className="text-xs text-slate-500">Reference Enquiry ID</p>
                <p className="font-mono text-lg font-semibold text-school-navy tabular-nums mt-0.5">
                  {success.enquiryId}
                </p>
              </div>
              <div className="pt-4 flex flex-wrap items-center justify-center gap-3">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#15803D] text-white text-sm font-semibold hover:bg-[#166534] whitespace-nowrap"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  Continue on WhatsApp
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setSuccess(null);
                    setForm({
                      parentName: '',
                      childName: '',
                      childDob: '',
                      classApplying: openClasses[0]?.name || 'Playgroup',
                      phone: '',
                      whatsapp: '',
                      email: '',
                      residentialArea: '',
                      message: '',
                    });
                    setSameAsPhone(false);
                  }}
                  className="px-5 py-3 rounded-xl border border-slate-300 text-sm font-semibold text-school-navy hover:bg-slate-50 cursor-pointer whitespace-nowrap"
                >
                  Submit Another Enquiry
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              <div>
                <h2 className="font-display text-2xl font-bold text-school-navy">Online Admission Enquiry Form</h2>
                <p className="text-sm text-slate-600 mt-1">All fields marked with * are required.</p>
              </div>

              {submitError && (
                <div role="alert" className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
                  {submitError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="enq-parentName" className="block text-sm font-medium text-school-navy mb-1.5">
                    Parent / Guardian Name *
                  </label>
                  <input
                    id="enq-parentName"
                    type="text"
                    required
                    value={form.parentName}
                    onChange={(e) => updateField('parentName', e.target.value)}
                    placeholder="Full name"
                    className={`w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-school-sky-accent ${
                      errors.parentName ? 'border-red-400 bg-red-50/40' : 'border-slate-300'
                    }`}
                  />
                  {errors.parentName && <p className="text-xs text-red-600 mt-1">{errors.parentName}</p>}
                </div>

                <div>
                  <label htmlFor="enq-childName" className="block text-sm font-medium text-school-navy mb-1.5">
                    Child’s Name *
                  </label>
                  <input
                    id="enq-childName"
                    type="text"
                    required
                    value={form.childName}
                    onChange={(e) => updateField('childName', e.target.value)}
                    placeholder="Child’s full name"
                    className={`w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-school-sky-accent ${
                      errors.childName ? 'border-red-400 bg-red-50/40' : 'border-slate-300'
                    }`}
                  />
                  {errors.childName && <p className="text-xs text-red-600 mt-1">{errors.childName}</p>}
                </div>

                <div>
                  <label htmlFor="enq-childDob" className="block text-sm font-medium text-school-navy mb-1.5">
                    Child’s Date of Birth *
                  </label>
                  <input
                    id="enq-childDob"
                    type="date"
                    required
                    value={form.childDob}
                    onChange={(e) => updateField('childDob', e.target.value)}
                    className={`w-full px-3.5 py-2.5 rounded-xl border text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-school-sky-accent ${
                      errors.childDob ? 'border-red-400 bg-red-50/40' : 'border-slate-300'
                    }`}
                  />
                  {errors.childDob && <p className="text-xs text-red-600 mt-1">{errors.childDob}</p>}
                </div>

                <div>
                  <label htmlFor="enq-classApplying" className="block text-sm font-medium text-school-navy mb-1.5">
                    Class Applying For *
                  </label>
                  <select
                    id="enq-classApplying"
                    required
                    value={form.classApplying}
                    onChange={(e) => updateField('classApplying', e.target.value)}
                    className={`w-full px-3.5 py-2.5 rounded-xl border text-sm bg-white focus:outline-none focus:ring-2 focus:ring-school-sky-accent ${
                      errors.classApplying ? 'border-red-400 bg-red-50/40' : 'border-slate-300'
                    }`}
                  >
                    {classes.map((cls) => (
                      <option key={cls.id} value={cls.name}>
                        {cls.name} ({cls.ageGroup})
                      </option>
                    ))}
                  </select>
                  {errors.classApplying && <p className="text-xs text-red-600 mt-1">{errors.classApplying}</p>}
                </div>

                <div>
                  <label htmlFor="enq-phone" className="block text-sm font-medium text-school-navy mb-1.5">
                    Parent Contact Number *
                  </label>
                  <input
                    id="enq-phone"
                    type="tel"
                    required
                    value={form.phone}
                    onChange={(e) => updateField('phone', e.target.value)}
                    placeholder="+91 98XXXXXXXX"
                    className={`w-full px-3.5 py-2.5 rounded-xl border text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-school-sky-accent ${
                      errors.phone ? 'border-red-400 bg-red-50/40' : 'border-slate-300'
                    }`}
                  />
                  {errors.phone && <p className="text-xs text-red-600 mt-1">{errors.phone}</p>}
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label htmlFor="enq-whatsapp" className="block text-sm font-medium text-school-navy">
                      WhatsApp Number *
                    </label>
                    <label className="inline-flex items-center gap-1.5 text-xs text-slate-600 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={sameAsPhone}
                        onChange={(e) => {
                          setSameAsPhone(e.target.checked);
                          if (e.target.checked) updateField('whatsapp', form.phone);
                        }}
                        className="rounded border-slate-300"
                      />
                      Same as contact
                    </label>
                  </div>
                  <input
                    id="enq-whatsapp"
                    type="tel"
                    required
                    value={form.whatsapp}
                    onChange={(e) => updateField('whatsapp', e.target.value)}
                    placeholder="+91 98XXXXXXXX"
                    className={`w-full px-3.5 py-2.5 rounded-xl border text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-school-sky-accent ${
                      errors.whatsapp ? 'border-red-400 bg-red-50/40' : 'border-slate-300'
                    }`}
                  />
                  {errors.whatsapp && <p className="text-xs text-red-600 mt-1">{errors.whatsapp}</p>}
                </div>

                <div>
                  <label htmlFor="enq-email" className="block text-sm font-medium text-school-navy mb-1.5">
                    Email Address *
                  </label>
                  <input
                    id="enq-email"
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => updateField('email', e.target.value)}
                    placeholder="parent@example.com"
                    className={`w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-school-sky-accent ${
                      errors.email ? 'border-red-400 bg-red-50/40' : 'border-slate-300'
                    }`}
                  />
                  {errors.email && <p className="text-xs text-red-600 mt-1">{errors.email}</p>}
                </div>

                <div>
                  <label htmlFor="enq-area" className="block text-sm font-medium text-school-navy mb-1.5">
                    Residential Area *
                  </label>
                  <input
                    id="enq-area"
                    type="text"
                    required
                    value={form.residentialArea}
                    onChange={(e) => updateField('residentialArea', e.target.value)}
                    placeholder="e.g., Lohegaon, Dhanori, Wagholi"
                    className={`w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-school-sky-accent ${
                      errors.residentialArea ? 'border-red-400 bg-red-50/40' : 'border-slate-300'
                    }`}
                  />
                  {errors.residentialArea && <p className="text-xs text-red-600 mt-1">{errors.residentialArea}</p>}
                </div>
              </div>

              <div>
                <label htmlFor="enq-message" className="block text-sm font-medium text-school-navy mb-1.5">
                  Additional Message
                </label>
                <textarea
                  id="enq-message"
                  rows={3}
                  value={form.message}
                  onChange={(e) => updateField('message', e.target.value)}
                  placeholder="Preferred visit time or any questions about admission..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-school-sky-accent"
                />
                {errors.message && <p className="text-xs text-red-600 mt-1">{errors.message}</p>}
              </div>

              <div className="pt-2 flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-3.5 rounded-2xl bg-lk-yellow text-school-navy text-sm font-bold hover:bg-[#F7C23B] disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap shadow-xs"
                >
                  {submitting ? 'Submitting Enquiry...' : 'Submit Admission Enquiry'}
                </button>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-3.5 rounded-2xl border-2 border-lk-mint bg-lk-mint-soft/50 text-sm font-semibold text-school-navy hover:bg-lk-mint-soft whitespace-nowrap"
                >
                  <MessageCircle className="w-4 h-4 text-lk-mint-deep" aria-hidden="true" />
                  Enquire on WhatsApp
                </a>
              </div>
            </form>
          )}
        </div>
      </div>

      {onNavigate && (
        <nav aria-label="Explore more pages" className="pt-4 border-t border-lk-border flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-school-navy/80">
          <span className="font-semibold text-school-navy">Helpful Links:</span>
          <button type="button" onClick={() => onNavigate('/programs')} className="hover:text-lk-sky-deep hover:underline cursor-pointer">
            Classes &amp; Programs
          </button>
          <button type="button" onClick={() => onNavigate('/facilities')} className="hover:text-lk-sky-deep hover:underline cursor-pointer">
            Campus Facilities
          </button>
          <button type="button" onClick={() => onNavigate('/about')} className="hover:text-lk-sky-deep hover:underline cursor-pointer">
            About London Kids Lohegaon
          </button>
          <button type="button" onClick={() => onNavigate('/contact')} className="hover:text-lk-sky-deep hover:underline cursor-pointer">
            Contact &amp; Directions
          </button>
        </nav>
      )}
    </div>
  );
}
