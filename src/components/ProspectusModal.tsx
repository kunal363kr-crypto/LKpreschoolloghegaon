import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Printer, X, MapPin, Phone, Mail, ShieldCheck, CheckCircle2, Clock, ExternalLink } from 'lucide-react';
import type { PublicSiteData } from '../types/school';
import { DEFAULT_PROSPECTUS_SETTINGS, SCHOOL_IMAGES, VERIFIED_LISTINGS } from '../data/defaults';
import { resolveLeadership } from '../utils/trustees';
import { sanitizeExternalUrl } from '../utils/validation';
import { trackSiteEvent } from '../services/schoolService';
import { SafeImage } from './SafeImage';

interface ProspectusModalProps {
  open: boolean;
  onClose: () => void;
  data: PublicSiteData;
}

export function ProspectusModal({ open, onClose, data }: ProspectusModalProps) {
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const { profile, settings, classes, facilities, teachers, admissionSettings } = data;
  const p = { ...DEFAULT_PROSPECTUS_SETTINGS, ...(data.prospectusSettings ?? {}) };
  const safeExternalPdf = sanitizeExternalUrl(p.externalPdfUrl);

  const mapsUrl = profile.mapsUrl || VERIFIED_LISTINGS.googleMapsUrl;
  const principalVisible = settings?.showPrincipal !== false;
  const { displayPrincipal, primaryTrustee, extraTrustees } = resolveLeadership(
    teachers,
    profile,
    principalVisible,
  );
  const principalName = displayPrincipal ? displayPrincipal.name : null;
  const mainTrusteeName = primaryTrustee.name;
  const realOtherTrustees = extraTrustees
    .filter((t) => !t.isDefault && t.name.trim() && t.name.trim().toLowerCase() !== 'demo')
    .map((t) => t.name.trim());

  useEffect(() => {
    if (!open) return;
    let active = true;
    QRCode.toDataURL(mapsUrl, {
      width: 180,
      margin: 1,
      color: { dark: '#16304F', light: '#FFFFFF' },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        // Ignore QR generation error
      });
    return () => {
      active = false;
    };
  }, [open, mapsUrl]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handlePrint = () => {
    trackSiteEvent('prospectusPrints');
    document.body.classList.add('lk-printing-prospectus');
    window.setTimeout(() => {
      window.print();
      window.setTimeout(() => {
        document.body.classList.remove('lk-printing-prospectus');
      }, 300);
    }, 60);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="School Prospectus & Admission Guide"
      className="fixed inset-0 z-[90] bg-slate-950/65 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto lk-prospectus-overlay"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl bg-white rounded-3xl shadow-2xl border-2 border-lk-yellow/80 overflow-hidden my-auto max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Action Toolbar (Hidden in print) */}
        <div className="px-5 py-4 bg-navy-school text-white flex items-center justify-between gap-3 shrink-0 lk-no-print">
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-widest text-lk-yellow">
              Admission Brochure · {admissionSettings.academicYear}
            </p>
            <h2 className="font-display text-base sm:text-lg font-extrabold truncate">
              {profile.schoolName} — Prospectus
            </h2>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {safeExternalPdf && (
              <a
                href={safeExternalPdf}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/15 border border-white/25 text-white text-xs font-bold hover:bg-white/25 whitespace-nowrap"
              >
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                Official PDF
              </a>
            )}
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold school-btn-gold cursor-pointer whitespace-nowrap"
            >
              <Printer className="w-4 h-4" aria-hidden="true" />
              Save PDF / Print
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close prospectus"
              className="w-9 h-9 rounded-xl bg-white/15 hover:bg-white/25 text-white inline-flex items-center justify-center cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Brochure Content */}
        <div
          id="lk-prospectus-sheet"
          className="overflow-y-auto p-6 sm:p-9 space-y-7 bg-white text-[#16304F]"
        >
          {/* Brochure Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5 pb-6 border-b-4 border-[#FFB703]">
            <div className="flex items-center gap-4">
              <SafeImage
                src={profile.logoUrl || SCHOOL_IMAGES.logo}
                alt={`${profile.schoolName} logo`}
                eager
                className="w-20 h-20 rounded-full object-cover border-4 border-[#FFB703] shrink-0"
              />
              <div>
                <p className="text-xs font-extrabold uppercase tracking-wider text-[#F4722B]">
                  {p.heading} · {admissionSettings.academicYear}
                </p>
                <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#16304F] leading-tight">
                  {profile.schoolName}
                </h1>
                <p className="font-baloo text-sm font-bold text-[#075985] mt-0.5">
                  {p.tagline} · {profile.experienceYears} Experience
                </p>
              </div>
            </div>
            {p.showLeadership && (
              <div className="text-xs text-[#16304F]/85 space-y-1 sm:text-right shrink-0">
                {principalName && (
                  <p>
                    <span className="font-bold text-[#16304F]">Principal:</span> {principalName}
                  </p>
                )}
                <p>
                  <span className="font-bold text-[#16304F]">Main Trustee:</span> {mainTrusteeName}
                </p>
                {realOtherTrustees.length > 0 && (
                  <p>
                    <span className="font-bold text-[#16304F]">
                      {realOtherTrustees.length === 1 ? 'Trustee:' : 'Trustees:'}
                    </span>{' '}
                    {realOtherTrustees.join(', ')}
                  </p>
                )}
                <p className="inline-flex sm:justify-end items-center gap-1 font-semibold text-[#14532D]">
                  <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                  CCTV-Monitored Campus
                </p>
              </div>
            )}
          </div>

          {/* About Summary */}
          <p className="text-sm text-[#16304F]/85 leading-relaxed">
            {profile.aboutSummary}
          </p>

          {/* Programs Table */}
          <div>
            <h3 className="font-display text-base font-extrabold text-[#16304F] uppercase tracking-wider mb-3">
              Preschool Programs Offered
            </h3>
            <div className="overflow-x-auto rounded-2xl border border-[#E5D9BE]">
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="bg-[#16304F] text-white text-xs uppercase tracking-wider">
                    <th className="py-2.5 px-4 font-bold">Program</th>
                    <th className="py-2.5 px-4 font-bold">Age Group</th>
                    <th className="py-2.5 px-4 font-bold">Timings</th>
                    <th className="py-2.5 px-4 font-bold">Focus</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5D9BE]">
                  {classes.map((cls) => (
                    <tr key={cls.id} className="bg-white">
                      <td className="py-2.5 px-4 font-bold text-[#16304F] whitespace-nowrap">{cls.name}</td>
                      <td className="py-2.5 px-4 text-[#16304F]/85 tabular-nums whitespace-nowrap">{cls.ageGroup}</td>
                      <td className="py-2.5 px-4 text-[#16304F]/85 tabular-nums whitespace-nowrap">{cls.timings}</td>
                      <td className="py-2.5 px-4 text-xs text-[#16304F]/80">{cls.description}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {p.note && (
              <p className="text-[11px] text-[#16304F]/65 mt-2">
                {p.note}
              </p>
            )}
          </div>

          {/* 2-Column Facilities + Admission Checklist */}
          {(p.showFacilities || p.showDocuments || p.showSteps) && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {p.showFacilities && (
                <div className="rounded-2xl bg-[#E6F6EC] border border-[#34A853]/50 p-5">
                  <h3 className="font-display text-sm font-extrabold text-[#14532D] uppercase tracking-wider mb-3">
                    Campus Facilities
                  </h3>
                  <ul className="space-y-2 text-xs text-[#16304F]/90">
                    {facilities.map((f) => (
                      <li key={f.id} className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-[#14532D] shrink-0 mt-0.5" aria-hidden="true" />
                        <span>
                          <strong className="text-[#16304F]">{f.title}:</strong> {f.description}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {(p.showDocuments || p.showSteps) && (
                <div className="rounded-2xl bg-[#FFF6DA] border border-[#FFB703]/70 p-5">
                  <h3 className="font-display text-sm font-extrabold text-[#9A5200] uppercase tracking-wider mb-3">
                    Required Documents &amp; Steps
                  </h3>
                  {p.showDocuments && (
                    <ul className="space-y-1.5 text-xs text-[#16304F]/90 list-disc list-inside mb-3">
                      {admissionSettings.requiredDocuments.map((docItem, idx) => (
                        <li key={idx}>{docItem}</li>
                      ))}
                    </ul>
                  )}
                  {p.showSteps && (
                    <ol className={`space-y-1 text-xs text-[#16304F]/80 list-decimal list-inside ${p.showDocuments ? 'pt-2 border-t border-[#FFB703]/40' : ''}`}>
                      {admissionSettings.procedureSteps.map((step, idx) => (
                        <li key={idx}>{step}</li>
                      ))}
                    </ol>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Contact Footer + Scannable Google Maps QR Code */}
          <div className="rounded-2xl bg-[#FFFBF2] border-2 border-[#E5D9BE] p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
            <div className="space-y-2 text-xs sm:text-sm text-[#16304F]/90 min-w-0">
              <p className="font-display text-base font-extrabold text-[#16304F]">
                Visit Our Lohegaon Campus
              </p>
              <p className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-[#9D174D] shrink-0 mt-0.5" aria-hidden="true" />
                <span>{profile.address}</span>
              </p>
              <p className="flex items-center gap-2 tabular-nums">
                <Phone className="w-4 h-4 text-[#14532D] shrink-0" aria-hidden="true" />
                <span className="font-bold text-[#16304F]">{profile.admissionNumber}</span>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#075985] shrink-0" aria-hidden="true" />
                <span>{profile.email}</span>
              </p>
              <p className="flex items-center gap-2 tabular-nums">
                <Clock className="w-4 h-4 text-[#9A5200] shrink-0" aria-hidden="true" />
                <span>{profile.timings} {!profile.timingsConfirmed && '(confirm with centre)'}</span>
              </p>
            </div>

            {p.showQrCode && (
              <div className="flex flex-col items-center text-center shrink-0 bg-white rounded-xl border border-[#E5D9BE] p-3">
                {qrDataUrl ? (
                  <img
                    src={qrDataUrl}
                    alt="Scan to open London Kids Preschool, Lohegaon on Google Maps"
                    className="w-24 h-24"
                  />
                ) : (
                  <div className="w-24 h-24 bg-[#FFFBF2] rounded-lg" />
                )}
                <p className="text-[10px] font-bold text-[#16304F] mt-1.5 leading-tight max-w-[96px]">
                  {p.qrLabel || 'Scan for Google Maps'}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
