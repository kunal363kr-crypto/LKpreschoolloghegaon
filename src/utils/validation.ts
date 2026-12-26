import type { AdmissionEnquiry, ContactMessage } from '../types/school';

export interface ValidationResult<T = Record<string, string>> {
  valid: boolean;
  errors: T;
}

export interface AdmissionFormInput {
  parentName: string;
  childName: string;
  childDob: string;
  classApplying: string;
  phone: string;
  whatsapp: string;
  email: string;
  residentialArea: string;
  message: string;
}

export interface ContactFormInput {
  name: string;
  phone: string;
  email: string;
  subject: string;
  message: string;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_DIGITS_RE = /^[0-9]{10,13}$/;
const SAFE_URL_PROTOCOLS = new Set(['http:', 'https:', 'mailto:', 'tel:']);

export function normalizePhoneDigits(raw: string): string {
  return raw.replace(/[^0-9]/g, '');
}

export function sanitizeExternalUrl(raw: string | undefined | null): string {
  const value = (raw ?? '').trim();
  if (!value) return '';
  if (value.startsWith('/')) return value;
  try {
    const parsed = new URL(value);
    if (SAFE_URL_PROTOCOLS.has(parsed.protocol)) {
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
}

export function normalizeAssetUrl(raw: string | undefined | null, kind: 'image' | 'pdf' | 'video'): string {
  const safe = sanitizeExternalUrl(raw);
  if (!safe || safe.startsWith('/')) return safe;
  try {
    const parsed = new URL(safe);
    const host = parsed.hostname.toLowerCase();
    if (host === 'drive.google.com') {
      const fileMatch = parsed.pathname.match(/^\/file\/d\/([A-Za-z0-9_-]{10,})/);
      const idParam = parsed.searchParams.get('id');
      const fileId = fileMatch?.[1] || (idParam && /^[A-Za-z0-9_-]{10,}$/.test(idParam) ? idParam : '');
      if (fileId) {
        if (kind === 'image') {
          return `https://lh3.googleusercontent.com/d/${fileId}`;
        }
        if (kind === 'pdf') {
          return `https://drive.google.com/uc?export=download&id=${fileId}`;
        }
      }
    }
    return safe;
  } catch {
    return safe;
  }
}

export function isValidImageUploadFile(file: { type: string; size: number }, maxBytes = 5 * 1024 * 1024): string | null {
  const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml'];
  if (!allowed.includes(file.type)) {
    return 'Please upload a JPEG, PNG, WebP, or SVG image.';
  }
  if (file.size > maxBytes) {
    return `Image size must be under ${Math.round(maxBytes / (1024 * 1024))} MB.`;
  }
  return null;
}

export function isValidPdfUploadFile(file: { type: string; size: number }, maxBytes = 10 * 1024 * 1024): string | null {
  if (file.type !== 'application/pdf') {
    return 'Please upload a valid PDF document.';
  }
  if (file.size > maxBytes) {
    return `PDF size must be under ${Math.round(maxBytes / (1024 * 1024))} MB.`;
  }
  return null;
}

export function validateAdmissionForm(input: AdmissionFormInput, todayIso = new Date().toISOString().slice(0, 10)): ValidationResult {
  const errors: Record<string, string> = {};

  if (!input.parentName || input.parentName.trim().length < 2) {
    errors.parentName = 'Please enter parent or guardian name.';
  } else if (input.parentName.trim().length > 120) {
    errors.parentName = 'Name must be 120 characters or fewer.';
  }

  if (!input.childName || input.childName.trim().length < 2) {
    errors.childName = "Please enter the child's name.";
  } else if (input.childName.trim().length > 120) {
    errors.childName = "Child's name must be 120 characters or fewer.";
  }

  if (!input.childDob || !/^\d{4}-\d{2}-\d{2}$/.test(input.childDob)) {
    errors.childDob = "Please select the child's date of birth.";
  } else if (input.childDob > todayIso) {
    errors.childDob = 'Date of birth cannot be in the future.';
  }

  if (!input.classApplying || input.classApplying.trim().length < 2) {
    errors.classApplying = 'Please choose a class to apply for.';
  }

  const phoneDigits = normalizePhoneDigits(input.phone);
  if (!PHONE_DIGITS_RE.test(phoneDigits)) {
    errors.phone = 'Enter a valid 10-digit contact number.';
  }

  const whatsappDigits = normalizePhoneDigits(input.whatsapp);
  if (!PHONE_DIGITS_RE.test(whatsappDigits)) {
    errors.whatsapp = 'Enter a valid 10-digit WhatsApp number.';
  }

  if (!input.email || !EMAIL_RE.test(input.email.trim())) {
    errors.email = 'Enter a valid email address.';
  }

  if (!input.residentialArea || input.residentialArea.trim().length < 2) {
    errors.residentialArea = 'Please enter your residential area.';
  } else if (input.residentialArea.trim().length > 160) {
    errors.residentialArea = 'Residential area must be 160 characters or fewer.';
  }

  if (input.message && input.message.length > 1200) {
    errors.message = 'Additional message must be 1,200 characters or fewer.';
  }

  return { valid: Object.keys(errors).length === 0, errors };
}

export function validateContactForm(input: ContactFormInput): ValidationResult {
  const errors: Record<string, string> = {};

  if (!input.name || input.name.trim().length < 2) {
    errors.name = 'Please enter your name.';
  }
  const phoneDigits = normalizePhoneDigits(input.phone);
  if (!PHONE_DIGITS_RE.test(phoneDigits)) {
    errors.phone = 'Enter a valid contact number.';
  }
  if (!input.email || !EMAIL_RE.test(input.email.trim())) {
    errors.email = 'Enter a valid email address.';
  }
  if (!input.subject || input.subject.trim().length < 2) {
    errors.subject = 'Please add a short subject.';
  }
  if (!input.message || input.message.trim().length < 5) {
    errors.message = 'Please enter your message (at least 5 characters).';
  } else if (input.message.length > 1500) {
    errors.message = 'Message must be 1,500 characters or fewer.';
  }

  return { valid: Object.keys(errors).length === 0, errors };
}

export function generateEnquiryId(year = new Date().getFullYear(), randomSeed?: string): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  if (randomSeed && randomSeed.length >= 6) {
    suffix = randomSeed.toUpperCase().replace(/[^A-Z0-9]/g, 'X').slice(0, 6);
  } else if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    const bytes = new Uint8Array(6);
    crypto.getRandomValues(bytes);
    for (let i = 0; i < 6; i++) {
      suffix += alphabet[bytes[i] % alphabet.length];
    }
  } else {
    for (let i = 0; i < 6; i++) {
      suffix += alphabet[Math.floor(Math.random() * alphabet.length)];
    }
  }
  return `LKP-${year}-${suffix}`;
}

export function computeSubmissionFingerprint(input: {
  phone: string;
  childName: string;
  classApplying: string;
  dateKey?: string;
}): string {
  const day = input.dateKey ?? new Date().toISOString().slice(0, 10);
  const phone = normalizePhoneDigits(input.phone).slice(-10);
  const child = input.childName.trim().toLowerCase().replace(/\s+/g, '-').slice(0, 40);
  const cls = input.classApplying.trim().toLowerCase().replace(/\s+/g, '-').slice(0, 30);
  return `${day}::${phone}::${child}::${cls}`;
}

export function escapeCsvCell(value: unknown): string {
  const raw = String(value ?? '');
  // Guard spreadsheet formula injection (=, +, -, @) while keeping phone numbers cleanly formatted
  const trimmed = raw.replace(/\r?\n/g, ' ');
  const neutralized = /^[=@\t\r]/.test(trimmed) ? `'${trimmed}` : trimmed;
  if (/[",]/.test(neutralized)) {
    return `"${neutralized.replace(/"/g, '""')}"`;
  }
  return neutralized;
}

export function buildEnquiriesCsv(enquiries: AdmissionEnquiry[]): string {
  const headers = [
    'Enquiry ID',
    'Submitted At',
    'Status',
    'Parent Name',
    'Child Name',
    'Child DOB',
    'Class Applying',
    'Contact Number',
    'WhatsApp Number',
    'Email',
    'Residential Area',
    'Message',
    'Internal Notes',
  ];

  const rows = enquiries.map((item) =>
    [
      item.enquiryId,
      item.createdAt,
      item.status,
      item.parentName,
      item.childName,
      item.childDob,
      item.classApplying,
      item.phone,
      item.whatsapp,
      item.email,
      item.residentialArea,
      item.message,
      item.internalNotes,
    ]
      .map(escapeCsvCell)
      .join(','),
  );

  return [headers.map(escapeCsvCell).join(','), ...rows].join('\n');
}

export function buildWhatsAppLink(phone: string, text: string): string {
  const digits = normalizePhoneDigits(phone);
  const normalized = digits.length === 10 ? `91${digits}` : digits;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(text)}`;
}

export function validateContactStatusTransition(status: ContactMessage['status']): boolean {
  return status === 'New' || status === 'Replied' || status === 'Archived';
}
