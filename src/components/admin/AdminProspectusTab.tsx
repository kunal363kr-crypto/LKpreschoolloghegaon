import React, { useState } from 'react';
import { Eye, FileText, Save, ExternalLink } from 'lucide-react';
import type { ProspectusSettings } from '../../types/school';
import { saveProspectusSettings } from '../../services/schoolService';
import { AssetInput } from './AssetInput';
import { runAdminWrite } from './adminAction';
import { sanitizeExternalUrl } from '../../utils/validation';

interface AdminProspectusTabProps {
  prospectus: ProspectusSettings;
  onRefresh: () => Promise<void>;
  onPreview: (draft: ProspectusSettings) => void;
  onJumpToSection: (section: 'profile' | 'classes' | 'facilities' | 'admissions') => void;
  notify: (msg: string) => void;
}

export function AdminProspectusTab({
  prospectus,
  onRefresh,
  onPreview,
  onJumpToSection,
  notify,
}: AdminProspectusTabProps) {
  const [form, setForm] = useState<ProspectusSettings>(prospectus);
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await runAdminWrite(
        async () => {
          await saveProspectusSettings(form);
          await onRefresh();
        },
        notify,
        'Prospectus settings saved.',
      );
    } finally {
      setSaving(false);
    }
  };

  const safeExternalPdf = sanitizeExternalUrl(form.externalPdfUrl);

  return (
    <div className="space-y-6">
      <form onSubmit={handleSave} className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-lk-saffron inline-flex items-center gap-1.5">
              <FileText className="w-4 h-4" aria-hidden="true" />
              Digital Brochure &amp; PDF
            </p>
            <h2 className="font-display text-xl font-bold text-school-navy mt-0.5">
              School Prospectus Manager
            </h2>
            <p className="text-xs text-slate-600 mt-1">
              Customize the printable A4 Prospectus brochure, disclaimer note, QR code label, and optional uploaded PDF file.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onPreview(form)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-300 bg-white text-xs font-bold text-school-navy hover:bg-slate-50 cursor-pointer whitespace-nowrap"
            >
              <Eye className="w-4 h-4" aria-hidden="true" />
              Preview Prospectus
            </button>
            <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-school-navy cursor-pointer whitespace-nowrap">
              <input
                type="checkbox"
                checked={form.enabled}
                onChange={(e) => setForm({ ...form, enabled: e.target.checked })}
              />
              Show Prospectus on Website
            </label>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-school-navy mb-1">Prospectus Heading *</label>
            <input
              type="text"
              required
              maxLength={120}
              value={form.heading}
              onChange={(e) => setForm({ ...form, heading: e.target.value })}
              placeholder="Admission Prospectus"
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-school-navy mb-1">QR Code Caption</label>
            <input
              type="text"
              maxLength={80}
              value={form.qrLabel}
              onChange={(e) => setForm({ ...form, qrLabel: e.target.value })}
              placeholder="Scan for Google Maps"
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-school-navy mb-1">Brochure Tagline (English / Hindi / Marathi)</label>
          <input
            type="text"
            maxLength={200}
            value={form.tagline}
            onChange={(e) => setForm({ ...form, tagline: e.target.value })}
            placeholder="जहाँ खेल-खेल में सीखते हैं बच्चे!"
            className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-school-navy mb-1">Footer Note / Policy Disclaimer</label>
          <textarea
            rows={2}
            maxLength={500}
            value={form.note}
            onChange={(e) => setForm({ ...form, note: e.target.value })}
            placeholder="Note: Fee structure and exact age cut-offs are shared directly at our campus admission desk."
            className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
          />
        </div>

        <div className="space-y-2">
          <AssetInput
            label="Optional Custom Prospectus PDF (Upload or URL)"
            value={form.externalPdfUrl}
            onChange={(url) => setForm({ ...form, externalPdfUrl: url })}
            folder="admission-brochures"
            kind="pdf"
            helperText="If provided, parents will also see an 'Open Official PDF' button inside the Prospectus popup."
          />
          {safeExternalPdf && (
            <a
              href={safeExternalPdf}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-lk-sky-deep hover:underline"
            >
              Open current uploaded PDF
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          )}
        </div>

        <div className="pt-2 border-t border-slate-100 space-y-2.5">
          <p className="text-xs font-bold text-school-navy uppercase tracking-wider">Sections Included in Prospectus</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-sm text-school-navy">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={form.showLeadership} onChange={(e) => setForm({ ...form, showLeadership: e.target.checked })} />
              Principal &amp; Trustee
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={form.showFacilities} onChange={(e) => setForm({ ...form, showFacilities: e.target.checked })} />
              Campus Facilities
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={form.showDocuments} onChange={(e) => setForm({ ...form, showDocuments: e.target.checked })} />
              Required Documents
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={form.showSteps} onChange={(e) => setForm({ ...form, showSteps: e.target.checked })} />
              Admission Steps
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={form.showQrCode} onChange={(e) => setForm({ ...form, showQrCode: e.target.checked })} />
              Google Maps QR Code
            </label>
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-school-navy text-white text-sm font-semibold cursor-pointer disabled:opacity-60"
        >
          <Save className="w-4 h-4" aria-hidden="true" />
          {saving ? 'Saving...' : 'Save Prospectus Settings'}
        </button>
      </form>

      {/* Quick shortcuts to edit live data pulled into Prospectus */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
        <h3 className="font-display text-base font-bold text-school-navy">Edit Brochure Content Sources</h3>
        <p className="text-xs text-slate-600">
          Your Prospectus stays automatically synced with these sections. Click any button to update its content:
        </p>
        <div className="flex flex-wrap gap-2.5">
          <button type="button" onClick={() => onJumpToSection('profile')} className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-bold text-school-navy hover:bg-slate-50 cursor-pointer">
            Edit Logo, Name &amp; About
          </button>
          <button type="button" onClick={() => onJumpToSection('classes')} className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-bold text-school-navy hover:bg-slate-50 cursor-pointer">
            Edit Programs &amp; Timings
          </button>
          <button type="button" onClick={() => onJumpToSection('facilities')} className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-bold text-school-navy hover:bg-slate-50 cursor-pointer">
            Edit Facilities List
          </button>
          <button type="button" onClick={() => onJumpToSection('admissions')} className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-bold text-school-navy hover:bg-slate-50 cursor-pointer">
            Edit Documents &amp; Steps
          </button>
        </div>
      </div>
    </div>
  );
}
