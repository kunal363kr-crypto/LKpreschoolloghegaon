import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildLastNDaysAnalytics,
  computeEnquiryStats,
  computeHitSummary,
  computeMessageStats,
  getRouteAnalyticsKey,
  parseVisitSlots,
  sumAnalyticsTotals,
} from './analytics';
import type { AdmissionEnquiry, ContactMessage, DailyAnalytics } from '../types/school';

describe('analytics helpers', () => {
  it('fills missing days chronologically and preserves values', () => {
    const sample: DailyAnalytics[] = [
      {
        date: '2026-12-25',
        pageViews: 12,
        uniqueVisitors: 7,
        prospectusOpens: 4,
        prospectusPrints: 2,
        visitModalOpens: 3,
        whatsappClicks: 5,
        callClicks: 1,
        mapClicks: 2,
        enquirySubmits: 1,
        scholarshipClicks: 3,
        pvHome: 8,
        pvAdmissions: 4,
      },
    ];
    const series = buildLastNDaysAnalytics(sample, 3, '2026-12-25');
    assert.equal(series.length, 3);
    assert.equal(series[0].date, '2026-12-23');
    assert.equal(series[0].pageViews, 0);
    assert.equal(series[2].date, '2026-12-25');
    assert.equal(series[2].pageViews, 12);
    const totals = sumAnalyticsTotals(series);
    assert.equal(totals.pageViews, 12);
    assert.equal(totals.uniqueVisitors, 7);
    assert.equal(totals.scholarshipClicks, 3);
    assert.equal(totals.pvHome, 8);
    assert.equal(totals.whatsappClicks, 5);
  });

  it('computes hit summary across all-time, today, 7d, and 30d', () => {
    const sample: DailyAnalytics[] = [
      { date: '2026-11-01', pageViews: 50, uniqueVisitors: 30, prospectusOpens: 0, prospectusPrints: 0, visitModalOpens: 0, whatsappClicks: 0, callClicks: 0, mapClicks: 0, enquirySubmits: 0 },
      { date: '2026-12-20', pageViews: 10, uniqueVisitors: 6, prospectusOpens: 0, prospectusPrints: 0, visitModalOpens: 0, whatsappClicks: 0, callClicks: 0, mapClicks: 0, enquirySubmits: 0 },
      { date: '2026-12-26', pageViews: 5, uniqueVisitors: 3, prospectusOpens: 0, prospectusPrints: 0, visitModalOpens: 0, whatsappClicks: 0, callClicks: 0, mapClicks: 0, enquirySubmits: 0 },
    ];
    const summary = computeHitSummary(sample, '2026-12-26');
    assert.equal(summary.allTimeHits, 65);
    assert.equal(summary.allTimeUniqueVisitors, 39);
    assert.equal(summary.todayHits, 5);
    assert.equal(summary.last7Hits, 15);
    assert.equal(summary.last30Hits, 15);
    assert.equal(summary.activeDays, 3);
  });

  it('maps public routes to analytics metric keys', () => {
    assert.equal(getRouteAnalyticsKey('/'), 'pvHome');
    assert.equal(getRouteAnalyticsKey('/admissions'), 'pvAdmissions');
    assert.equal(getRouteAnalyticsKey('/admin'), null);
  });

  it('computes enquiry funnel and conversion rate', () => {
    const enquiries = [
      { status: 'New', classApplying: 'Playgroup' },
      { status: 'Admitted', classApplying: 'Nursery' },
      { status: 'Admitted', classApplying: 'Playgroup' },
      { status: 'Contacted', classApplying: 'Junior Kindergarten' },
    ] as AdmissionEnquiry[];
    const stats = computeEnquiryStats(enquiries);
    assert.equal(stats.total, 4);
    assert.equal(stats.admitted, 2);
    assert.equal(stats.conversionRate, 50);
    assert.equal(stats.byClass.Playgroup, 2);
  });

  it('separates campus visits from general messages', () => {
    const messages = [
      { subject: 'Campus Visit: 2026-12-26 (10:30 AM)', status: 'New' },
      { subject: 'Fee question', status: 'Replied' },
      { subject: 'Campus Visit: 2026-12-27 (11:30 AM)', status: 'New' },
    ] as ContactMessage[];
    const stats = computeMessageStats(messages);
    assert.equal(stats.campusVisits, 2);
    assert.equal(stats.generalMessages, 1);
    assert.equal(stats.newCount, 2);
  });

  it('parses custom visit slots with fallback', () => {
    assert.deepEqual(parseVisitSlots('9:00 AM, 11:00 AM'), ['9:00 AM', '11:00 AM']);
    assert.deepEqual(parseVisitSlots(''), ['9:30 AM', '10:30 AM', '11:30 AM', '12:30 PM']);
  });
});
