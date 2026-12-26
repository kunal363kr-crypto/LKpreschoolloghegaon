import React, { useState } from 'react';
import { MapPin, Phone, Mail, MessageCircle, ExternalLink, CheckCircle2, Clock } from 'lucide-react';
import type { PageRoute, PublicSiteData } from '../../types/school';
import { submitContactMessage } from '../../services/schoolService';
import { VERIFIED_LISTINGS } from '../../data/defaults';
import { buildWhatsAppLink, sanitizeExternalUrl, validateContactForm } from '../../utils/validation';

interface ContactPageProps {
  data: PublicSiteData;
  onNavigate?: (route: PageRoute) => void;
}

export function ContactPage({ data, onNavigate }: ContactPageProps) {
  const { profile, socialLinks } = data;
  const [form, setForm] = useState({ name: '', phone: '', email: '', subject: '', message: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const whatsappUrl = buildWhatsAppLink(
    profile.whatsappNumber || profile.contactNumber,
    `Hello ${profile.schoolName}, I have an enquiry.`,
  );
  const safeMapsUrl = sanitizeExternalUrl(profile.mapsUrl);
  const safeEmbedUrl = sanitizeExternalUrl(profile.mapsEmbedUrl);

  const baseSocials = socialLinks.filter(
    (s) => s.isVisible && s.platform !== 'WhatsApp' && sanitizeExternalUrl(s.url),
  );
  const hasFacebook = baseSocials.some((s) => s.platform === 'Facebook');
  const visibleSocials = hasFacebook
    ? baseSocials
    : [
        ...baseSocials,
        {
          id: 'verified-facebook',
          platform: 'Facebook' as const,
          label: 'Facebook Page',
          url: VERIFIED_LISTINGS.facebookUrl,
          isVisible: true,
          sortOrder: 99,
        },
      ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    const result = validateContactForm(form);
    if (!result.valid) {
      setErrors(result.errors);
      return;
    }
    setSubmitting(true);
    try {
      await submitContactMessage(form);
      setSent(true);
    } catch (err) {
      console.error(err);
      setSubmitError('Unable to send message right now. Please call or message us on WhatsApp.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 space-y-14">
      <div className="max-w-2xl">
        <p className="text-sm font-semibold text-lk-mint-deep mb-2">Contact Us</p>
        <h1 className="font-display text-4xl sm:text-5xl font-bold text-school-navy leading-tight">
          Visit or reach our Lohegaon centre
        </h1>
        <p className="mt-4 text-base text-school-navy/80 leading-relaxed">
          Reach out to our playschool and nursery school in Lohegaon, Pune for admissions, campus visits, class programs, or school timings.
          {onNavigate && (
            <>
              {' '}You can also check our{' '}
              <button type="button" onClick={() => onNavigate('/programs')} className="font-semibold text-lk-sky-deep hover:underline cursor-pointer">
                programs
              </button>
              {' '}or{' '}
              <button type="button" onClick={() => onNavigate('/admissions')} className="font-semibold text-lk-sky-deep hover:underline cursor-pointer">
                admission details
              </button>
              .
            </>
          )}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* School Info + Map */}
        <div className="lg:col-span-6 space-y-6">
          <div className="bg-white border-2 border-lk-sky/70 rounded-3xl p-6 sm:p-8 space-y-5 shadow-xs">
            <div className="flex items-start gap-3.5">
              <MapPin className="w-5 h-5 text-school-sky-accent shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="text-xs font-medium text-slate-500">Address</p>
                <p className="text-sm sm:text-base text-school-navy font-medium leading-relaxed mt-0.5">
                  {profile.address}
                </p>
                {safeMapsUrl && (
                  <a
                    href={safeMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-school-sky-accent hover:underline mt-1.5"
                  >
                    Get Directions on Google Maps
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                )}
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <Phone className="w-5 h-5 text-school-sky-accent shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="text-xs font-medium text-slate-500">Phone & Admission Enquiry</p>
                <a
                  href={`tel:${profile.contactNumber.replace(/\s+/g, '')}`}
                  className="text-base font-semibold text-school-navy hover:text-school-sky-accent tabular-nums"
                >
                  {profile.contactNumber}
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <Mail className="w-5 h-5 text-school-sky-accent shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="text-xs font-medium text-slate-500">Official Email</p>
                <a
                  href={`mailto:${profile.email}`}
                  className="text-sm sm:text-base font-medium text-school-navy hover:text-school-sky-accent break-all"
                >
                  {profile.email}
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <Clock className="w-5 h-5 text-school-sky-accent shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="text-xs font-medium text-slate-500">School Timings</p>
                <p className="text-sm sm:text-base font-medium text-school-navy tabular-nums">
                  {profile.timings} {!profile.timingsConfirmed && <span className="text-xs font-normal text-slate-500">(confirm with centre)</span>}
                </p>
              </div>
            </div>

            <div className="pt-2 flex flex-wrap gap-3">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#15803D] text-white text-sm font-semibold hover:bg-[#166534] whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                Message on WhatsApp
              </a>
              {visibleSocials.map((social) => (
                <a
                  key={social.id}
                  href={sanitizeExternalUrl(social.url)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-medium text-school-navy hover:bg-slate-50 whitespace-nowrap"
                >
                  {social.label || social.platform}
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>

          {safeEmbedUrl && (
            <div className="rounded-3xl overflow-hidden border-4 border-white shadow-sm bg-lk-sky-soft h-72 sm:h-80">
              <iframe
                title="London Kids Preschool, Lohegaon Location Map"
                src={safeEmbedUrl}
                className="w-full h-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          )}
        </div>

        {/* Contact Form */}
        <div className="lg:col-span-6 bg-white border-2 border-lk-yellow/80 rounded-3xl p-6 sm:p-8 lg:p-10 shadow-xs">
          {sent ? (
            <div className="py-10 text-center space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-7 h-7" aria-hidden="true" />
              </div>
              <h2 className="font-display text-2xl font-bold text-school-navy">Message sent</h2>
              <p className="text-sm text-slate-600 max-w-sm mx-auto">
                Thank you for contacting {profile.schoolName}. We will respond to your enquiry soon.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSent(false);
                  setForm({ name: '', phone: '', email: '', subject: '', message: '' });
                }}
                className="mt-2 px-5 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold text-school-navy hover:bg-slate-50 cursor-pointer"
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div>
                <h2 className="font-display text-2xl font-bold text-school-navy">Send us a message</h2>
                <p className="text-sm text-slate-600 mt-1">Questions about admissions, visits, or school programs?</p>
              </div>
              {submitError && (
                <div role="alert" className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
                  {submitError}
                </div>
              )}

              <div>
                <label htmlFor="cnt-name" className="block text-sm font-medium text-school-navy mb-1">Your Name *</label>
                <input
                  id="cnt-name"
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-school-sky-accent"
                />
                {errors.name && <p className="text-xs text-red-600 mt-1">{errors.name}</p>}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="cnt-phone" className="block text-sm font-medium text-school-navy mb-1">Phone Number *</label>
                  <input
                    id="cnt-phone"
                    type="tel"
                    required
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-school-sky-accent"
                  />
                  {errors.phone && <p className="text-xs text-red-600 mt-1">{errors.phone}</p>}
                </div>
                <div>
                  <label htmlFor="cnt-email" className="block text-sm font-medium text-school-navy mb-1">Email *</label>
                  <input
                    id="cnt-email"
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-school-sky-accent"
                  />
                  {errors.email && <p className="text-xs text-red-600 mt-1">{errors.email}</p>}
                </div>
              </div>

              <div>
                <label htmlFor="cnt-subject" className="block text-sm font-medium text-school-navy mb-1">Subject *</label>
                <input
                  id="cnt-subject"
                  type="text"
                  required
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  placeholder="e.g., Campus Visit Request"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-school-sky-accent"
                />
                {errors.subject && <p className="text-xs text-red-600 mt-1">{errors.subject}</p>}
              </div>

              <div>
                <label htmlFor="cnt-message" className="block text-sm font-medium text-school-navy mb-1">Message *</label>
                <textarea
                  id="cnt-message"
                  rows={4}
                  required
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-school-sky-accent"
                />
                {errors.message && <p className="text-xs text-red-600 mt-1">{errors.message}</p>}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full sm:w-auto px-6 py-3 rounded-2xl bg-lk-yellow text-school-navy text-sm font-bold hover:bg-[#F7C23B] disabled:opacity-60 cursor-pointer shadow-xs"
              >
                {submitting ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
