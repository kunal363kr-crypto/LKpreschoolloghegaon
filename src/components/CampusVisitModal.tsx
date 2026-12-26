import React, { useEffect, useState } from 'react';
import { CalendarDays, Clock, X, CheckCircle2, MessageCircle, MapPin } from 'lucide-react';
import type { PublicSiteData } from '../types/school';
import { submitContactMessage } from '../services/schoolService';
import { buildWhatsAppLink, normalizePhoneDigits } from '../utils/validation';
import { parseVisitSlots } from '../utils/analytics';

interface CampusVisitModalProps {
  open: boolean;
  onClose: () => void;
  data: PublicSiteData;
}

function getNextWeekdayIso(): string {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  while (date.getDay() === 0) {
    date.setDate(date.getDate() + 1);
  }
  return date.toISOString().slice(0, 10);
}

export function CampusVisitModal({ open, onClose, data }: CampusVisitModalProps) {
  const { profile, classes, settings } = data;
  const timeSlots = parseVisitSlots(settings?.visitSlots);
  const minDate = new Date().toISOString().slice(0, 10);

  const [visitDate, setVisitDate] = useState<string>(getNextWeekdayIso);
  const [slot, setSlot] = useState<string>(timeSlots[1] || timeSlots[0]);
  const [parentName, setParentName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [childName, setChildName] = useState('');
  const [classInterest, setClassInterest] = useState(classes[0]?.name || 'Playgroup');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [booked, setBooked] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const digits = normalizePhoneDigits(phone);
    if (parentName.trim().length < 2) {
      setError('Please enter your name.');
      return;
    }
    if (digits.length < 10 || digits.length > 13) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (!visitDate) {
      setError('Please choose a preferred visit date.');
      return;
    }
    const chosenDay = new Date(`${visitDate}T00:00:00`).getDay();
    if (chosenDay === 0) {
      setError('Campus visits are available Monday to Saturday. Please choose another date.');
      return;
    }
    const safeEmail = email.trim() || 'parent-visit@londonkidslohegaon.in';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(safeEmail)) {
      setError('Please enter a valid email address or leave it blank.');
      return;
    }

    setSubmitting(true);
    try {
      const subject = `Campus Visit: ${visitDate} (${slot})`;
      const message = [
        `Preferred Visit Date: ${visitDate}`,
        `Time Slot: ${slot}`,
        `Child Name: ${childName.trim() || 'Not provided'}`,
        `Program Interested: ${classInterest}`,
        notes.trim() ? `Notes: ${notes.trim()}` : '',
      ]
        .filter(Boolean)
        .join('\n');

      await submitContactMessage({
        name: parentName.trim(),
        phone: phone.trim(),
        email: safeEmail,
        subject,
        message,
      });
      setBooked(true);
    } catch (err) {
      console.error(err);
      setError('Could not save your visit request right now. Please call us or confirm on WhatsApp.');
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappUrl = buildWhatsAppLink(
    profile.whatsappNumber || profile.admissionNumber,
    `Hello ${profile.schoolName}, I would like to confirm my Campus Visit on ${visitDate} at ${slot}. Parent: ${parentName || ''}${childName ? `, Child: ${childName}` : ''} (${classInterest}).`,
  );

  const resetAndClose = () => {
    setBooked(false);
    setError('');
    setNotes('');
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Book a Campus Visit"
      className="fixed inset-0 z-[90] bg-slate-950/65 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
      onClick={resetAndClose}
    >
      <div
        className="w-full max-w-lg bg-white rounded-3xl border-2 border-lk-yellow/80 shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 bg-navy-school text-white flex items-center justify-between gap-3 shrink-0">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-widest text-lk-yellow">
              Guided Campus Tour
            </p>
            <h2 className="font-display text-lg font-extrabold">Book a Campus Visit</h2>
          </div>
          <button
            type="button"
            onClick={resetAndClose}
            aria-label="Close visit scheduler"
            className="w-9 h-9 rounded-xl bg-white/15 hover:bg-white/25 text-white inline-flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-y-auto p-6">
          {booked ? (
            <div className="text-center space-y-4 py-4">
              <div className="w-14 h-14 rounded-2xl bg-lk-mint-soft text-lk-mint-deep inline-flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8" aria-hidden="true" />
              </div>
              <h3 className="font-display text-2xl font-extrabold text-school-navy">
                Visit Request Saved!
              </h3>
              <p className="text-sm text-school-navy/80 leading-relaxed">
                Our school office has received your campus visit request. You can also send a quick confirmation on WhatsApp for faster response.
              </p>
              <div className="rounded-2xl bg-lk-cream border border-lk-border p-4 text-sm text-school-navy space-y-1.5 text-left">
                <p className="flex items-center gap-2 font-bold">
                  <CalendarDays className="w-4 h-4 text-lk-saffron shrink-0" aria-hidden="true" />
                  Date: <span className="tabular-nums">{visitDate}</span>
                </p>
                <p className="flex items-center gap-2 font-bold">
                  <Clock className="w-4 h-4 text-lk-sky-deep shrink-0" aria-hidden="true" />
                  Slot: <span className="tabular-nums">{slot}</span>
                </p>
                <p className="flex items-start gap-2 text-xs text-school-navy/75 pt-1">
                  <MapPin className="w-4 h-4 text-lk-pink-deep shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{profile.address}</span>
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#1EBE57] text-white text-sm font-extrabold hover:brightness-110 transition"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  Confirm on WhatsApp
                </a>
                <button
                  type="button"
                  onClick={resetAndClose}
                  className="px-4 py-3 rounded-xl border border-lk-border text-sm font-bold text-school-navy hover:bg-lk-cream cursor-pointer"
                >
                  Done
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <p role="alert" className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-700">
                  {error}
                </p>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="visit-date" className="block text-xs font-bold text-school-navy mb-1">
                    Preferred Date (Mon–Sat) *
                  </label>
                  <input
                    id="visit-date"
                    type="date"
                    min={minDate}
                    required
                    value={visitDate}
                    onChange={(e) => setVisitDate(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-lk-border text-sm tabular-nums bg-white text-school-navy focus:outline-none focus:ring-2 focus:ring-lk-sky"
                  />
                </div>
                <div>
                  <label htmlFor="visit-class" className="block text-xs font-bold text-school-navy mb-1">
                    Class Interested In
                  </label>
                  <select
                    id="visit-class"
                    value={classInterest}
                    onChange={(e) => setClassInterest(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-lk-border text-sm bg-white text-school-navy focus:outline-none focus:ring-2 focus:ring-lk-sky"
                  >
                    {classes.map((cls) => (
                      <option key={cls.id} value={cls.name}>
                        {cls.name} ({cls.ageGroup})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <p className="text-xs font-bold text-school-navy mb-1.5">Preferred Morning Slot *</p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {timeSlots.map((item) => {
                    const active = slot === item;
                    return (
                      <button
                        key={item}
                        type="button"
                        onClick={() => setSlot(item)}
                        className={`py-2 px-2 rounded-xl text-xs font-extrabold border transition-colors cursor-pointer tabular-nums ${
                          active
                            ? 'bg-lk-yellow text-school-navy border-lk-yellow shadow-xs'
                            : 'bg-lk-cream text-school-navy/80 border-lk-border hover:bg-lk-yellow-soft'
                        }`}
                      >
                        {item}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="visit-parent" className="block text-xs font-bold text-school-navy mb-1">
                    Parent Name *
                  </label>
                  <input
                    id="visit-parent"
                    type="text"
                    required
                    value={parentName}
                    onChange={(e) => setParentName(e.target.value)}
                    placeholder="Your full name"
                    className="w-full px-3 py-2.5 rounded-xl border border-lk-border text-sm bg-white text-school-navy focus:outline-none focus:ring-2 focus:ring-lk-sky"
                  />
                </div>
                <div>
                  <label htmlFor="visit-phone" className="block text-xs font-bold text-school-navy mb-1">
                    Mobile Number *
                  </label>
                  <input
                    id="visit-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98XXXXXXXX"
                    className="w-full px-3 py-2.5 rounded-xl border border-lk-border text-sm tabular-nums bg-white text-school-navy focus:outline-none focus:ring-2 focus:ring-lk-sky"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="visit-child" className="block text-xs font-bold text-school-navy mb-1">
                    Child’s Name (optional)
                  </label>
                  <input
                    id="visit-child"
                    type="text"
                    value={childName}
                    onChange={(e) => setChildName(e.target.value)}
                    placeholder="Child’s name"
                    className="w-full px-3 py-2.5 rounded-xl border border-lk-border text-sm bg-white text-school-navy focus:outline-none focus:ring-2 focus:ring-lk-sky"
                  />
                </div>
                <div>
                  <label htmlFor="visit-email" className="block text-xs font-bold text-school-navy mb-1">
                    Email (optional)
                  </label>
                  <input
                    id="visit-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="parent@example.com"
                    className="w-full px-3 py-2.5 rounded-xl border border-lk-border text-sm bg-white text-school-navy focus:outline-none focus:ring-2 focus:ring-lk-sky"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="visit-notes" className="block text-xs font-bold text-school-navy mb-1">
                  Questions / Notes (optional)
                </label>
                <input
                  id="visit-notes"
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Anything you'd like to see during your tour"
                  className="w-full px-3 py-2.5 rounded-xl border border-lk-border text-sm bg-white text-school-navy focus:outline-none focus:ring-2 focus:ring-lk-sky"
                />
              </div>

              <div className="pt-2 flex flex-col sm:flex-row gap-2.5">
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 py-3 px-5 rounded-xl text-sm font-extrabold school-btn-gold cursor-pointer disabled:opacity-60"
                >
                  {submitting ? 'Booking Visit...' : 'Confirm Campus Visit'}
                </button>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 py-3 px-4 rounded-xl bg-lk-mint-soft border border-lk-mint/50 text-lk-mint-deep text-xs font-extrabold whitespace-nowrap"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  Book on WhatsApp
                </a>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
