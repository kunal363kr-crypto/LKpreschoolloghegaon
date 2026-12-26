import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildEnquiriesCsv,
  buildWhatsAppLink,
  computeSubmissionFingerprint,
  escapeCsvCell,
  generateEnquiryId,
  normalizeAssetUrl,
  sanitizeExternalUrl,
  validateAdmissionForm,
  validateContactForm,
} from './validation';

test('validateAdmissionForm rejects empty required fields', () => {
  const result = validateAdmissionForm({
    parentName: '',
    childName: '',
    childDob: '',
    classApplying: '',
    phone: '123',
    whatsapp: '',
    email: 'bad-email',
    residentialArea: '',
    message: '',
  }, '2026-12-24');

  assert.equal(result.valid, false);
  assert.ok(result.errors.parentName);
  assert.ok(result.errors.childName);
  assert.ok(result.errors.childDob);
  assert.ok(result.errors.classApplying);
  assert.ok(result.errors.phone);
  assert.ok(result.errors.whatsapp);
  assert.ok(result.errors.email);
  assert.ok(result.errors.residentialArea);
});

test('validateAdmissionForm accepts valid enquiry and blocks future DOB', () => {
  const valid = validateAdmissionForm({
    parentName: 'Priya Deshmukh',
    childName: 'Aarav Deshmukh',
    childDob: '2023-05-10',
    classApplying: 'Nursery',
    phone: '+91 9011011320',
    whatsapp: '9011011320',
    email: 'priya@example.com',
    residentialArea: 'Lohegaon, Pune',
    message: 'Looking for morning batch details.',
  }, '2026-12-24');
  assert.equal(valid.valid, true);

  const future = validateAdmissionForm({
    parentName: 'Priya Deshmukh',
    childName: 'Aarav Deshmukh',
    childDob: '2027-01-01',
    classApplying: 'Nursery',
    phone: '9011011320',
    whatsapp: '9011011320',
    email: 'priya@example.com',
    residentialArea: 'Lohegaon, Pune',
    message: '',
  }, '2026-12-24');
  assert.equal(future.valid, false);
  assert.ok(future.errors.childDob);
});

test('validateContactForm enforces message length and valid email', () => {
  const bad = validateContactForm({
    name: 'A',
    phone: '999',
    email: 'invalid',
    subject: '',
    message: 'Hi',
  });
  assert.equal(bad.valid, false);

  const good = validateContactForm({
    name: 'Rahul Patil',
    phone: '9876543210',
    email: 'rahul@example.com',
    subject: 'Campus Visit',
    message: 'Would like to schedule a visit tomorrow.',
  });
  assert.equal(good.valid, true);
});

test('generateEnquiryId matches LKP-YYYY-XXXXXX pattern', () => {
  const id = generateEnquiryId(2026, 'ab12cd');
  assert.equal(id, 'LKP-2026-AB12CD');
  const randomId = generateEnquiryId(2026);
  assert.match(randomId, /^LKP-2026-[A-Z0-9]{6}$/);
});

test('computeSubmissionFingerprint normalizes phone and child name', () => {
  const fp1 = computeSubmissionFingerprint({
    phone: '+91 90110 11320',
    childName: ' Aarav  Sharma ',
    classApplying: 'Playgroup',
    dateKey: '2026-12-24',
  });
  const fp2 = computeSubmissionFingerprint({
    phone: '9011011320',
    childName: 'aarav sharma',
    classApplying: 'playgroup',
    dateKey: '2026-12-24',
  });
  assert.equal(fp1, fp2);
});

test('sanitizeExternalUrl blocks javascript and data URLs', () => {
  assert.equal(sanitizeExternalUrl('javascript:alert(1)'), '');
  assert.equal(sanitizeExternalUrl('data:text/html,<script>alert(1)</script>'), '');
  assert.equal(sanitizeExternalUrl('https://youtube.com/@londonkidslohegaonpune'), 'https://youtube.com/@londonkidslohegaonpune');
  assert.equal(sanitizeExternalUrl('/admissions'), '/admissions');
});

test('normalizeAssetUrl converts Google Drive share links safely and blocks unsafe schemes', () => {
  assert.equal(
    normalizeAssetUrl('https://drive.google.com/file/d/1AbCdEfGhIjKlMnOpQrStUvWxYz/view?usp=sharing', 'image'),
    'https://lh3.googleusercontent.com/d/1AbCdEfGhIjKlMnOpQrStUvWxYz',
  );
  assert.equal(
    normalizeAssetUrl('https://drive.google.com/open?id=1AbCdEfGhIjKlMnOpQrStUvWxYz', 'image'),
    'https://lh3.googleusercontent.com/d/1AbCdEfGhIjKlMnOpQrStUvWxYz',
  );
  assert.equal(
    normalizeAssetUrl('https://drive.google.com/file/d/1AbCdEfGhIjKlMnOpQrStUvWxYz/view', 'pdf'),
    'https://drive.google.com/uc?export=download&id=1AbCdEfGhIjKlMnOpQrStUvWxYz',
  );
  assert.equal(normalizeAssetUrl('javascript:alert(1)', 'image'), '');
  assert.equal(normalizeAssetUrl('/assets/aistudio/logo.png', 'image'), '/assets/aistudio/logo.png');
});

test('CSV export escapes quotes, newlines, and formula prefixes', () => {
  assert.equal(escapeCsvCell('=SUM(A1:A2)'), "'=SUM(A1:A2)");
  assert.equal(escapeCsvCell('Hello, "World"'), '"Hello, ""World"""');
  const csv = buildEnquiriesCsv([
    {
      id: '1',
      enquiryId: 'LKP-2026-ABC123',
      parentName: 'Test Parent',
      childName: 'Test Child',
      childDob: '2023-01-01',
      classApplying: 'Playgroup',
      phone: '9011011320',
      whatsapp: '9011011320',
      email: 'parent@example.com',
      residentialArea: 'Lohegaon',
      message: 'Line 1\nLine 2',
      status: 'New',
      internalNotes: '',
      submissionFingerprint: 'fp',
      createdAt: '2026-12-24T10:00:00Z',
      updatedAt: '2026-12-24T10:00:00Z',
    },
  ]);
  assert.ok(csv.includes('LKP-2026-ABC123'));
  assert.ok(csv.includes('Line 1 Line 2'));
});

test('buildWhatsAppLink normalizes 10-digit Indian phone numbers', () => {
  const link = buildWhatsAppLink('9011011320', 'Hello London Kids');
  assert.equal(link, 'https://wa.me/919011011320?text=Hello%20London%20Kids');
});
