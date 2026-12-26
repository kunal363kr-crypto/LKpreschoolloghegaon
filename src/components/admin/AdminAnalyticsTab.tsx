import { useMemo, useState } from 'react';
import {
  BarChart3,
  Download,
  Eye,
  FileText,
  CalendarDays,
  MessageCircle,
  Phone,
  MapPin,
  Users,
  TrendingUp,
  Printer,
  CheckCircle2,
  ClipboardList,
} from 'lucide-react';
import type { AdminAllData } from '../../services/schoolService';
import {
  buildLastNDaysAnalytics,
  computeEnquiryStats,
  computeMessageStats,
  sumAnalyticsTotals,
} from '../../utils/analytics';

interface AdminAnalyticsTabProps {
  data: AdminAllData;
}

const STATUS_META: { key: 'New' | 'Contacted' | 'Follow-up' | 'Admitted' | 'Rejected'; color: string; bg: string }[] = [
  { key: 'New', color: 'bg-sky-500', bg: 'bg-sky-50 text-sky-900 border-sky-200' },
  { key: 'Contacted', color: 'bg-amber-500', bg: 'bg-amber-50 text-amber-900 border-amber-200' },
  { key: 'Follow-up', color: 'bg-violet-500', bg: 'bg-violet-50 text-violet-900 border-violet-200' },
  { key: 'Admitted', color: 'bg-emerald-500', bg: 'bg-emerald-50 text-emerald-900 border-emerald-200' },
  { key: 'Rejected', color: 'bg-rose-400', bg: 'bg-rose-50 text-rose-900 border-rose-200' },
];

export function AdminAnalyticsTab({ data }: AdminAnalyticsTabProps) {
  const [rangeDays, setRangeDays] = useState<7 | 14 | 30>(14);

  const series = useMemo(
    () => buildLastNDaysAnalytics(data.analytics, rangeDays),
    [data.analytics, rangeDays],
  );
  const totals = useMemo(() => sumAnalyticsTotals(series), [series]);
  const enquiryStats = useMemo(() => computeEnquiryStats(data.enquiries), [data.enquiries]);
  const messageStats = useMemo(() => computeMessageStats(data.contactMessages), [data.contactMessages]);

  const maxViews = Math.max(1, ...series.map((d) => d.pageViews));
  const maxClassCount = Math.max(1, ...Object.values(enquiryStats.byClass), 1);

  const totalInteractions =
    totals.prospectusOpens +
    totals.visitModalOpens +
    totals.whatsappClicks +
    totals.callClicks +
    totals.mapClicks;

  const publishedEvents = data.events.filter((e) => e.published).length;
  const activeNotices = data.notices.filter((n) => n.published && !n.archived).length;
  const publishedPhotos = data.gallery.filter((g) => g.published && g.mediaType === 'photo').length;
  const publishedVideos = data.gallery.filter((g) => g.published && g.mediaType === 'video').length;

  const handleExportCsv = () => {
    const header = [
      'Date',
      'Page Views',
      'Prospectus Opens',
      'Prospectus Prints',
      'Visit Scheduler Opens',
      'WhatsApp Clicks',
      'Call Clicks',
      'Map Clicks',
      'Enquiry Submits',
    ].join(',');
    const rows = series.map((r) =>
      [
        r.date,
        r.pageViews,
        r.prospectusOpens,
        r.prospectusPrints,
        r.visitModalOpens,
        r.whatsappClicks,
        r.callClicks,
        r.mapClicks,
        r.enquirySubmits,
      ].join(','),
    );
    const csv = [header, ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `london-kids-analytics-last-${rangeDays}d.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header & Range Switcher */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-lk-sky-deep inline-flex items-center gap-1.5">
            <BarChart3 className="w-4 h-4" aria-hidden="true" />
            Live Insights (No Fake Numbers)
          </p>
          <h2 className="font-display text-xl font-bold text-school-navy mt-0.5">
            Website &amp; Admissions Analytics
          </h2>
          <p className="text-xs text-slate-600 mt-1">
            Counts are aggregated daily in real time from visitor actions and saved enquiries.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div className="inline-flex rounded-xl border border-slate-200 p-0.5 bg-slate-50" role="group" aria-label="Analytics range">
            {([7, 14, 30] as const).map((days) => (
              <button
                key={days}
                type="button"
                onClick={() => setRangeDays(days)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                  rangeDays === days
                    ? 'bg-school-navy text-white shadow-xs'
                    : 'text-slate-600 hover:text-school-navy'
                }`}
              >
                {days}D
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-xs font-bold text-school-navy hover:bg-slate-50 cursor-pointer whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            Export CSV
          </button>
        </div>
      </div>

      {/* Top KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: `Page Views (${rangeDays}d)`, value: totals.pageViews, icon: Eye, tone: 'bg-sky-50 border-sky-200 text-sky-900' },
          { label: 'Total Interactions', value: totalInteractions, icon: TrendingUp, tone: 'bg-amber-50 border-amber-200 text-amber-900' },
          { label: 'Admission Enquiries', value: enquiryStats.total, icon: ClipboardList, tone: 'bg-emerald-50 border-emerald-200 text-emerald-900' },
          { label: 'Conversion Rate', value: `${enquiryStats.conversionRate}%`, icon: CheckCircle2, tone: 'bg-violet-50 border-violet-200 text-violet-900' },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className={`rounded-2xl border p-5 ${card.tone}`}>
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold opacity-80">{card.label}</p>
                <Icon className="w-4 h-4 opacity-70 shrink-0" aria-hidden="true" />
              </div>
              <p className="font-display text-3xl font-extrabold tabular-nums mt-2">{card.value}</p>
            </div>
          );
        })}
      </div>

      {/* Daily Traffic Bar Chart */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-lg font-bold text-school-navy">
              Daily Page Views (Last {rangeDays} Days)
            </h3>
            <p className="text-xs text-slate-500">One view counted per page per visitor session.</p>
          </div>
          <span className="text-xs font-bold text-school-navy tabular-nums">
            Total: {totals.pageViews}
          </span>
        </div>

        <div className="h-48 flex items-end gap-1.5 sm:gap-2 pt-4 pb-1 px-1 overflow-x-auto">
          {series.map((day) => {
            const pct = Math.max(day.pageViews > 0 ? 8 : 2, Math.round((day.pageViews / maxViews) * 100));
            const shortDate = day.date.slice(5);
            return (
              <div
                key={day.date}
                className="flex-1 min-w-[18px] h-full flex flex-col items-center justify-end gap-1 group"
                title={`${day.date}: ${day.pageViews} views`}
              >
                <span className="text-[10px] font-bold text-slate-600 tabular-nums opacity-0 group-hover:opacity-100 transition-opacity">
                  {day.pageViews}
                </span>
                <div
                  className={`w-full rounded-t-md transition-all ${
                    day.pageViews > 0 ? 'bg-school-navy group-hover:bg-lk-saffron' : 'bg-slate-200'
                  }`}
                  style={{ height: `${pct}%` }}
                />
                <span className="text-[9px] text-slate-500 tabular-nums whitespace-nowrap">
                  {rangeDays <= 14 || Number(shortDate.slice(3)) % 2 === 1 ? shortDate : ''}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Action Breakdown + Admissions Funnel */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4">
          <h3 className="font-display text-lg font-bold text-school-navy">
            Parent Actions ({rangeDays} Days)
          </h3>
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: 'Prospectus Opens', value: totals.prospectusOpens, icon: FileText, tone: 'text-amber-700 bg-amber-50' },
              { label: 'Prospectus Prints/PDF', value: totals.prospectusPrints, icon: Printer, tone: 'text-orange-700 bg-orange-50' },
              { label: 'Campus Visit Opens', value: totals.visitModalOpens, icon: CalendarDays, tone: 'text-sky-700 bg-sky-50' },
              { label: 'WhatsApp Clicks', value: totals.whatsappClicks, icon: MessageCircle, tone: 'text-emerald-700 bg-emerald-50' },
              { label: 'Call Button Clicks', value: totals.callClicks, icon: Phone, tone: 'text-indigo-700 bg-indigo-50' },
              { label: 'Google Map Clicks', value: totals.mapClicks, icon: MapPin, tone: 'text-pink-700 bg-pink-50' },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.label} className="rounded-xl border border-slate-200 p-3.5 flex items-center gap-3">
                  <span className={`w-9 h-9 rounded-xl inline-flex items-center justify-center shrink-0 ${item.tone}`}>
                    <Icon className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="font-display text-xl font-extrabold text-school-navy tabular-nums leading-none">
                      {item.value}
                    </p>
                    <p className="text-[11px] text-slate-600 mt-1 truncate">{item.label}</p>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
            <span>Scheduled Campus Visits (Saved): <strong className="text-school-navy tabular-nums">{messageStats.campusVisits}</strong></span>
            <span>General Messages: <strong className="text-school-navy tabular-nums">{messageStats.generalMessages}</strong></span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-5">
          <div>
            <h3 className="font-display text-lg font-bold text-school-navy">Admissions Pipeline</h3>
            <p className="text-xs text-slate-500">All-time enquiries by follow-up status.</p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {STATUS_META.map((s) => (
              <div key={s.key} className={`rounded-xl border p-3 ${s.bg}`}>
                <p className="text-[11px] font-bold opacity-80">{s.key}</p>
                <p className="font-display text-2xl font-extrabold tabular-nums mt-0.5">
                  {enquiryStats.byStatus[s.key]}
                </p>
              </div>
            ))}
          </div>

          <div className="space-y-2.5 pt-2 border-t border-slate-100">
            <p className="text-xs font-bold text-school-navy uppercase tracking-wider">Demand by Class</p>
            {Object.keys(enquiryStats.byClass).length === 0 ? (
              <p className="text-xs text-slate-500">No enquiries submitted yet.</p>
            ) : (
              Object.entries(enquiryStats.byClass)
                .sort((a, b) => b[1] - a[1])
                .map(([cls, count]) => (
                  <div key={cls} className="space-y-1">
                    <div className="flex justify-between text-xs font-semibold text-school-navy">
                      <span>{cls}</span>
                      <span className="tabular-nums">{count}</span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-lk-saffron"
                        style={{ width: `${Math.max(8, Math.round((count / maxClassCount) * 100))}%` }}
                      />
                    </div>
                  </div>
                ))
            )}
          </div>
        </div>
      </div>

      {/* Content Health Summary */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6">
        <div className="flex items-center gap-2 mb-4">
          <Users className="w-4 h-4 text-school-navy" aria-hidden="true" />
          <h3 className="font-display text-lg font-bold text-school-navy">Website Content Summary</h3>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-center">
          {[
            { label: 'Programs', value: data.classes.length },
            { label: 'Facilities', value: data.facilities.length },
            { label: 'Events', value: publishedEvents },
            { label: 'Active Notices', value: activeNotices },
            { label: 'Photos / Videos', value: `${publishedPhotos} / ${publishedVideos}` },
            { label: 'Reviews', value: data.testimonials.filter((t) => t.published).length },
          ].map((item) => (
            <div key={item.label} className="rounded-xl bg-slate-50 border border-slate-200 p-3">
              <p className="font-display text-xl font-extrabold text-school-navy tabular-nums">{item.value}</p>
              <p className="text-[11px] font-medium text-slate-600 mt-0.5">{item.label}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
