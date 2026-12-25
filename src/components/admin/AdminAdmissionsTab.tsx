import React, { useMemo, useState } from 'react';
import { Download, Search, Trash2, X, Plus } from 'lucide-react';
import type {
  AdmissionDocument,
  AdmissionEnquiry,
  AdmissionSettings,
  ClassProgram,
  EnquiryStatus,
} from '../../types/school';
import {
  deleteAdmissionDocument,
  deleteAdmissionEnquiry,
  saveAdmissionDocument,
  saveAdmissionSettings,
  saveClassProgram,
  updateAdmissionEnquiry,
} from '../../services/schoolService';
import { buildEnquiriesCsv } from '../../utils/validation';
import { formatReadableDate } from '../../utils/calendar';
import { AssetInput } from './AssetInput';
import { runAdminWrite } from './adminAction';

interface AdminAdmissionsTabProps {
  enquiries: AdmissionEnquiry[];
  settings: AdmissionSettings;
  documents: AdmissionDocument[];
  classes: ClassProgram[];
  onRefresh: () => Promise<void>;
  notify: (msg: string) => void;
}

const STATUSES: EnquiryStatus[] = ['New', 'Contacted', 'Follow-up', 'Admitted', 'Rejected'];

export function AdminAdmissionsTab({
  enquiries,
  settings,
  documents,
  classes,
  onRefresh,
  notify,
}: AdminAdmissionsTabProps) {
  const [subTab, setSubTab] = useState<'enquiries' | 'settings' | 'documents'>('enquiries');
  const [search, setSearch] = useState('');
  const [classFilter, setClassFilter] = useState('All');
  const [dateFilter, setDateFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selected, setSelected] = useState<AdmissionEnquiry | null>(null);
  const [editStatus, setEditStatus] = useState<EnquiryStatus>('New');
  const [editNotes, setEditNotes] = useState('');
  const [saving, setSaving] = useState(false);

  const [admForm, setAdmForm] = useState<AdmissionSettings>(settings);
  const [procedureText, setProcedureText] = useState(settings.procedureSteps.join('\n'));
  const [docsText, setDocsText] = useState(settings.requiredDocuments.join('\n'));

  const [newDoc, setNewDoc] = useState({ title: '', description: '', fileUrl: '' });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return enquiries.filter((item) => {
      if (classFilter !== 'All' && item.classApplying !== classFilter) return false;
      if (statusFilter !== 'All' && item.status !== statusFilter) return false;
      if (dateFilter && !item.createdAt.startsWith(dateFilter)) return false;
      if (!q) return true;
      return (
        item.enquiryId.toLowerCase().includes(q) ||
        item.parentName.toLowerCase().includes(q) ||
        item.childName.toLowerCase().includes(q) ||
        item.phone.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q)
      );
    });
  }, [enquiries, search, classFilter, statusFilter, dateFilter]);

  const exportCsv = () => {
    const csv = buildEnquiriesCsv(filtered);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `london-kids-enquiries-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const openDetail = (item: AdmissionEnquiry) => {
    setSelected(item);
    setEditStatus(item.status);
    setEditNotes(item.internalNotes || '');
  };

  const saveDetail = async () => {
    if (!selected) return;
    setSaving(true);
    try {
      const ok = await runAdminWrite(
        async () => {
          await updateAdmissionEnquiry(selected, { status: editStatus, internalNotes: editNotes });
          await onRefresh();
        },
        notify,
        'Enquiry status and notes saved.',
      );
      if (ok) setSelected(null);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteEnquiry = async (item: AdmissionEnquiry) => {
    if (!window.confirm(`Delete admission enquiry ${item.enquiryId} (${item.childName})?`)) return;
    const ok = await runAdminWrite(
      async () => {
        await deleteAdmissionEnquiry(item.id);
        await onRefresh();
      },
      notify,
      'Admission enquiry deleted.',
    );
    if (ok && selected?.id === item.id) setSelected(null);
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await runAdminWrite(
        async () => {
          await saveAdmissionSettings({
            ...admForm,
            procedureSteps: procedureText.split('\n').map((s) => s.trim()).filter(Boolean),
            requiredDocuments: docsText.split('\n').map((s) => s.trim()).filter(Boolean),
          });
          await onRefresh();
        },
        notify,
        'Admission settings updated.',
      );
    } finally {
      setSaving(false);
    }
  };

  const toggleClassAdmission = async (cls: ClassProgram) => {
    await runAdminWrite(
      async () => {
        await saveClassProgram({ ...cls, admissionsOpen: !cls.admissionsOpen });
        await onRefresh();
      },
      notify,
      `${cls.name} admissions ${!cls.admissionsOpen ? 'opened' : 'closed'}.`,
    );
  };

  const handleAddDocument = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDoc.title.trim() || !newDoc.fileUrl.trim()) return;
    const ok = await runAdminWrite(
      async () => {
        await saveAdmissionDocument({
          id: '',
          title: newDoc.title.trim(),
          description: newDoc.description.trim(),
          fileUrl: newDoc.fileUrl.trim(),
        });
        await onRefresh();
      },
      notify,
      'Admission document added.',
    );
    if (ok) setNewDoc({ title: '', description: '', fileUrl: '' });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-xl">
          {[
            { id: 'enquiries', label: `Enquiries (${enquiries.length})` },
            { id: 'settings', label: 'Admission Settings' },
            { id: 'documents', label: 'Brochure & Docs' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSubTab(tab.id as 'enquiries' | 'settings' | 'documents')}
              className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-lg whitespace-nowrap cursor-pointer tabular-nums ${
                subTab === tab.id ? 'bg-white text-school-navy shadow-sm' : 'text-slate-600 hover:text-school-navy'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {subTab === 'enquiries' && (
          <button
            type="button"
            onClick={exportCsv}
            disabled={filtered.length === 0}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-300 bg-white text-sm font-medium text-school-navy hover:bg-slate-50 disabled:opacity-50 cursor-pointer whitespace-nowrap"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            Export CSV
          </button>
        )}
      </div>

      {subTab === 'enquiries' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 bg-white border border-slate-200 rounded-2xl p-4">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search ID, parent, child, phone..."
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-school-sky-accent"
              />
            </div>
            <select
              aria-label="Filter by class"
              value={classFilter}
              onChange={(e) => setClassFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
            >
              <option value="All">All Classes</option>
              {classes.map((c) => (
                <option key={c.id} value={c.name}>{c.name}</option>
              ))}
            </select>
            <select
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
            >
              <option value="All">All Statuses</option>
              {STATUSES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            <input
              type="date"
              aria-label="Filter by date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-300 text-sm tabular-nums"
            />
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
            {filtered.length === 0 ? (
              <div className="p-10 text-center text-sm text-slate-600">
                No admission enquiries match your current filters. New parent submissions will appear here immediately.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
                    <tr>
                      <th className="py-3 px-4 font-semibold">Enquiry ID</th>
                      <th className="py-3 px-4 font-semibold">Child / Parent</th>
                      <th className="py-3 px-4 font-semibold">Class</th>
                      <th className="py-3 px-4 font-semibold">Phone</th>
                      <th className="py-3 px-4 font-semibold">Status</th>
                      <th className="py-3 px-4 font-semibold">Submitted</th>
                      <th className="py-3 px-4 font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filtered.map((item) => (
                      <tr key={item.id} className="hover:bg-slate-50/70">
                        <td className="py-3 px-4 font-mono text-xs text-school-navy tabular-nums whitespace-nowrap">
                          {item.enquiryId}
                        </td>
                        <td className="py-3 px-4">
                          <p className="font-medium text-school-navy">{item.childName}</p>
                          <p className="text-xs text-slate-500">{item.parentName}</p>
                        </td>
                        <td className="py-3 px-4 text-slate-700 whitespace-nowrap">{item.classApplying}</td>
                        <td className="py-3 px-4 text-slate-700 tabular-nums whitespace-nowrap">{item.phone}</td>
                        <td className="py-3 px-4 text-xs font-medium text-school-navy whitespace-nowrap">{item.status}</td>
                        <td className="py-3 px-4 text-xs text-slate-500 tabular-nums whitespace-nowrap">
                          {formatReadableDate(item.createdAt)}
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => openDetail(item)}
                            className="text-xs font-semibold text-school-sky-accent hover:underline mr-3 cursor-pointer"
                          >
                            View / Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteEnquiry(item)}
                            aria-label={`Delete enquiry ${item.enquiryId}`}
                            className="text-slate-400 hover:text-red-600 cursor-pointer align-middle"
                          >
                            <Trash2 className="w-4 h-4 inline" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {subTab === 'settings' && (
        <div className="space-y-6">
          <form onSubmit={handleSaveSettings} className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
            <h3 className="font-display text-lg font-bold text-school-navy">Admission Configuration</h3>
            <label className="inline-flex items-center gap-2.5 text-sm font-medium text-school-navy cursor-pointer">
              <input
                type="checkbox"
                checked={admForm.isOpen}
                onChange={(e) => setAdmForm({ ...admForm, isOpen: e.target.checked })}
                className="rounded border-slate-300"
              />
              Admissions Currently Open
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-school-navy mb-1">Academic Cycle Label</label>
                <input
                  type="text"
                  value={admForm.academicYear}
                  onChange={(e) => setAdmForm({ ...admForm, academicYear: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-school-navy mb-1">Brochure Button Label</label>
                <input
                  type="text"
                  value={admForm.brochureLabel}
                  onChange={(e) => setAdmForm({ ...admForm, brochureLabel: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-school-navy mb-1">Admission Status Note</label>
              <input
                type="text"
                value={admForm.statusNote}
                onChange={(e) => setAdmForm({ ...admForm, statusNote: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>

            <AssetInput
              label="Admission Brochure PDF"
              value={admForm.brochureUrl}
              onChange={(url) => setAdmForm({ ...admForm, brochureUrl: url })}
              folder="admission-brochures"
              kind="pdf"
            />

            <div>
              <label className="block text-sm font-medium text-school-navy mb-1">Admission Procedure (one step per line)</label>
              <textarea
                rows={4}
                value={procedureText}
                onChange={(e) => setProcedureText(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-school-navy mb-1">Required Documents (one item per line)</label>
              <textarea
                rows={4}
                value={docsText}
                onChange={(e) => setDocsText(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 rounded-xl bg-school-navy text-white text-sm font-semibold hover:bg-school-navy-deep disabled:opacity-60 cursor-pointer"
            >
              {saving ? 'Saving...' : 'Save Admission Settings'}
            </button>
          </form>

          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
            <h3 className="font-display text-lg font-bold text-school-navy">Classes Accepting Admissions</h3>
            <div className="divide-y divide-slate-100">
              {classes.map((cls) => (
                <div key={cls.id} className="py-3 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-school-navy">{cls.name}</p>
                    <p className="text-xs text-slate-500">{cls.ageGroup}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleClassAdmission(cls)}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-medium border cursor-pointer ${
                      cls.admissionsOpen
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        : 'bg-slate-100 text-slate-600 border-slate-200'
                    }`}
                  >
                    {cls.admissionsOpen ? 'Open' : 'Closed'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {subTab === 'documents' && (
        <div className="space-y-6">
          <form onSubmit={handleAddDocument} className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <h3 className="font-display text-lg font-bold text-school-navy">Add Downloadable Admission Document</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input
                type="text"
                required
                placeholder="Document title (e.g., Fee Structure PDF)"
                value={newDoc.title}
                onChange={(e) => setNewDoc({ ...newDoc, title: e.target.value })}
                className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
              <input
                type="text"
                placeholder="Short description (optional)"
                value={newDoc.description}
                onChange={(e) => setNewDoc({ ...newDoc, description: e.target.value })}
                className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <AssetInput
              label="PDF File"
              value={newDoc.fileUrl}
              onChange={(url) => setNewDoc({ ...newDoc, fileUrl: url })}
              folder="admission-brochures"
              kind="pdf"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-school-navy text-white text-sm font-semibold cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Add Document
            </button>
          </form>

          <div className="bg-white border border-slate-200 rounded-2xl divide-y divide-slate-100">
            {documents.length === 0 ? (
              <p className="p-8 text-center text-sm text-slate-500">No extra admission documents uploaded yet.</p>
            ) : (
              documents.map((d) => (
                <div key={d.id} className="p-4 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-school-navy">{d.title}</p>
                    {d.description && <p className="text-xs text-slate-500">{d.description}</p>}
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      if (!window.confirm(`Delete "${d.title}"?`)) return;
                      await runAdminWrite(
                        async () => {
                          await deleteAdmissionDocument(d.id);
                          await onRefresh();
                        },
                        notify,
                        'Document deleted.',
                      );
                    }}
                    className="text-slate-400 hover:text-red-600 cursor-pointer"
                    aria-label={`Delete ${d.title}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Enquiry Detail Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setSelected(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 shadow-2xl space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-mono text-xs text-slate-500">{selected.enquiryId}</p>
                <h3 className="font-display text-2xl font-bold text-school-navy">{selected.childName}</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close enquiry details"
                className="w-9 h-9 rounded-xl border border-slate-200 inline-flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <dl className="grid grid-cols-2 gap-3 text-sm bg-slate-50 rounded-2xl p-4">
              <div><dt className="text-xs text-slate-500">Parent</dt><dd className="font-medium text-school-navy">{selected.parentName}</dd></div>
              <div><dt className="text-xs text-slate-500">Class Applying</dt><dd className="font-medium text-school-navy">{selected.classApplying}</dd></div>
              <div><dt className="text-xs text-slate-500">Date of Birth</dt><dd className="tabular-nums">{selected.childDob}</dd></div>
              <div><dt className="text-xs text-slate-500">Area</dt><dd>{selected.residentialArea}</dd></div>
              <div><dt className="text-xs text-slate-500">Phone</dt><dd className="tabular-nums">{selected.phone}</dd></div>
              <div><dt className="text-xs text-slate-500">WhatsApp</dt><dd className="tabular-nums">{selected.whatsapp}</dd></div>
              <div className="col-span-2"><dt className="text-xs text-slate-500">Email</dt><dd>{selected.email}</dd></div>
              {selected.message && (
                <div className="col-span-2"><dt className="text-xs text-slate-500">Parent Message</dt><dd className="text-slate-700 mt-0.5">{selected.message}</dd></div>
              )}
            </dl>

            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-school-navy mb-1">Enquiry Status</label>
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value as EnquiryStatus)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
                >
                  {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-school-navy mb-1">Internal Notes (Private)</label>
                <textarea
                  rows={3}
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  placeholder="Call notes, campus visit date, follow-up reminder..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={() => handleDeleteEnquiry(selected)}
                className="text-sm font-medium text-red-600 hover:underline cursor-pointer"
              >
                Delete Enquiry
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={saveDetail}
                className="px-5 py-2.5 rounded-xl bg-school-navy text-white text-sm font-semibold hover:bg-school-navy-deep disabled:opacity-60 cursor-pointer"
              >
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
