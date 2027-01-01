import { useMemo, useState } from 'react';
import {
  Award,
  BarChart3,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Download,
  Eye,
  FileText,
  Globe,
  MapPin,
  MessageCircle,
  Phone,
  Printer,
  TrendingUp,
  UserCheck,
  Users,
} from 'lucide-react';
import type { AdminAllData } from '../../services/schoolService';
import {
  ROUTE_ANALYTICS_META,
  buildLastNDaysAnalytics,
  computeEnquiryStats,
  computeHitSummary,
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

type RangeOption = 7 | 14 | 30 | 90 | 'all';

export function AdminAnalyticsTab({ data }: AdminAnalyticsTabProps) {
  const [range, setRange] = useState<RangeOption>(30);

  const hitSummary = useMemo(() => computeHitSummary(data.analytics), [data.analytics]);
  const liveTotalHits = Math.max(hitSummary.allTimeHits, data.publicStats?.totalHits ?? 0);
  const liveUniqueVisitors = Math.max(hitSummary.allTimeUniqueVisitors, data.publicStats?.uniqueVisitors ?? 0);
  const series = useMemo(() => {
    if (range === 'all') {
      const sorted = [...data.analytics].sort((a, b) => a.date.localeCompare(b.date));
      return sorted.length > 0 ? sorted : buildLastNDaysAnalytics([], 14);
    }
    return buildLastNDaysAnalytics(data.analytics, range);
  }, [data.analytics, range]);
  const rangeLabel = range === 'all' ? 'All Time' : `${range}D`;

  const totals = useMemo(() => sumAnalyticsTotals(series), [series]);
  const enquiryStats = useMemo(() => computeEnquiryStats(data.enquiries), [data.enquiries]);
  const messageStats = useMemo(() => computeMessageStats(data.contactMessages), [data.contactMessages]);

  const maxViews = Math.max(1, ...series.map((d) => d.pageViews));
  const maxClassCount = Math.max(1, ...Object.values(enquiryStats.byClass), 1);

  const pageBreakdown = useMemo(() => {
    const items = ROUTE_ANALYTICS_META.map((m) => ({
      label: m.label,
      route: m.route,
      hits: Number((totals as Record<string, number>)[m.key] ?? 0),
    }));
    const trackedTotal = items.reduce((sum, i) => sum + i.hits, 0);
    return {
      items: items.sort((a, b) => b.hits - a.hits),
      trackedTotal,
      max: Math.max(1, ...items.map((i) => i.hits)),
    };
  }, [totals]);

  const totalInteractions =
    totals.prospectusOpens +
    totals.prospectusPrints +
    totals.visitModalOpens +
    totals.whatsappClicks +
    totals.callClicks +
    totals.mapClicks +
    totals.scholarshipClicks;

  const publishedEvents = data.events.filter((e) => e.published).length;
  const activeNotices = data.notices.filter((n) => n.published && !n.archived).length;
  const publishedPhotos = data.gallery.filter((g) => g.published && g.mediaType === 'photo').length;
  const publishedVideos = data.gallery.filter((g) => g.published && g.mediaType === 'video').length;

  const handleExportCsv = () => {
    const header = [
      'Date',
      'Total Hits',
      'Unique Visitors',
      'Prospectus Opens',
      'Prospectus Prints',
      'Visit Scheduler Opens',
      'WhatsApp Clicks',
      'Call Clicks',
      'Map Clicks',
      'Scholarship Clicks',
      'Enquiry Submits',
      'Home Hits',
      'Admissions Hits',
      'Programs Hits',
      'About Hits',
      'Facilities Hits',
      'Activities Hits',
      'Gallery Hits',
      'Events Hits',
      'Contact Hits',
    ].join(',');
    const rows = series.map((r) =>
      [
        r.date,
        r.pageViews,
        r.uniqueVisitors ?? 0,
        r.prospectusOpens,
        r.prospectusPrints,
        r.visitModalOpens,
        r.whatsappClicks,
        r.callClicks,
        r.mapClicks,
        r.scholarshipClicks ?? 0,
        r.enquirySubmits,
        r.pvHome ?? 0,
        r.pvAdmissions ?? 0,
        r.pvPrograms ?? 0,
        r.pvAbout ?? 0,
        r.pvFacilities ?? 0,
        r.pvActivities ?? 0,
        r.pvGallery ?? 0,
        r.pvEvents ?? 0,
        r.pvContact ?? 0,
      ].join(','),
    );
    const csv = [header, ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `london-kids-analytics-${range === 'all' ? 'all-time' : `last-${range}d`}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Live All-Time Hit Counter Banner */}
      <div className="rounded-2xl bg-school-navy text-white p-5 sm:p-6 shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-lk-yellow inline-flex items-center gap-1.5">
              <BarChart3 className="w-4 h-4" aria-hidden="true" />
              Live Website Hit Counter &amp; Analytics
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold tabular-nums mt-1">
              {liveTotalHits.toLocaleString('en-IN')}
              <span className="text-sm font-semibold text-white/75 ml-2">All-Time Total Hits</span>
            </h2>
            <p className="text-xs text-white/75 mt-1">
              Real-time daily visitor hits, unique browsers, page popularity, scholarship interest, and admission enquiries.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div className="inline-flex rounded-xl border border-white/20 p-0.5 bg-white/10" role="group" aria-label="Analytics range">
              {([7, 14, 30, 90, 'all'] as const).map((opt) => (
                <button
                  key={String(opt)}
                  type="button"
                  onClick={() => setRange(opt)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                    range === opt
                      ? 'bg-lk-yellow text-school-navy shadow-xs'
                      : 'text-white/80 hover:text-white'
                  }`}
                >
                  {opt === 'all' ? 'All' : `${opt}D`}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-white/25 bg-white/10 text-xs font-bold text-white hover:bg-white/20 cursor-pointer whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              Export CSV
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-white/15">
          {[
            { label: "Today's Hits", value: hitSummary.todayHits },
            { label: 'Last 7 Days Hits', value: hitSummary.last7Hits },
            { label: 'Last 30 Days Hits', value: hitSummary.last30Hits },
            { label: 'All-Time Unique Visitors', value: liveUniqueVisitors },
          ].map((item) => (
            <div key={item.label} className="rounded-xl bg-white/10 border border-white/15 p-3">
              <p className="text-[11px] text-white/75 font-medium">{item.label}</p>
              <p className="font-display text-2xl font-extrabold tabular-nums mt-0.5">
                {item.value.toLocaleString('en-IN')}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Top KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3.5">
        {[
          { label: `Hits (${rangeLabel})`, value: totals.pageViews, icon: Eye, tone: 'bg-sky-50 border-sky-200 text-sky-900' },
          { label: `Unique (${rangeLabel})`, value: totals.uniqueVisitors, icon: UserCheck, tone: 'bg-indigo-50 border-indigo-200 text-indigo-900' },
          { label: 'Interactions', value: totalInteractions, icon: TrendingUp, tone: 'bg-amber-50 border-amber-200 text-amber-900' },
          { label: 'Scholarship Clicks', value: totals.scholarshipClicks, icon: Award, tone: 'bg-pink-50 border-pink-200 text-pink-900' },
          { label: 'Enquiries', value: enquiryStats.total, icon: ClipboardList, tone: 'bg-emerald-50 border-emerald-200 text-emerald-900' },
          { label: 'Conversion Rate', value: `${enquiryStats.conversionRate}%`, icon: CheckCircle2, tone: 'bg-violet-50 border-violet-200 text-violet-900' },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className={`rounded-2xl border p-4 ${card.tone}`}>
              <div className="flex items-center justify-between gap-2">
                <p className="text-[11px] font-semibold opacity-80 truncate">{card.label}</p>
                <Icon className="w-4 h-4 opacity-70 shrink-0" aria-hidden="true" />
              </div>
              <p className="font-display text-2xl sm:text-3xl font-extrabold tabular-nums mt-1.5">{card.value}</p>
            </div>
          );
        })}
      </div>

      {/* Daily Traffic Bar Chart */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-lg font-bold text-school-navy">
              Daily Website Hits &amp; Unique Visitors ({rangeLabel})
            </h3>
            <p className="text-xs text-slate-500">
              Navy bars show total page hits; yellow dots/bars show unique daily browsers.
            </p>
          </div>
          <span className="text-xs font-bold text-school-navy tabular-nums">
            {totals.pageViews.toLocaleString('en-IN')} hits · {totals.uniqueVisitors.toLocaleString('en-IN')} unique
          </span>
        </div>

        <div className="h-52 flex items-end gap-1.5 sm:gap-2 pt-4 pb-1 px-1 overflow-x-auto">
          {series.map((day) => {
            const pct = Math.max(day.pageViews > 0 ? 8 : 2, Math.round((day.pageViews / maxViews) * 100));
            const uv = day.uniqueVisitors ?? 0;
            const uvPct = uv > 0 ? Math.max(6, Math.round((uv / maxViews) * 100)) : 0;
            const shortDate = day.date.slice(5);
            const showLabel = series.length <= 16 || Number(shortDate.slice(3)) % Math.ceil(series.length / 15) === 0;
            return (
              <div
                key={day.date}
                className="flex-1 min-w-[16px] h-full flex flex-col items-center justify-end gap-1 group"
                title={`${day.date}: ${day.pageViews} hits, ${uv} unique visitors`}
              >
                <span className="text-[10px] font-bold text-slate-600 tabular-nums opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                  {day.pageViews}
                </span>
                <div className="w-full h-full flex items-end justify-center gap-0.5">
                  <div
                    className={`w-full rounded-t-md transition-all ${
                      day.pageViews > 0 ? 'bg-school-navy group-hover:bg-lk-saffron' : 'bg-slate-200'
                    }`}
                    style={{ height: `${pct}%` }}
                  />
                  {uv > 0 && (
                    <div
                      className="w-1.5 shrink-0 rounded-t-sm bg-lk-yellow"
                      style={{ height: `${uvPct}%` }}
                    />
                  )}
                </div>
                <span className="text-[9px] text-slate-500 tabular-nums whitespace-nowrap">
                  {showLabel ? shortDate : ''}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Page-by-Page Breakdown + Action Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-lg font-bold text-school-navy">Most Visited Pages ({rangeLabel})</h3>
              <p className="text-xs text-slate-500">Per-page hit breakdown across your public website.</p>
            </div>
            <span className="text-xs font-semibold text-slate-500 tabular-nums">
              {pageBreakdown.trackedTotal} tracked
            </span>
          </div>

          <div className="space-y-3">
            {pageBreakdown.items.map((item) => {
              const pct = pageBreakdown.trackedTotal > 0 ? Math.round((item.hits / pageBreakdown.trackedTotal) * 100) : 0;
              const barPct = item.hits > 0 ? Math.max(6, Math.round((item.hits / pageBreakdown.max) * 100)) : 0;
              return (
                <div key={item.route} className="space-y-1">
                  <div className="flex items-center justify-between text-xs gap-2">
                    <span className="font-semibold text-school-navy truncate">
                      {item.label}{' '}
                      <span className="font-mono text-[10px] text-slate-400 font-normal">{item.route}</span>
                    </span>
                    <span className="tabular-nums font-bold text-school-navy shrink-0">
                      {item.hits} <span className="text-slate-400 font-normal">({pct}%)</span>
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-lk-sky-deep transition-all"
                      style={{ width: `${barPct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4">
          <h3 className="font-display text-lg font-bold text-school-navy">
            Parent Actions ({rangeLabel})
          </h3>
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: 'Prospectus Opens', value: totals.prospectusOpens, icon: FileText, tone: 'text-amber-700 bg-amber-50' },
              { label: 'Prospectus Prints/PDF', value: totals.prospectusPrints, icon: Printer, tone: 'text-orange-700 bg-orange-50' },
              { label: 'Campus Visit Opens', value: totals.visitModalOpens, icon: CalendarDays, tone: 'text-sky-700 bg-sky-50' },
              { label: 'WhatsApp Clicks', value: totals.whatsappClicks, icon: MessageCircle, tone: 'text-emerald-700 bg-emerald-50' },
              { label: 'Call Button Clicks', value: totals.callClicks, icon: Phone, tone: 'text-indigo-700 bg-indigo-50' },
              { label: 'Google Map Clicks', value: totals.mapClicks, icon: MapPin, tone: 'text-pink-700 bg-pink-50' },
              { label: 'Scholarship Clicks', value: totals.scholarshipClicks, icon: Award, tone: 'text-rose-700 bg-rose-50' },
              { label: 'Enquiry Submits', value: totals.enquirySubmits, icon: ClipboardList, tone: 'text-teal-700 bg-teal-50' },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.label} className="rounded-xl border border-slate-200 p-3 flex items-center gap-3">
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
          <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
            <span>Scheduled Campus Visits (Saved): <strong className="text-school-navy tabular-nums">{messageStats.campusVisits}</strong></span>
            <span>General Messages: <strong className="text-school-navy tabular-nums">{messageStats.generalMessages}</strong></span>
          </div>
        </div>
      </div>

      {/* Admissions Pipeline + SEO Health */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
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

        <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Globe className="w-4 h-4 text-lk-sky-deep" aria-hidden="true" />
            <h3 className="font-display text-lg font-bold text-school-navy">SEO &amp; Google Search Readiness</h3>
          </div>
          <p className="text-xs text-slate-500">
            Domain: <span className="font-mono text-school-navy font-semibold">https://www.lkpreschoollohegaon.in/</span>
          </p>
          <ul className="space-y-2 text-xs text-slate-700">
            {[
              'Unique SEO titles & meta descriptions on every public route (/admin set to noindex)',
              'Schema.org JSON-LD active: WebSite + Preschool / LocalBusiness + FAQ + Scholarship',
              'Local target keywords: Playschool, Preschool, Nursery, Kindergarten & Admission in Lohegaon Pune',
              'sitemap.xml & robots.txt live with canonical URLs and updated dates',
              'Official Hitarth Public Charitable Trust (E0009606 PUN), Scholarship & Staff details published',
            ].map((line) => (
              <li key={line} className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{line}</span>
              </li>
            ))}
          </ul>
          <div className="pt-2 border-t border-slate-100 text-[11px] text-slate-500 leading-relaxed">
            Tip: Verify ownership once in Google Search Console, submit <code className="font-mono text-school-navy">sitemap.xml</code>, and link your website on Google Business Profile for fastest Google Search &amp; Maps indexing.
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
