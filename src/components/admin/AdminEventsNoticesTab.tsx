import React, { useState } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import type {
  Holiday,
  HolidayType,
  NoticeCategory,
  SchoolEvent,
  SchoolNotice,
} from '../../types/school';
import { EVENT_CATEGORIES, NOTICE_CATEGORIES } from '../../data/defaults';
import {
  deleteHoliday,
  deleteSchoolEvent,
  deleteSchoolNotice,
  saveHoliday,
  saveSchoolEvent,
  saveSchoolNotice,
} from '../../services/schoolService';
import { formatReadableDate } from '../../utils/calendar';
import { AssetInput } from './AssetInput';
import { runAdminWrite } from './adminAction';

interface EventsTabProps {
  events: SchoolEvent[];
  onRefresh: () => Promise<void>;
  notify: (msg: string) => void;
}

const emptyEvent = (): SchoolEvent => ({
  id: '',
  title: '',
  category: EVENT_CATEGORIES[0],
  eventDate: new Date().toISOString().slice(0, 10),
  eventTime: '10:00 AM',
  venue: 'London Kids Preschool Campus, Lohegaon',
  description: '',
  bannerUrl: '',
  status: 'upcoming',
  featured: false,
  published: true,
  publishAt: '',
});

export function AdminEventsTab({ events, onRefresh, notify }: EventsTabProps) {
  const [form, setForm] = useState<SchoolEvent>(emptyEvent());
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.description.trim()) return;
    setSaving(true);
    try {
      const ok = await runAdminWrite(
        async () => {
          await saveSchoolEvent(form);
          await onRefresh();
        },
        notify,
        form.id ? 'Event updated.' : 'Event created and live.',
      );
      if (ok) setForm(emptyEvent());
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleSave} className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-lg font-bold text-school-navy">
            {form.id ? 'Edit Event' : 'Create New Event'}
          </h3>
          {form.id && (
            <button type="button" onClick={() => setForm(emptyEvent())} className="text-xs font-medium text-slate-600 hover:underline cursor-pointer">
              Cancel Edit
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input
            type="text"
            required
            placeholder="Event title *"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
          />
          <select
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white"
          >
            {EVENT_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <input
            type="date"
            required
            aria-label="Event date"
            value={form.eventDate}
            onChange={(e) => setForm({ ...form, eventDate: e.target.value })}
            className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm tabular-nums"
          />
          <input
            type="text"
            placeholder="Event time (e.g., 9:30 AM – 12:00 PM)"
            value={form.eventTime}
            onChange={(e) => setForm({ ...form, eventTime: e.target.value })}
            className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
          />
          <input
            type="text"
            required
            placeholder="Venue *"
            value={form.venue}
            onChange={(e) => setForm({ ...form, venue: e.target.value })}
            className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
          />
          <div className="flex gap-2">
            <select
              aria-label="Event status"
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value as SchoolEvent['status'] })}
              className="flex-1 px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
            >
              <option value="upcoming">Upcoming</option>
              <option value="completed">Completed</option>
            </select>
            <input
              type="date"
              aria-label="Scheduled publish date (optional)"
              title="Optional scheduled publish date"
              value={form.publishAt}
              onChange={(e) => setForm({ ...form, publishAt: e.target.value })}
              className="px-3 py-2 rounded-xl border border-slate-300 text-sm tabular-nums"
            />
          </div>
        </div>

        <textarea
          required
          rows={3}
          placeholder="Event description *"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
        />

        <AssetInput
          label="Event Banner Image"
          value={form.bannerUrl}
          onChange={(url) => setForm({ ...form, bannerUrl: url })}
          folder="event-images"
          kind="image"
        />

        <div className="flex flex-wrap items-center gap-6 text-sm text-school-navy">
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={form.published} onChange={(e) => setForm({ ...form, published: e.target.checked })} />
            Published (visible publicly)
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={form.featured} onChange={(e) => setForm({ ...form, featured: e.target.checked })} />
            Feature on Homepage
          </label>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-school-navy text-white text-sm font-semibold cursor-pointer disabled:opacity-60"
        >
          <Plus className="w-4 h-4" />
          {saving ? 'Saving...' : form.id ? 'Update Event' : 'Save Event'}
        </button>
      </form>

      <div className="bg-white border border-slate-200 rounded-2xl divide-y divide-slate-100">
        {events.length === 0 ? (
          <p className="p-8 text-center text-sm text-slate-500">No events created yet.</p>
        ) : (
          events.map((ev) => (
            <div key={ev.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-xs text-slate-500 tabular-nums">
                  {ev.category} · {formatReadableDate(ev.eventDate)} · {ev.published ? 'Published' : 'Draft'}
                  {ev.featured ? ' · Featured' : ''}
                </p>
                <p className="font-display font-semibold text-school-navy">{ev.title}</p>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <button type="button" onClick={() => setForm(ev)} className="text-slate-600 hover:text-school-navy cursor-pointer" aria-label={`Edit ${ev.title}`}>
                  <Pencil className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    if (!window.confirm(`Delete event "${ev.title}"?`)) return;
                    await runAdminWrite(
                      async () => {
                        await deleteSchoolEvent(ev.id);
                        await onRefresh();
                      },
                      notify,
                      'Event deleted.',
                    );
                  }}
                  className="text-slate-400 hover:text-red-600 cursor-pointer"
                  aria-label={`Delete ${ev.title}`}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

interface NoticesTabProps {
  notices: SchoolNotice[];
  onRefresh: () => Promise<void>;
  notify: (msg: string) => void;
}

const emptyNotice = (): SchoolNotice => ({
  id: '',
  title: '',
  category: 'General Announcement',
  description: '',
  publishDate: new Date().toISOString().slice(0, 10),
  expiryDate: '',
  attachmentUrl: '',
  attachmentName: '',
  imageUrl: '',
  isImportant: false,
  isPinned: false,
  published: true,
  archived: false,
});

export function AdminNoticesTab({ notices, onRefresh, notify }: NoticesTabProps) {
  const [form, setForm] = useState<SchoolNotice>(emptyNotice());
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.description.trim()) return;
    setSaving(true);
    try {
      const ok = await runAdminWrite(
        async () => {
          await saveSchoolNotice(form);
          await onRefresh();
        },
        notify,
        form.id ? 'Notice updated.' : 'Notice saved.',
      );
      if (ok) setForm(emptyNotice());
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleSave} className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-lg font-bold text-school-navy">
            {form.id ? 'Edit Notice' : 'Create New Notice'}
          </h3>
          {form.id && (
            <button type="button" onClick={() => setForm(emptyNotice())} className="text-xs font-medium text-slate-600 hover:underline cursor-pointer">
              Cancel Edit
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input
            type="text"
            required
            placeholder="Notice title *"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
          />
          <select
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value as NoticeCategory })}
            className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white"
          >
            {NOTICE_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <div>
            <label className="block text-xs text-slate-500 mb-1">Publication Date *</label>
            <input
              type="date"
              required
              value={form.publishDate}
              onChange={(e) => setForm({ ...form, publishDate: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-500 mb-1">Expiry Date (optional)</label>
            <input
              type="date"
              value={form.expiryDate}
              onChange={(e) => setForm({ ...form, expiryDate: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm tabular-nums"
            />
          </div>
        </div>

        <textarea
          required
          rows={3}
          placeholder="Notice description / parent message *"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
        />

        <AssetInput
          label="Notice Image (optional)"
          value={form.imageUrl}
          onChange={(url) => setForm({ ...form, imageUrl: url })}
          folder="notice-attachments"
          kind="image"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <AssetInput
            label="PDF Attachment (optional)"
            value={form.attachmentUrl}
            onChange={(url) => setForm({ ...form, attachmentUrl: url })}
            folder="notice-attachments"
            kind="pdf"
          />
          <div>
            <label className="block text-sm font-medium text-school-navy mb-2">Attachment Label</label>
            <input
              type="text"
              placeholder="e.g., Holiday Circular PDF"
              value={form.attachmentName}
              onChange={(e) => setForm({ ...form, attachmentName: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-sm text-school-navy">
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={form.published} onChange={(e) => setForm({ ...form, published: e.target.checked })} />
            Published
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={form.isImportant} onChange={(e) => setForm({ ...form, isImportant: e.target.checked })} />
            Important Notice
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={form.isPinned} onChange={(e) => setForm({ ...form, isPinned: e.target.checked })} />
            Pin to Top
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={form.archived} onChange={(e) => setForm({ ...form, archived: e.target.checked })} />
            Archive
          </label>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-school-navy text-white text-sm font-semibold cursor-pointer disabled:opacity-60"
        >
          <Plus className="w-4 h-4" />
          {saving ? 'Saving...' : form.id ? 'Update Notice' : 'Save Notice'}
        </button>
      </form>

      <div className="bg-white border border-slate-200 rounded-2xl divide-y divide-slate-100">
        {notices.length === 0 ? (
          <p className="p-8 text-center text-sm text-slate-500">No notices created yet.</p>
        ) : (
          notices.map((n) => (
            <div key={n.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-xs text-slate-500 tabular-nums">
                  {n.category} · {formatReadableDate(n.publishDate)} · {n.archived ? 'Archived' : n.published ? 'Published' : 'Draft'}
                  {n.isPinned ? ' · Pinned' : ''}
                  {n.isImportant ? ' · Important' : ''}
                </p>
                <p className="font-display font-semibold text-school-navy">{n.title}</p>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <button type="button" onClick={() => setForm(n)} className="text-slate-600 hover:text-school-navy cursor-pointer" aria-label={`Edit ${n.title}`}>
                  <Pencil className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    if (!window.confirm(`Delete notice "${n.title}"?`)) return;
                    await runAdminWrite(
                      async () => {
                        await deleteSchoolNotice(n.id);
                        await onRefresh();
                      },
                      notify,
                      'Notice deleted.',
                    );
                  }}
                  className="text-slate-400 hover:text-red-600 cursor-pointer"
                  aria-label={`Delete ${n.title}`}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

interface HolidaysTabProps {
  holidays: Holiday[];
  onRefresh: () => Promise<void>;
  notify: (msg: string) => void;
}

const emptyHoliday = (): Holiday => ({
  id: '',
  title: '',
  date: new Date().toISOString().slice(0, 10),
  endDate: '',
  type: 'Holiday',
  description: '',
});

export function AdminHolidaysTab({ holidays, onRefresh, notify }: HolidaysTabProps) {
  const [form, setForm] = useState<Holiday>(emptyHoliday());
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.date) return;
    setSaving(true);
    try {
      const ok = await runAdminWrite(
        async () => {
          await saveHoliday(form);
          await onRefresh();
        },
        notify,
        form.id ? 'Holiday updated.' : 'Holiday added to calendar.',
      );
      if (ok) setForm(emptyHoliday());
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleSave} className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-lg font-bold text-school-navy">
            {form.id ? 'Edit Holiday' : 'Add School Holiday / Festival'}
          </h3>
          {form.id && (
            <button type="button" onClick={() => setForm(emptyHoliday())} className="text-xs font-medium text-slate-600 hover:underline cursor-pointer">
              Cancel Edit
            </button>
          )}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <input
            type="text"
            required
            placeholder="Holiday / Festival name *"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
          />
          <select
            value={form.type}
            onChange={(e) => setForm({ ...form, type: e.target.value as HolidayType })}
            className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white"
          >
            <option value="Holiday">Holiday</option>
            <option value="Festival">Festival</option>
            <option value="Special Activity">Special Activity</option>
          </select>
          <input
            type="date"
            required
            aria-label="Start date"
            value={form.date}
            onChange={(e) => setForm({ ...form, date: e.target.value })}
            className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm tabular-nums"
          />
          <input
            type="date"
            aria-label="End date (optional)"
            value={form.endDate}
            onChange={(e) => setForm({ ...form, endDate: e.target.value })}
            className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm tabular-nums"
          />
        </div>
        <input
          type="text"
          placeholder="Description (optional)"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
        />
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-school-navy text-white text-sm font-semibold cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          {saving ? 'Saving...' : form.id ? 'Update Holiday' : 'Add to Calendar'}
        </button>
      </form>

      <div className="bg-white border border-slate-200 rounded-2xl divide-y divide-slate-100">
        {holidays.length === 0 ? (
          <p className="p-8 text-center text-sm text-slate-500">No holidays added yet.</p>
        ) : (
          holidays.map((h) => (
            <div key={h.id} className="p-4 flex items-center justify-between gap-4">
              <div>
                <p className="text-xs text-slate-500 tabular-nums">
                  {h.type} · {formatReadableDate(h.date)}
                  {h.endDate && h.endDate > h.date ? ` – ${formatReadableDate(h.endDate)}` : ''}
                </p>
                <p className="font-display font-semibold text-school-navy">{h.title}</p>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <button type="button" onClick={() => setForm(h)} className="text-slate-600 hover:text-school-navy cursor-pointer" aria-label={`Edit ${h.title}`}>
                  <Pencil className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    if (!window.confirm(`Delete "${h.title}"?`)) return;
                    await runAdminWrite(
                      async () => {
                        await deleteHoliday(h.id);
                        await onRefresh();
                      },
                      notify,
                      'Holiday deleted.',
                    );
                  }}
                  className="text-slate-400 hover:text-red-600 cursor-pointer"
                  aria-label={`Delete ${h.title}`}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
