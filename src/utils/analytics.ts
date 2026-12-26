import type { AdmissionEnquiry, ContactMessage, DailyAnalytics } from '../types/school';

export function getTodayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

export function buildLastNDaysAnalytics(
  records: DailyAnalytics[],
  days = 14,
  todayIso = getTodayIsoDate(),
): DailyAnalytics[] {
  const map = new Map<string, DailyAnalytics>();
  for (const r of records) {
    if (r?.date) map.set(r.date, r);
  }

  const [y, m, d] = todayIso.split('-').map(Number);
  const out: DailyAnalytics[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const dt = new Date(Date.UTC(y, m - 1, d - i));
    const date = dt.toISOString().slice(0, 10);
    const existing = map.get(date);
    out.push({
      date,
      pageViews: existing?.pageViews ?? 0,
      prospectusOpens: existing?.prospectusOpens ?? 0,
      prospectusPrints: existing?.prospectusPrints ?? 0,
      visitModalOpens: existing?.visitModalOpens ?? 0,
      whatsappClicks: existing?.whatsappClicks ?? 0,
      callClicks: existing?.callClicks ?? 0,
      mapClicks: existing?.mapClicks ?? 0,
      enquirySubmits: existing?.enquirySubmits ?? 0,
      updatedAt: existing?.updatedAt,
    });
  }
  return out;
}

export function sumAnalyticsTotals(records: DailyAnalytics[]) {
  return records.reduce(
    (acc, r) => ({
      pageViews: acc.pageViews + (r.pageViews || 0),
      prospectusOpens: acc.prospectusOpens + (r.prospectusOpens || 0),
      prospectusPrints: acc.prospectusPrints + (r.prospectusPrints || 0),
      visitModalOpens: acc.visitModalOpens + (r.visitModalOpens || 0),
      whatsappClicks: acc.whatsappClicks + (r.whatsappClicks || 0),
      callClicks: acc.callClicks + (r.callClicks || 0),
      mapClicks: acc.mapClicks + (r.mapClicks || 0),
      enquirySubmits: acc.enquirySubmits + (r.enquirySubmits || 0),
    }),
    {
      pageViews: 0,
      prospectusOpens: 0,
      prospectusPrints: 0,
      visitModalOpens: 0,
      whatsappClicks: 0,
      callClicks: 0,
      mapClicks: 0,
      enquirySubmits: 0,
    },
  );
}

export function computeEnquiryStats(enquiries: AdmissionEnquiry[]) {
  const byStatus: Record<AdmissionEnquiry['status'], number> = {
    New: 0,
    Contacted: 0,
    'Follow-up': 0,
    Admitted: 0,
    Rejected: 0,
  };
  const byClass: Record<string, number> = {};
  for (const e of enquiries) {
    byStatus[e.status] = (byStatus[e.status] || 0) + 1;
    const cls = (e.classApplying || 'Unspecified').trim();
    byClass[cls] = (byClass[cls] || 0) + 1;
  }
  const total = enquiries.length;
  const admitted = byStatus.Admitted;
  const conversionRate = total > 0 ? Math.round((admitted / total) * 100) : 0;
  return { total, byStatus, byClass, admitted, conversionRate };
}

export function computeMessageStats(messages: ContactMessage[]) {
  let campusVisits = 0;
  let generalMessages = 0;
  let newCount = 0;
  for (const m of messages) {
    if (m.subject.toLowerCase().startsWith('campus visit')) {
      campusVisits += 1;
    } else {
      generalMessages += 1;
    }
    if (m.status === 'New') newCount += 1;
  }
  return { total: messages.length, campusVisits, generalMessages, newCount };
}

export function parseVisitSlots(raw?: string): string[] {
  const fallback = ['9:30 AM', '10:30 AM', '11:30 AM', '12:30 PM'];
  if (!raw || !raw.trim()) return fallback;
  const parts = raw
    .split(',')
    .map((s) => s.trim())
    .filter((s) => s.length >= 2 && s.length <= 24)
    .slice(0, 8);
  return parts.length > 0 ? parts : fallback;
}
