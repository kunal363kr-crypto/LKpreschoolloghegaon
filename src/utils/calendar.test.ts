import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildMonthGrid,
  filterPublishedEvents,
  isNoticeVisiblePublicly,
  sortNoticesForDisplay,
} from './calendar';
import type { Holiday, SchoolEvent, SchoolNotice } from '../types/school';

test('buildMonthGrid aligns dates and maps multi-day holidays and published events', () => {
  const holidays: Holiday[] = [
    {
      id: 'h1',
      title: 'Winter Break',
      date: '2026-12-25',
      endDate: '2026-12-27',
      type: 'Holiday',
      description: 'School closed for winter break',
    },
  ];
  const events: SchoolEvent[] = [
    {
      id: 'e1',
      title: 'Annual Sports Morning',
      category: 'Sports Day',
      eventDate: '2026-12-18',
      eventTime: '9:30 AM',
      venue: 'Outdoor Play Area',
      description: 'Fun races and parent games.',
      bannerUrl: '',
      status: 'upcoming',
      featured: true,
      published: true,
      publishAt: '',
    },
    {
      id: 'e2',
      title: 'Draft Event',
      category: 'Festivals',
      eventDate: '2026-12-18',
      eventTime: '',
      venue: 'Campus',
      description: 'Should not appear publicly.',
      bannerUrl: '',
      status: 'upcoming',
      featured: false,
      published: false,
      publishAt: '',
    },
  ];

  const cells = buildMonthGrid(2026, 11, holidays, events);
  assert.ok(cells.length === 35 || cells.length === 42);

  const dec26 = cells.find((c) => c.isoDate === '2026-12-26');
  assert.ok(dec26);
  assert.equal(dec26.holidays.length, 1);
  assert.equal(dec26.holidays[0].title, 'Winter Break');

  const dec18 = cells.find((c) => c.isoDate === '2026-12-18');
  assert.ok(dec18);
  assert.equal(dec18.events.length, 1);
  assert.equal(dec18.events[0].title, 'Annual Sports Morning');
});

test('isNoticeVisiblePublicly hides drafts, archived, future, and expired notices', () => {
  const base: SchoolNotice = {
    id: 'n1',
    title: 'Holiday Notice',
    category: 'Holiday Notice',
    description: 'Closed tomorrow',
    publishDate: '2026-12-20',
    expiryDate: '2026-12-30',
    attachmentUrl: '',
    attachmentName: '',
    imageUrl: '',
    isImportant: true,
    isPinned: false,
    published: true,
    archived: false,
  };

  assert.equal(isNoticeVisiblePublicly(base, '2026-12-24'), true);
  assert.equal(isNoticeVisiblePublicly({ ...base, published: false }, '2026-12-24'), false);
  assert.equal(isNoticeVisiblePublicly({ ...base, archived: true }, '2026-12-24'), false);
  assert.equal(isNoticeVisiblePublicly({ ...base, expiryDate: '2026-12-22' }, '2026-12-24'), false);
  assert.equal(isNoticeVisiblePublicly({ ...base, publishDate: '2026-12-26' }, '2026-12-24'), false);
});

test('sortNoticesForDisplay places pinned first, then important, then newest date', () => {
  const notices: SchoolNotice[] = [
    {
      id: '1',
      title: 'Regular New',
      category: 'General Announcement',
      description: 'desc',
      publishDate: '2026-12-24',
      expiryDate: '',
      attachmentUrl: '',
      attachmentName: '',
      imageUrl: '',
      isImportant: false,
      isPinned: false,
      published: true,
      archived: false,
    },
    {
      id: '2',
      title: 'Important Old',
      category: 'Important Announcement',
      description: 'desc',
      publishDate: '2026-12-10',
      expiryDate: '',
      attachmentUrl: '',
      attachmentName: '',
      imageUrl: '',
      isImportant: true,
      isPinned: false,
      published: true,
      archived: false,
    },
    {
      id: '3',
      title: 'Pinned Notice',
      category: 'Admission Notice',
      description: 'desc',
      publishDate: '2026-12-01',
      expiryDate: '',
      attachmentUrl: '',
      attachmentName: '',
      imageUrl: '',
      isImportant: false,
      isPinned: true,
      published: true,
      archived: false,
    },
  ];
  const sorted = sortNoticesForDisplay(notices);
  assert.deepEqual(sorted.map((n) => n.id), ['3', '2', '1']);
});

test('filterPublishedEvents respects publishAt schedule and sorts by date', () => {
  const events: SchoolEvent[] = [
    {
      id: 'later',
      title: 'Later Event',
      category: 'Festivals',
      eventDate: '2027-01-15',
      eventTime: '',
      venue: 'Campus',
      description: 'd',
      bannerUrl: '',
      status: 'upcoming',
      featured: false,
      published: true,
      publishAt: '',
    },
    {
      id: 'scheduled-future',
      title: 'Hidden Scheduled Event',
      category: 'Festivals',
      eventDate: '2027-01-01',
      eventTime: '',
      venue: 'Campus',
      description: 'd',
      bannerUrl: '',
      status: 'upcoming',
      featured: false,
      published: true,
      publishAt: '2026-12-28',
    },
    {
      id: 'soon',
      title: 'Soon Event',
      category: 'Festivals',
      eventDate: '2026-12-26',
      eventTime: '',
      venue: 'Campus',
      description: 'd',
      bannerUrl: '',
      status: 'upcoming',
      featured: false,
      published: true,
      publishAt: '2026-12-20',
    },
  ];

  const result = filterPublishedEvents(events, '2026-12-24');
  assert.deepEqual(result.map((e) => e.id), ['soon', 'later']);
});
