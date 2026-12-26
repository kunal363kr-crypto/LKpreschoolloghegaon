import React, { useRef, useState } from 'react';
import { Pencil, Plus, RotateCcw, Trash2 } from 'lucide-react';
import type {
  AccentTone,
  ClassProgram,
  ContactMessage,
  Facility,
  GalleryCategory,
  GalleryItem,
  HeroBanner,
  SchoolProfile,
  SchoolSettings,
  SocialLink,
  SocialPlatform,
  Teacher,
  Testimonial,
} from '../../types/school';
import {
  deleteClassProgram,
  deleteContactMessage,
  deleteFacility,
  deleteGalleryCategory,
  deleteGalleryItem,
  deleteSocialLink,
  deleteTeacher,
  deleteTestimonial,
  saveClassProgram,
  saveFacility,
  saveGalleryCategory,
  saveGalleryItem,
  saveHeroBanner,
  saveSchoolProfile,
  saveSchoolSettings,
  saveSocialLink,
  saveTeacher,
  saveTestimonial,
  updateContactMessageStatus,
} from '../../services/schoolService';
import { SafeImage } from '../SafeImage';
import { AssetInput } from './AssetInput';
import { formatReadableDate } from '../../utils/calendar';
import { runAdminWrite } from './adminAction';
import { CENTRE_HEAD_INFO, PRINCIPAL_INFO } from '../../data/defaults';
import {
  buildDefaultVikasTeacher,
  buildDemoSlotMutation,
  getAdminDemoTrusteesToShow,
  isPrimaryVikasRecord,
  isTrusteeRole,
} from '../../utils/trustees';

export function AdminProfileTab({
  profile,
  onRefresh,
  notify,
}: {
  profile: SchoolProfile;
  onRefresh: () => Promise<void>;
  notify: (msg: string) => void;
}) {
  const [form, setForm] = useState<SchoolProfile>(profile);
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await runAdminWrite(
        async () => {
          await saveSchoolProfile(form);
          await onRefresh();
        },
        notify,
        'School profile updated.',
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
      <h3 className="font-display text-lg font-bold text-school-navy">School Profile & Logo</h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-school-navy mb-1">School Name</label>
          <input type="text" required value={form.schoolName} onChange={(e) => setForm({ ...form, schoolName: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm" />
        </div>
        <div>
          <label className="block text-sm font-medium text-school-navy mb-1">Trustee</label>
          <input type="text" required value={form.centreHead} onChange={(e) => setForm({ ...form, centreHead: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm" />
        </div>
        <div>
          <label className="block text-sm font-medium text-school-navy mb-1">Operating Experience</label>
          <input type="text" value={form.experienceYears} onChange={(e) => setForm({ ...form, experienceYears: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm" />
        </div>
        <div>
          <label className="block text-sm font-medium text-school-navy mb-1">School Timings</label>
          <input type="text" value={form.timings} onChange={(e) => setForm({ ...form, timings: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm" />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-sm font-medium text-school-navy mb-1">Tagline</label>
          <input type="text" value={form.tagline} onChange={(e) => setForm({ ...form, tagline: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm" />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-sm font-medium text-school-navy mb-1">Admissions Announcement Label</label>
          <input type="text" value={form.admissionsOpenBadge} onChange={(e) => setForm({ ...form, admissionsOpenBadge: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm" />
        </div>
      </div>

      <label className="inline-flex items-center gap-2 text-sm text-school-navy cursor-pointer">
        <input type="checkbox" checked={form.timingsConfirmed} onChange={(e) => setForm({ ...form, timingsConfirmed: e.target.checked })} />
        Mark school timings as confirmed (removes “confirm with centre” note)
      </label>

      <AssetInput
        label="School Logo (Upload or URL)"
        value={form.logoUrl}
        onChange={(url) => setForm({ ...form, logoUrl: url })}
        folder="school-logo"
        kind="image"
      />

      <button type="submit" disabled={saving} className="px-5 py-2.5 rounded-xl bg-school-navy text-white text-sm font-semibold cursor-pointer">
        {saving ? 'Saving...' : 'Save School Profile'}
      </button>
    </form>
  );
}

export function AdminHeroBannerTab({
  banner,
  onRefresh,
  notify,
}: {
  banner: HeroBanner;
  onRefresh: () => Promise<void>;
  notify: (msg: string) => void;
}) {
  const [form, setForm] = useState<HeroBanner>(banner);
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await runAdminWrite(
        async () => {
          await saveHeroBanner(form);
          await onRefresh();
        },
        notify,
        form.enabled ? 'Hero banner updated.' : 'Hero banner hidden from public website.',
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleSave} className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-display text-lg font-bold text-school-navy">Hero Banner Management</h3>
          <label className="inline-flex items-center gap-2 text-sm font-medium text-school-navy cursor-pointer">
            <input type="checkbox" checked={form.enabled} onChange={(e) => setForm({ ...form, enabled: e.target.checked })} />
            Banner Enabled on Homepage
          </label>
        </div>

        <input type="text" required value={form.heading} onChange={(e) => setForm({ ...form, heading: e.target.value })} placeholder="Heading" className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm" />
        <textarea rows={2} required value={form.subtitle} onChange={(e) => setForm({ ...form, subtitle: e.target.value })} placeholder="Subtitle" className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm" />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input type="text" required value={form.ctaText} onChange={(e) => setForm({ ...form, ctaText: e.target.value })} placeholder="CTA Button Text" className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm" />
          <input type="text" required value={form.ctaLink} onChange={(e) => setForm({ ...form, ctaLink: e.target.value })} placeholder="CTA Link (e.g., /admissions)" className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm" />
        </div>

        <AssetInput label="Desktop Banner Image" value={form.desktopImageUrl} onChange={(url) => setForm({ ...form, desktopImageUrl: url })} folder="school-banners" kind="image" />
        <AssetInput label="Mobile Banner Image" value={form.mobileImageUrl} onChange={(url) => setForm({ ...form, mobileImageUrl: url })} folder="school-banners" kind="image" />

        <button type="submit" disabled={saving} className="px-5 py-2.5 rounded-xl bg-school-navy text-white text-sm font-semibold cursor-pointer">
          {saving ? 'Saving...' : 'Save Banner'}
        </button>
      </form>

      {/* Live Preview */}
      <div className="bg-[#FAFBFD] border border-slate-200 rounded-2xl p-5">
        <p className="text-xs font-medium text-slate-500 mb-3">
          Live Preview ({form.enabled ? 'Visible publicly' : 'Hidden on homepage'})
        </p>
        {form.enabled ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center bg-white border border-slate-200 rounded-2xl p-6">
            <div>
              <h4 className="font-display text-2xl font-bold text-school-navy">{form.heading}</h4>
              <p className="text-sm text-slate-600 mt-2">{form.subtitle}</p>
              <span className="inline-block mt-4 px-4 py-2 rounded-xl bg-school-navy text-white text-xs font-semibold">
                {form.ctaText}
              </span>
            </div>
            <div className="aspect-[16/10] rounded-xl overflow-hidden bg-school-sky">
              <SafeImage src={form.desktopImageUrl} alt="Hero banner preview" />
            </div>
          </div>
        ) : (
          <p className="text-sm text-slate-600">Banner is disabled. The entire banner section is hidden on the public homepage.</p>
        )}
      </div>
    </div>
  );
}

export function AdminAboutTab({
  profile,
  onRefresh,
  notify,
}: {
  profile: SchoolProfile;
  onRefresh: () => Promise<void>;
  notify: (msg: string) => void;
}) {
  const [form, setForm] = useState<SchoolProfile>(profile);
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await runAdminWrite(
        async () => {
          await saveSchoolProfile(form);
          await onRefresh();
        },
        notify,
        'About School content updated.',
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
      <h3 className="font-display text-lg font-bold text-school-navy">About School Content</h3>
      <div>
        <label className="block text-sm font-medium text-school-navy mb-1">About Summary</label>
        <textarea rows={3} value={form.aboutSummary} onChange={(e) => setForm({ ...form, aboutSummary: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-school-navy mb-1">Vision</label>
          <textarea rows={3} value={form.vision} onChange={(e) => setForm({ ...form, vision: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm" />
        </div>
        <div>
          <label className="block text-sm font-medium text-school-navy mb-1">Mission</label>
          <textarea rows={3} value={form.mission} onChange={(e) => setForm({ ...form, mission: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm" />
        </div>
      </div>
      <div>
        <label className="block text-sm font-medium text-school-navy mb-1">Teaching Methodology</label>
        <textarea rows={2} value={form.methodology} onChange={(e) => setForm({ ...form, methodology: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm" />
      </div>
      <div>
        <label className="block text-sm font-medium text-school-navy mb-1">Trustee’s Message ({form.centreHead})</label>
        <textarea rows={4} value={form.centreHeadMessage} onChange={(e) => setForm({ ...form, centreHeadMessage: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm" />
      </div>
      <button type="submit" disabled={saving} className="px-5 py-2.5 rounded-xl bg-school-navy text-white text-sm font-semibold cursor-pointer">
        {saving ? 'Saving...' : 'Save About Content'}
      </button>
    </form>
  );
}

export function AdminClassesTab({
  classes,
  onRefresh,
  notify,
}: {
  classes: ClassProgram[];
  onRefresh: () => Promise<void>;
  notify: (msg: string) => void;
}) {
  const empty: ClassProgram = {
    id: '', name: '', slug: '', ageGroup: '', ageConfirmed: false, timings: '9:00 AM – 2:00 PM',
    description: '', activities: [], admissionsOpen: true, accent: 'sky', sortOrder: classes.length + 1, isVisible: true,
  };
  const [form, setForm] = useState<ClassProgram>(empty);
  const [activitiesText, setActivitiesText] = useState('');

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const slug = form.slug.trim() || form.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const ok = await runAdminWrite(
      async () => {
        await saveClassProgram({
          ...form,
          slug,
          activities: activitiesText.split(',').map((s) => s.trim()).filter(Boolean),
        });
        await onRefresh();
      },
      notify,
      'Class program saved.',
    );
    if (ok) {
      setForm(empty);
      setActivitiesText('');
    }
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleSave} className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="font-display text-lg font-bold text-school-navy">{form.id ? 'Edit Class' : 'Add / Edit Class Program'}</h3>
          {form.id && <button type="button" onClick={() => { setForm(empty); setActivitiesText(''); }} className="text-xs text-slate-600 hover:underline cursor-pointer">Cancel</button>}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <input required type="text" placeholder="Class Name *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm" />
          <input required type="text" placeholder="Age Group (e.g., 2 – 3 Years) *" value={form.ageGroup} onChange={(e) => setForm({ ...form, ageGroup: e.target.value })} className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm" />
          <input type="text" placeholder="Timings" value={form.timings} onChange={(e) => setForm({ ...form, timings: e.target.value })} className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm" />
        </div>
        <textarea required rows={2} placeholder="Program description *" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm" />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input type="text" placeholder="Activities (comma-separated)" value={activitiesText} onChange={(e) => setActivitiesText(e.target.value)} className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm" />
          <select value={form.accent} onChange={(e) => setForm({ ...form, accent: e.target.value as AccentTone })} className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white">
            <option value="yellow">Pastel Yellow</option>
            <option value="sky">Sky Blue</option>
            <option value="pink">Soft Pink</option>
            <option value="purple">Light Purple</option>
          </select>
        </div>
        <div className="flex flex-wrap gap-6 text-sm text-school-navy">
          <label className="inline-flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={form.admissionsOpen} onChange={(e) => setForm({ ...form, admissionsOpen: e.target.checked })} />Admissions Open</label>
          <label className="inline-flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={!!form.ageConfirmed} onChange={(e) => setForm({ ...form, ageConfirmed: e.target.checked })} />Age Group Confirmed</label>
          <label className="inline-flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={form.isVisible} onChange={(e) => setForm({ ...form, isVisible: e.target.checked })} />Visible on Website</label>
        </div>
        <button type="submit" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-school-navy text-white text-sm font-semibold cursor-pointer"><Plus className="w-4 h-4" />Save Class</button>
      </form>

      <div className="bg-white border border-slate-200 rounded-2xl divide-y divide-slate-100">
        {classes.map((c) => (
          <div key={c.id} className="p-4 flex items-center justify-between gap-4">
            <div>
              <p className="font-display font-semibold text-school-navy">{c.name}</p>
              <p className="text-xs text-slate-500">{c.ageGroup} · {c.timings} · {c.admissionsOpen ? 'Open' : 'Closed'}</p>
            </div>
            <div className="flex items-center gap-3">
              <button type="button" onClick={() => { setForm(c); setActivitiesText((c.activities || []).join(', ')); }} className="text-slate-600 hover:text-school-navy cursor-pointer" aria-label={`Edit ${c.name}`}><Pencil className="w-4 h-4" /></button>
              <button type="button" onClick={async () => { if (!window.confirm(`Delete ${c.name}?`)) return; await runAdminWrite(async () => { await deleteClassProgram(c.id); await onRefresh(); }, notify, 'Class deleted.'); }} className="text-slate-400 hover:text-red-600 cursor-pointer" aria-label={`Delete ${c.name}`}><Trash2 className="w-4 h-4" /></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminFacilitiesTab({
  facilities,
  onRefresh,
  notify,
}: {
  facilities: Facility[];
  onRefresh: () => Promise<void>;
  notify: (msg: string) => void;
}) {
  const empty: Facility = { id: '', title: '', description: '', imageUrl: '', category: 'Learning', accent: 'sky', sortOrder: facilities.length + 1, isVisible: true };
  const [form, setForm] = useState<Facility>(empty);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await runAdminWrite(
      async () => {
        await saveFacility(form);
        await onRefresh();
      },
      notify,
      'Facility saved.',
    );
    if (ok) setForm(empty);
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleSave} className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="font-display text-lg font-bold text-school-navy">{form.id ? 'Edit Facility' : 'Add Facility'}</h3>
          {form.id && <button type="button" onClick={() => setForm(empty)} className="text-xs text-slate-600 hover:underline cursor-pointer">Cancel</button>}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input required type="text" placeholder="Facility title *" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm" />
          <input type="text" placeholder="Category (e.g., Safety, Play, Learning)" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm" />
        </div>
        <textarea required rows={2} placeholder="Description *" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm" />
        <AssetInput label="Facility Image" value={form.imageUrl} onChange={(url) => setForm({ ...form, imageUrl: url })} folder="school-gallery" kind="image" />
        <label className="inline-flex items-center gap-2 text-sm text-school-navy cursor-pointer"><input type="checkbox" checked={form.isVisible} onChange={(e) => setForm({ ...form, isVisible: e.target.checked })} />Visible on Website</label>
        <div>
          <button type="submit" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-school-navy text-white text-sm font-semibold cursor-pointer"><Plus className="w-4 h-4" />Save Facility</button>
        </div>
      </form>

      <div className="bg-white border border-slate-200 rounded-2xl divide-y divide-slate-100">
        {facilities.map((f) => (
          <div key={f.id} className="p-4 flex items-center justify-between gap-4">
            <div>
              <p className="font-display font-semibold text-school-navy">{f.title}</p>
              <p className="text-xs text-slate-500">{f.category} · {f.isVisible ? 'Visible' : 'Hidden'}</p>
            </div>
            <div className="flex items-center gap-3">
              <button type="button" onClick={() => setForm(f)} className="text-slate-600 hover:text-school-navy cursor-pointer" aria-label={`Edit ${f.title}`}><Pencil className="w-4 h-4" /></button>
              <button type="button" onClick={async () => { if (!window.confirm(`Delete ${f.title}?`)) return; await runAdminWrite(async () => { await deleteFacility(f.id); await onRefresh(); }, notify, 'Facility deleted.'); }} className="text-slate-400 hover:text-red-600 cursor-pointer" aria-label={`Delete ${f.title}`}><Trash2 className="w-4 h-4" /></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminGalleryTab({
  gallery,
  categories,
  onRefresh,
  notify,
}: {
  gallery: GalleryItem[];
  categories: GalleryCategory[];
  onRefresh: () => Promise<void>;
  notify: (msg: string) => void;
}) {
  const emptyItem: GalleryItem = {
    id: '', title: '', mediaType: 'photo', category: categories[0]?.name || 'Classrooms',
    url: '', caption: '', eventDate: '', consentConfirmed: false, published: true,
  };
  const [form, setForm] = useState<GalleryItem>(emptyItem);
  const [newCat, setNewCat] = useState('');

  const handleSaveItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.url.trim()) return;
    const ok = await runAdminWrite(
      async () => {
        await saveGalleryItem({ ...form, published: form.published && form.consentConfirmed });
        await onRefresh();
      },
      notify,
      form.consentConfirmed ? 'Gallery item saved.' : 'Saved as draft until parent permission is confirmed.',
    );
    if (ok) setForm(emptyItem);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <h3 className="font-display text-lg font-bold text-school-navy">Gallery Albums / Categories</h3>
        <div className="flex gap-2">
          <input type="text" value={newCat} onChange={(e) => setNewCat(e.target.value)} placeholder="New album name (e.g., Annual Day)" className="flex-1 px-3.5 py-2 rounded-xl border border-slate-300 text-sm" />
          <button
            type="button"
            onClick={async () => {
              if (!newCat.trim()) return;
              const ok = await runAdminWrite(
                async () => {
                  await saveGalleryCategory({ id: '', name: newCat.trim(), description: '', sortOrder: categories.length + 1 });
                  await onRefresh();
                },
                notify,
                'Album category created.',
              );
              if (ok) setNewCat('');
            }}
            className="px-4 py-2 rounded-xl bg-school-navy text-white text-sm font-semibold cursor-pointer whitespace-nowrap"
          >
            Add Album
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <span key={cat.id} className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-100 text-xs font-medium text-school-navy">
              {cat.name}
              <button type="button" onClick={async () => { await runAdminWrite(async () => { await deleteGalleryCategory(cat.id); await onRefresh(); }, notify); }} className="text-slate-400 hover:text-red-600 cursor-pointer" aria-label={`Delete album ${cat.name}`}>×</button>
            </span>
          ))}
        </div>
      </div>

      <form onSubmit={handleSaveItem} className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <h3 className="font-display text-lg font-bold text-school-navy">{form.id ? 'Edit Media Item' : 'Add Photo or Video'}</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <input required type="text" placeholder="Title *" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm" />
          <select value={form.mediaType} onChange={(e) => setForm({ ...form, mediaType: e.target.value as 'photo' | 'video' })} className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white">
            <option value="photo">Photo</option>
            <option value="video">Video</option>
          </select>
          <input required type="text" placeholder="Album / Category *" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm" />
          <input type="date" aria-label="Event date" value={form.eventDate} onChange={(e) => setForm({ ...form, eventDate: e.target.value })} className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm tabular-nums" />
        </div>
        <AssetInput
          label={form.mediaType === 'video' ? 'Video Upload or YouTube URL' : 'Photo Upload or URL'}
          value={form.url}
          onChange={(url) => setForm({ ...form, url })}
          folder={form.mediaType === 'video' ? 'school-videos' : 'school-gallery'}
          kind={form.mediaType === 'video' ? 'video' : 'image'}
        />
        <input type="text" placeholder="Caption (optional)" value={form.caption} onChange={(e) => setForm({ ...form, caption: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm" />
        <div className="flex flex-wrap gap-6 text-sm text-school-navy">
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={form.consentConfirmed} onChange={(e) => setForm({ ...form, consentConfirmed: e.target.checked })} />
            Parent/Guardian consent confirmed (required to publish)
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={form.published} onChange={(e) => setForm({ ...form, published: e.target.checked })} />
            Publish
          </label>
        </div>
        <button type="submit" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-school-navy text-white text-sm font-semibold cursor-pointer"><Plus className="w-4 h-4" />Save Media</button>
      </form>

      <div className="bg-white border border-slate-200 rounded-2xl divide-y divide-slate-100">
        {gallery.length === 0 ? (
          <p className="p-8 text-center text-sm text-slate-500">No gallery media uploaded yet.</p>
        ) : (
          gallery.map((g) => (
            <div key={g.id} className="p-4 flex items-center justify-between gap-4">
              <div>
                <p className="text-xs text-slate-500">{g.mediaType.toUpperCase()} · {g.category} · {g.published && g.consentConfirmed ? 'Published' : 'Draft'}</p>
                <p className="font-display font-semibold text-school-navy">{g.title}</p>
              </div>
              <div className="flex items-center gap-3">
                <button type="button" onClick={() => setForm(g)} className="text-slate-600 hover:text-school-navy cursor-pointer" aria-label={`Edit ${g.title}`}><Pencil className="w-4 h-4" /></button>
                <button type="button" onClick={async () => { if (!window.confirm(`Delete "${g.title}"?`)) return; await runAdminWrite(async () => { await deleteGalleryItem(g.id); await onRefresh(); }, notify, 'Media item deleted.'); }} className="text-slate-400 hover:text-red-600 cursor-pointer" aria-label={`Delete ${g.title}`}><Trash2 className="w-4 h-4" /></button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export function AdminTeachersTab({
  teachers,
  settings,
  onRefresh,
  notify,
}: {
  teachers: Teacher[];
  settings: SchoolSettings;
  onRefresh: () => Promise<void>;
  notify: (msg: string) => void;
}) {
  const empty: Teacher = {
    id: '',
    name: '',
    role: '',
    qualification: '',
    experience: '',
    bio: '',
    photoUrl: '',
    sortOrder: teachers.length + 1,
    isVisible: true,
  };
  const formRef = useRef<HTMLFormElement | null>(null);
  const [form, setForm] = useState<Teacher>(empty);
  const [confirmDeletePrincipal, setConfirmDeletePrincipal] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const principalRecords = teachers.filter((t) => t.role.toLowerCase().includes('principal'));
  const hasPrincipalRecord = principalRecords.length > 0;
  const hasTrusteeRecord = teachers.some((t) => isTrusteeRole(t.role));
  const vikasRecord = teachers.find((t) => isTrusteeRole(t.role) && isPrimaryVikasRecord(t));
  const displayVikasName = vikasRecord?.name || CENTRE_HEAD_INFO.name;
  const displayVikasRole =
    !vikasRecord?.role?.trim() ||
    vikasRecord.role.trim().toLowerCase() === 'trustee' ||
    vikasRecord.role.toLowerCase().includes('head')
      ? 'Main Trustee'
      : vikasRecord.role;
  const displayVikasPhoto = vikasRecord?.photoUrl || CENTRE_HEAD_INFO.photoUrl;
  const demoRows = getAdminDemoTrusteesToShow(teachers);
  const visibleStaffRows = [...teachers, ...demoRows];
  const isDemoPlaceholder = (id: string) => demoRows.some((d) => d.id === id);

  const principalVisible = settings.showPrincipal !== false;
  const activePrincipal = principalRecords[0];
  const displayPrincipalName = activePrincipal?.name || PRINCIPAL_INFO.name;
  const displayPrincipalRole = activePrincipal?.role || PRINCIPAL_INFO.role;
  const displayPrincipalPhoto = activePrincipal?.photoUrl || PRINCIPAL_INFO.photoUrl;

  const openEditor = (target: Teacher) => {
    setForm(target);
    window.setTimeout(() => {
      formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 40);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const isPrincipalRole = form.role.toLowerCase().includes('principal');
    const ok = await runAdminWrite(
      async () => {
        await saveTeacher(buildDemoSlotMutation(form, 'save'));
        if (isPrincipalRole && settings.showPrincipal === false) {
          await saveSchoolSettings({ ...settings, showPrincipal: true });
        }
        await onRefresh();
      },
      notify,
      form.id ? 'Profile updated on the website.' : 'Profile added to the website.',
    );
    if (ok) {
      setForm({ ...empty, sortOrder: visibleStaffRows.length + 2 });
    }
  };

  const handleDeletePrincipalProfile = async () => {
    const ok = await runAdminWrite(
      async () => {
        for (const rec of principalRecords) {
          await deleteTeacher(rec.id);
        }
        await saveSchoolSettings({ ...settings, showPrincipal: false });
        await onRefresh();
      },
      notify,
      'Principal profile deleted and removed from the website.',
    );
    if (ok) {
      setConfirmDeletePrincipal(false);
      if (form.id && principalRecords.some((r) => r.id === form.id)) {
        setForm(empty);
      }
    }
  };

  const handleRestorePrincipalProfile = async () => {
    await runAdminWrite(
      async () => {
        await saveSchoolSettings({ ...settings, showPrincipal: true });
        await onRefresh();
      },
      notify,
      `Default Principal profile (${PRINCIPAL_INFO.name}) restored on the website.`,
    );
  };

  const handleToggleVisible = async (t: Teacher) => {
    const updated: Teacher = { ...t, isVisible: !t.isVisible };
    await runAdminWrite(
      async () => {
        await saveTeacher(isDemoPlaceholder(t.id) ? buildDemoSlotMutation(t, 'hide') : updated);
        await onRefresh();
      },
      notify,
      !t.isVisible ? `${t.name} is now visible on the website.` : `${t.name} is now hidden from the website.`,
    );
  };

  const handleLoadPrincipal = () => {
    openEditor({
      id: '',
      name: PRINCIPAL_INFO.name,
      role: PRINCIPAL_INFO.role,
      qualification: '',
      experience: '',
      bio: 'Leads daily classroom routines, activity-based learning, celebrations, and warm parent coordination at London Kids Preschool, Lohegaon.',
      photoUrl: PRINCIPAL_INFO.photoUrl,
      sortOrder: 1,
      isVisible: true,
    });
  };

  const handleStartAddTrustee = () => {
    openEditor({
      ...empty,
      role: 'Trustee',
      sortOrder: visibleStaffRows.length + 3,
      isVisible: true,
    });
  };

  const handleLoadDefaultTrustee = () => {
    openEditor(vikasRecord || buildDefaultVikasTeacher());
  };

  return (
    <div className="space-y-6">
      {/* Dedicated Principal Profile Card (Delete / Restore) */}
      <div
        className={`rounded-2xl border p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
          principalVisible
            ? 'bg-white border-slate-200'
            : 'bg-amber-50 border-amber-200'
        }`}
      >
        {principalVisible ? (
          <>
            <div className="flex items-center gap-4 min-w-0">
              <SafeImage
                src={displayPrincipalPhoto}
                alt={displayPrincipalName}
                className="w-14 h-14 rounded-full object-cover object-top border-2 border-lk-pink shrink-0"
              />
              <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-wider text-lk-pink-deep">
                  Principal Profile · Shown on Website
                </p>
                <p className="font-display text-lg font-bold text-school-navy truncate">
                  {displayPrincipalName}
                </p>
                <p className="text-xs text-slate-600 truncate">
                  {displayPrincipalRole}
                  {!hasPrincipalRecord ? ' (Default campus profile)' : ' (Custom profile)'}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {confirmDeletePrincipal ? (
                <>
                  <button
                    type="button"
                    onClick={handleDeletePrincipalProfile}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-red-600 text-white text-xs font-bold hover:bg-red-700 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Confirm Delete
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDeletePrincipal(false)}
                    className="px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-slate-700 text-xs font-semibold hover:bg-slate-50 cursor-pointer"
                  >
                    Cancel
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDeletePrincipal(true)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-bold hover:bg-red-100 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                  Delete Principal Profile
                </button>
              )}
            </div>
          </>
        ) : (
          <>
            <div className="min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-wider text-amber-800">
                Principal Profile Deleted
              </p>
              <p className="font-display text-base font-bold text-school-navy mt-0.5">
                No Principal profile is currently shown on the public website.
              </p>
              <p className="text-xs text-amber-900/80 mt-0.5">
                Add a new Principal using the form below, or restore the default profile anytime.
              </p>
            </div>
            <button
              type="button"
              onClick={handleRestorePrincipalProfile}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-school-navy text-white text-xs font-bold hover:opacity-90 cursor-pointer shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Restore Principal ({PRINCIPAL_INFO.name})
            </button>
          </>
        )}
      </div>

      {/* Dedicated Main Trustee Card (Vikas Mogadpalli) */}
      <div className="rounded-2xl border bg-white border-slate-200 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          <SafeImage
            src={displayVikasPhoto}
            alt={displayVikasName}
            className="w-14 h-14 rounded-full object-cover object-top border-2 border-lk-sky shrink-0"
          />
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-wider text-lk-sky-deep">
              Main Trustee · Shown on Website
            </p>
            <p className="font-display text-lg font-bold text-school-navy truncate">
              {displayVikasName}
            </p>
            <p className="text-xs text-slate-600 truncate">
              {displayVikasRole}
              {!vikasRecord ? ' (Default main trustee photo & profile)' : ' (Custom profile)'}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleLoadDefaultTrustee}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-lk-sky-soft border border-lk-sky text-lk-sky-deep text-xs font-bold hover:bg-lk-sky/25 cursor-pointer shrink-0"
        >
          <Pencil className="w-3.5 h-3.5" />
          Edit / Change Photo
        </button>
      </div>

      <form ref={formRef} onSubmit={handleSave} className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 scroll-mt-20">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-lg font-bold text-school-navy">
              {form.id ? `Edit ${form.role || 'Profile'}` : 'Add Trustee / Principal / Staff'}
            </h3>
            <p className="text-xs text-slate-600 mt-0.5">
              Add, update, hide, or remove Trustees, the Principal, and staff profiles shown on the website.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {!form.id && (
              <button
                type="button"
                onClick={handleStartAddTrustee}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-lk-sky-soft border border-lk-sky text-lk-sky-deep text-xs font-bold hover:bg-lk-sky/25 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Trustee
              </button>
            )}
            {!form.id && !hasTrusteeRecord && (
              <button
                type="button"
                onClick={handleLoadDefaultTrustee}
                className="px-3.5 py-1.5 rounded-xl bg-white border border-slate-300 text-school-navy text-xs font-semibold hover:bg-slate-50 cursor-pointer"
              >
                Load Main Trustee ({CENTRE_HEAD_INFO.name})
              </button>
            )}
            {!form.id && !hasPrincipalRecord && (
              <button
                type="button"
                onClick={handleLoadPrincipal}
                className="px-3.5 py-1.5 rounded-xl bg-lk-lavender-soft border border-lk-lavender text-lk-lavender-deep text-xs font-bold hover:bg-lk-lavender/20 cursor-pointer"
              >
                Load Principal ({PRINCIPAL_INFO.name})
              </button>
            )}
            {form.id && (
              <button
                type="button"
                onClick={() => setForm(empty)}
                className="text-xs font-semibold text-slate-600 hover:text-school-navy underline cursor-pointer"
              >
                Cancel Edit
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <input
            required
            type="text"
            placeholder="Full Name *"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
          />
          <input
            required
            type="text"
            placeholder="Role (e.g., Trustee, Principal, Educator) *"
            value={form.role}
            onChange={(e) => setForm({ ...form, role: e.target.value })}
            className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
          />
          <input
            type="number"
            min={1}
            placeholder="Display Order"
            value={form.sortOrder}
            onChange={(e) => setForm({ ...form, sortOrder: Number(e.target.value) || 1 })}
            className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm tabular-nums"
          />
          <input
            type="text"
            placeholder="Qualification"
            value={form.qualification}
            onChange={(e) => setForm({ ...form, qualification: e.target.value })}
            className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
          />
          <input
            type="text"
            placeholder="Experience"
            value={form.experience}
            onChange={(e) => setForm({ ...form, experience: e.target.value })}
            className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
          />
        </div>

        <textarea
          rows={2}
          placeholder="Short bio (optional)"
          value={form.bio}
          onChange={(e) => setForm({ ...form, bio: e.target.value })}
          className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
        />
        <AssetInput
          label="Photo (Upload or URL)"
          value={form.photoUrl}
          onChange={(url) => setForm({ ...form, photoUrl: url })}
          folder="teachers"
          kind="image"
        />
        <label className="inline-flex items-center gap-2 text-sm text-school-navy cursor-pointer">
          <input
            type="checkbox"
            checked={form.isVisible}
            onChange={(e) => setForm({ ...form, isVisible: e.target.checked })}
          />
          Visible on public website
        </label>
        <div>
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-school-navy text-white text-sm font-semibold cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            {form.id ? 'Update Staff Profile' : 'Save Staff Profile'}
          </button>
        </div>
      </form>

      <div className="bg-white border border-slate-200 rounded-2xl divide-y divide-slate-100">
        <div className="px-5 py-3.5 bg-slate-50 rounded-t-2xl flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-bold uppercase tracking-wider text-school-navy">
            Trustees &amp; Leadership Profiles ({visibleStaffRows.length})
          </p>
          <p className="text-xs text-slate-500">
            Click Edit to upload a photo &amp; update details — changes appear live on the website.
          </p>
        </div>
        {visibleStaffRows.length === 0 ? (
          <p className="p-8 text-center text-sm text-slate-500">
            No additional trustee or staff profiles added yet. Click “Add Trustee” above to add one.
          </p>
        ) : (
          visibleStaffRows.map((t, index) => {
            const isDemo = isDemoPlaceholder(t.id);
            return (
              <div key={t.id} className="p-4 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3.5 min-w-0">
                  {t.photoUrl ? (
                    <SafeImage
                      src={t.photoUrl}
                      alt={t.name}
                      className="w-12 h-12 rounded-full object-cover object-top border border-slate-200 shrink-0"
                      fallback={
                        <span className="w-12 h-12 rounded-full bg-lk-lavender-soft text-lk-lavender-deep font-display font-bold flex items-center justify-center shrink-0 border border-lk-lavender/40">
                          {(t.name || 'T').slice(0, 1).toUpperCase()}
                        </span>
                      }
                    />
                  ) : (
                    <span className="w-12 h-12 rounded-full bg-lk-lavender-soft text-lk-lavender-deep font-display font-bold flex items-center justify-center shrink-0 border border-lk-lavender/40">
                      {(t.name || 'T').slice(0, 1).toUpperCase()}
                    </span>
                  )}
                  <div className="min-w-0">
                    <p className="font-display font-semibold text-school-navy truncate">
                      {t.name}
                      {isDemo && (
                        <span className="ml-2 text-[11px] font-bold text-lk-saffron bg-lk-yellow-soft px-2 py-0.5 rounded-full">
                          Card #{index + 1} · Demo
                        </span>
                      )}
                      {!t.isVisible && (
                        <span className="ml-2 text-xs font-normal text-amber-700">(Hidden)</span>
                      )}
                    </p>
                    <p className="text-xs text-slate-500 truncate">
                      {t.role}
                      {t.qualification ? ` · ${t.qualification}` : ''}
                      {t.experience ? ` · ${t.experience}` : ''}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => openEditor(t)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-lk-yellow text-school-navy text-xs font-bold hover:bg-[#F7C23B] cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    {t.photoUrl ? 'Edit' : 'Add Photo / Edit'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleVisible(t)}
                    className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-school-navy hover:bg-slate-50 cursor-pointer"
                  >
                    {t.isVisible ? 'Hide' : 'Show'}
                  </button>
                  {confirmDeleteId === t.id ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={async () => {
                          const isLastPrincipal =
                            t.role.toLowerCase().includes('principal') &&
                            principalRecords.filter((r) => r.id !== t.id).length === 0;
                          await runAdminWrite(
                            async () => {
                              if (isDemo) {
                                await saveTeacher(buildDemoSlotMutation(t, 'delete'));
                              } else {
                                await deleteTeacher(t.id);
                              }
                              if (isLastPrincipal) {
                                await saveSchoolSettings({ ...settings, showPrincipal: false });
                              }
                              await onRefresh();
                            },
                            notify,
                            `${t.name} removed.`,
                          );
                          setConfirmDeleteId(null);
                        }}
                        className="px-2.5 py-1 rounded-lg bg-red-600 text-white text-xs font-bold hover:bg-red-700 cursor-pointer"
                      >
                        Confirm
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-2 py-1 rounded-lg border border-slate-300 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(t.id)}
                      className="text-slate-400 hover:text-red-600 cursor-pointer"
                      aria-label={`Delete ${t.name}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

export function AdminTestimonialsTab({
  testimonials,
  onRefresh,
  notify,
}: {
  testimonials: Testimonial[];
  onRefresh: () => Promise<void>;
  notify: (msg: string) => void;
}) {
  const empty: Testimonial = { id: '', parentName: '', childClass: '', quote: '', published: true };
  const [form, setForm] = useState<Testimonial>(empty);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await runAdminWrite(
      async () => {
        await saveTestimonial(form);
        await onRefresh();
      },
      notify,
      'Testimonial saved.',
    );
    if (ok) {
      setForm(empty);
    }
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleSave} className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <h3 className="font-display text-lg font-bold text-school-navy">Add Real Parent Testimonial</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input required type="text" placeholder="Parent Name *" value={form.parentName} onChange={(e) => setForm({ ...form, parentName: e.target.value })} className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm" />
          <input type="text" placeholder="Child’s Class (e.g., Nursery Parent)" value={form.childClass} onChange={(e) => setForm({ ...form, childClass: e.target.value })} className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm" />
        </div>
        <textarea required rows={3} placeholder="Parent feedback quote *" value={form.quote} onChange={(e) => setForm({ ...form, quote: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm" />
        <label className="inline-flex items-center gap-2 text-sm text-school-navy cursor-pointer"><input type="checkbox" checked={form.published} onChange={(e) => setForm({ ...form, published: e.target.checked })} />Published on Homepage</label>
        <div><button type="submit" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-school-navy text-white text-sm font-semibold cursor-pointer"><Plus className="w-4 h-4" />Save Testimonial</button></div>
      </form>
      <div className="bg-white border border-slate-200 rounded-2xl divide-y divide-slate-100">
        {testimonials.length === 0 ? <p className="p-8 text-center text-sm text-slate-500">No testimonials yet. The public homepage keeps this section hidden until real feedback is added.</p> : testimonials.map((t) => (
          <div key={t.id} className="p-4 flex items-center justify-between gap-4">
            <div><p className="font-display font-semibold text-school-navy">{t.parentName}</p><p className="text-xs text-slate-600 line-clamp-1">{t.quote}</p></div>
            <button type="button" onClick={async () => { if (!window.confirm('Delete testimonial?')) return; await runAdminWrite(async () => { await deleteTestimonial(t.id); await onRefresh(); }, notify, 'Testimonial deleted.'); }} className="text-slate-400 hover:text-red-600 cursor-pointer" aria-label="Delete testimonial"><Trash2 className="w-4 h-4" /></button>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminContactDetailsTab({
  profile,
  messages,
  onRefresh,
  notify,
}: {
  profile: SchoolProfile;
  messages: ContactMessage[];
  onRefresh: () => Promise<void>;
  notify: (msg: string) => void;
}) {
  const [form, setForm] = useState<SchoolProfile>(profile);
  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await runAdminWrite(
      async () => {
        await saveSchoolProfile(form);
        await onRefresh();
      },
      notify,
      'Contact details updated.',
    );
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleSave} className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <h3 className="font-display text-lg font-bold text-school-navy">Contact Details & Maps</h3>
        <textarea rows={2} required value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="Full address" className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm" />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input type="text" required value={form.contactNumber} onChange={(e) => setForm({ ...form, contactNumber: e.target.value })} placeholder="Contact Number" className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm" />
          <input type="text" value={form.admissionNumber} onChange={(e) => setForm({ ...form, admissionNumber: e.target.value })} placeholder="Admission Enquiry Number" className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm" />
          <input type="text" value={form.whatsappNumber} onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })} placeholder="WhatsApp Digits (e.g., 919011011320)" className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm" />
          <input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="Official Email" className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm" />
          <input type="url" value={form.mapsUrl} onChange={(e) => setForm({ ...form, mapsUrl: e.target.value })} placeholder="Google Maps Share Link" className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm" />
          <input type="url" value={form.mapsEmbedUrl} onChange={(e) => setForm({ ...form, mapsEmbedUrl: e.target.value })} placeholder="Google Maps Embed URL" className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm" />
        </div>
        <button type="submit" className="px-5 py-2.5 rounded-xl bg-school-navy text-white text-sm font-semibold cursor-pointer">Save Contact Details</button>
      </form>

      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="p-5 border-b border-slate-100"><h3 className="font-display text-lg font-bold text-school-navy">Contact Messages ({messages.length})</h3></div>
        {messages.length === 0 ? <p className="p-8 text-center text-sm text-slate-500">No contact messages received yet.</p> : (
          <div className="divide-y divide-slate-100">
            {messages.map((m) => (
              <div key={m.id} className="p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div>
                  <p className="text-xs text-slate-500 tabular-nums">{formatReadableDate(m.createdAt)} · {m.phone} · {m.email}</p>
                  <p className="font-semibold text-school-navy">{m.subject} — {m.name}</p>
                  <p className="text-sm text-slate-600 mt-1">{m.message}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <select
                    value={m.status}
                    onChange={async (e) => {
                      const nextStatus = e.target.value as ContactMessage['status'];
                      await runAdminWrite(
                        async () => {
                          await updateContactMessageStatus(m, nextStatus);
                          await onRefresh();
                        },
                        notify,
                        'Message status updated.',
                      );
                    }}
                    className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs bg-white"
                  >
                    <option value="New">New</option>
                    <option value="Replied">Replied</option>
                    <option value="Archived">Archived</option>
                  </select>
                  <button type="button" onClick={async () => { await runAdminWrite(async () => { await deleteContactMessage(m.id); await onRefresh(); }, notify, 'Message deleted.'); }} className="text-slate-400 hover:text-red-600 cursor-pointer" aria-label="Delete message"><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function AdminSocialLinksTab({
  links,
  onRefresh,
  notify,
}: {
  links: SocialLink[];
  onRefresh: () => Promise<void>;
  notify: (msg: string) => void;
}) {
  const empty: SocialLink = { id: '', platform: 'Facebook', label: '', url: '', isVisible: true, sortOrder: links.length + 1 };
  const [form, setForm] = useState<SocialLink>(empty);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await runAdminWrite(
      async () => {
        await saveSocialLink(form);
        await onRefresh();
      },
      notify,
      'Social link saved.',
    );
    if (ok) {
      setForm(empty);
    }
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleSave} className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="font-display text-lg font-bold text-school-navy">Social Media & Directory Links</h3>
            <p className="text-xs text-slate-600 mt-1">
              Manage YouTube, WhatsApp, Instagram, Official Website, and your branch Facebook page link.
            </p>
          </div>
          {form.id && (
            <button
              type="button"
              onClick={() => setForm(empty)}
              className="text-xs font-semibold text-slate-600 hover:text-school-navy underline cursor-pointer"
            >
              Cancel Edit
            </button>
          )}
        </div>

        <div className="p-3.5 rounded-xl bg-lk-sky-soft border border-lk-sky/60 text-xs text-school-navy">
          Default official Facebook page is set to{' '}
          <a
            href="https://www.facebook.com/p/LondonKids-Lohegaon-100092115633987/"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold underline text-lk-sky-deep break-all"
          >
            facebook.com/p/LondonKids-Lohegaon-100092115633987/
          </a>
          . You can update or add more social links below once connected with your authorized Google admin account.
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <select value={form.platform} onChange={(e) => setForm({ ...form, platform: e.target.value as SocialPlatform })} className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white">
            <option value="Facebook">Facebook</option>
            <option value="YouTube">YouTube</option>
            <option value="Instagram">Instagram</option>
            <option value="WhatsApp">WhatsApp</option>
            <option value="Website">Website</option>
          </select>
          <input required type="text" placeholder="Label (e.g., Facebook Page)" value={form.label} onChange={(e) => setForm({ ...form, label: e.target.value })} className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm" />
          <input required type="url" placeholder="https://..." value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm" />
        </div>
        <label className="inline-flex items-center gap-2 text-sm text-school-navy cursor-pointer">
          <input type="checkbox" checked={form.isVisible} onChange={(e) => setForm({ ...form, isVisible: e.target.checked })} />
          Visible on public website
        </label>
        <div>
          <button type="submit" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-school-navy text-white text-sm font-semibold cursor-pointer">
            <Plus className="w-4 h-4" />
            {form.id ? 'Update Link' : 'Save Link'}
          </button>
        </div>
      </form>
      <div className="bg-white border border-slate-200 rounded-2xl divide-y divide-slate-100">
        {links.map((l) => (
          <div key={l.id} className="p-4 flex items-center justify-between gap-4">
            <div className="min-w-0">
              <p className="font-display font-semibold text-school-navy">
                {l.label || l.platform}{' '}
                <span className="text-xs font-normal text-slate-500">
                  · {l.platform} {!l.isVisible && '(Hidden)'}
                </span>
              </p>
              <p className="text-xs text-slate-500 truncate">{l.url}</p>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <button type="button" onClick={() => setForm(l)} className="text-slate-500 hover:text-school-navy cursor-pointer" aria-label={`Edit ${l.label}`}>
                <Pencil className="w-4 h-4" />
              </button>
              <button type="button" onClick={async () => { await runAdminWrite(async () => { await deleteSocialLink(l.id); await onRefresh(); }, notify, 'Social link deleted.'); }} className="text-slate-400 hover:text-red-600 cursor-pointer" aria-label={`Delete ${l.label}`}>
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminSettingsTab({
  settings,
  onRefresh,
  notify,
}: {
  settings: SchoolSettings;
  onRefresh: () => Promise<void>;
  notify: (msg: string) => void;
}) {
  const [form, setForm] = useState<SchoolSettings>({
    ...settings,
    defaultTheme: settings.defaultTheme ?? 'navy',
    defaultLanguage: settings.defaultLanguage ?? 'en',
    showPrincipal: settings.showPrincipal !== false,
    showProspectusButton: settings.showProspectusButton !== false,
    showBookVisitButton: settings.showBookVisitButton !== false,
    showLanguageSwitcher: settings.showLanguageSwitcher !== false,
    showThemeSwitcher: settings.showThemeSwitcher !== false,
    showDarkModeToggle: settings.showDarkModeToggle !== false,
    showWelcomeSplash: settings.showWelcomeSplash !== false,
    showPrintableCalendar: settings.showPrintableCalendar !== false,
    showVideosSection: settings.showVideosSection !== false,
    showReviewsSection: settings.showReviewsSection !== false,
    showCampusMapSection: settings.showCampusMapSection !== false,
    showFaqSection: settings.showFaqSection !== false,
    visitSlots: settings.visitSlots ?? '9:30 AM, 10:30 AM, 11:30 AM, 12:30 PM',
  });
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await runAdminWrite(
        async () => {
          await saveSchoolSettings(form);
          await onRefresh();
        },
        notify,
        'Website settings & feature controls saved.',
      );
    } finally {
      setSaving(false);
    }
  };

  const toggleItems: { key: keyof SchoolSettings; label: string; desc: string }[] = [
    { key: 'showProspectusButton', label: 'Prospectus Download Button', desc: 'Show Download Prospectus on Hero, Welcome, CTA & Admissions' },
    { key: 'showBookVisitButton', label: 'Book Campus Visit Scheduler', desc: 'Show guided date & morning slot booking popup buttons' },
    { key: 'showLanguageSwitcher', label: 'Language Switcher (EN | हि | म)', desc: 'Show English / Hindi / Marathi switcher in top bar' },
    { key: 'showThemeSwitcher', label: 'Color Theme Switcher', desc: 'Allow visitors to pick from 5 school color palettes' },
    { key: 'showDarkModeToggle', label: 'Light / Dark Mode Toggle', desc: 'Show Sun / Moon toggle in top utility bar' },
    { key: 'showWelcomeSplash', label: 'Welcome Logo & Voice Splash', desc: 'Play logo splash and welcome announcement on entry' },
    { key: 'showPrintableCalendar', label: 'Printable Holiday Calendar', desc: 'Show Print / Save PDF button inside Holiday Calendar' },
    { key: 'showVideosSection', label: 'Campus Videos Section', desc: 'Display campus tour & celebration videos on Home page' },
    { key: 'showReviewsSection', label: 'Google / Justdial Reviews Showcase', desc: 'Display verified public listings card on Home page' },
    { key: 'showCampusMapSection', label: 'Interactive Campus Map Section', desc: 'Display Google Map showcase card on Home page' },
    { key: 'showFaqSection', label: 'Parent Quick Answers FAQ', desc: 'Display accordion FAQ section on Home page' },
    { key: 'showTestimonials', label: 'Parent Testimonials', desc: 'Show published parent quotes when available' },
    { key: 'showGallery', label: 'Photo & Video Gallery', desc: 'Show gallery content across the website' },
    { key: 'showHolidays', label: 'Holiday Calendar', desc: 'Enable monthly holiday calendar tab' },
    { key: 'showPrincipal', label: 'Principal Profile Display', desc: 'Display Principal profile card alongside Trustee' },
  ];

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <h3 className="font-display text-lg font-bold text-school-navy">Website SEO &amp; Branding</h3>
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-bold text-school-navy mb-1">Website Title (Google &amp; WhatsApp Share Preview)</label>
            <input type="text" required maxLength={120} value={form.siteTitle} onChange={(e) => setForm({ ...form, siteTitle: e.target.value })} placeholder="Site Title" className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-bold text-school-navy mb-1">Meta Description</label>
            <textarea rows={2} maxLength={300} value={form.metaDescription} onChange={(e) => setForm({ ...form, metaDescription: e.target.value })} placeholder="Meta description" className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-bold text-school-navy mb-1">Footer Copyright School Label</label>
            <input type="text" maxLength={300} value={form.footerNote} onChange={(e) => setForm({ ...form, footerNote: e.target.value })} placeholder="Footer note" className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm" />
          </div>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <h3 className="font-display text-lg font-bold text-school-navy">Defaults &amp; Campus Visit Slots</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-school-navy mb-1">Default Color Theme (New Visitors)</label>
            <select
              value={form.defaultTheme || 'navy'}
              onChange={(e) => setForm({ ...form, defaultTheme: e.target.value as SchoolSettings['defaultTheme'] })}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white"
            >
              <option value="navy">Royal Navy &amp; Gold</option>
              <option value="maroon">Heritage Maroon &amp; Saffron</option>
              <option value="sky">Bright Sky &amp; Coral</option>
              <option value="forest">Forest Green &amp; Marigold</option>
              <option value="plum">Royal Plum &amp; Amber</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-school-navy mb-1">Default Website Language</label>
            <select
              value={form.defaultLanguage || 'en'}
              onChange={(e) => setForm({ ...form, defaultLanguage: e.target.value as SchoolSettings['defaultLanguage'] })}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white"
            >
              <option value="en">English (EN)</option>
              <option value="hi">हिन्दी (Hindi)</option>
              <option value="mr">मराठी (Marathi)</option>
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-bold text-school-navy mb-1">Campus Visit Time Slots (comma-separated)</label>
            <input
              type="text"
              maxLength={200}
              value={form.visitSlots || ''}
              onChange={(e) => setForm({ ...form, visitSlots: e.target.value })}
              placeholder="9:30 AM, 10:30 AM, 11:30 AM, 12:30 PM"
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
            />
          </div>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <div>
          <h3 className="font-display text-lg font-bold text-school-navy">Feature Controls (Show / Hide Website Features)</h3>
          <p className="text-xs text-slate-600 mt-0.5">Turn any website feature or homepage section on or off instantly.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {toggleItems.map((item) => {
            const checked = Boolean(form[item.key]);
            return (
              <label
                key={item.key}
                className="flex items-start gap-3 p-3.5 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={(e) => setForm({ ...form, [item.key]: e.target.checked })}
                  className="mt-1 shrink-0"
                />
                <span className="min-w-0">
                  <span className="block text-sm font-bold text-school-navy">{item.label}</span>
                  <span className="block text-xs text-slate-500 mt-0.5">{item.desc}</span>
                </span>
              </label>
            );
          })}
        </div>
        <div className="pt-2">
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 rounded-xl bg-school-navy text-white text-sm font-semibold cursor-pointer disabled:opacity-60"
          >
            {saving ? 'Saving Settings...' : 'Save All Website Settings'}
          </button>
        </div>
      </div>
    </form>
  );
}
