import { useMemo, useState } from 'react';
import { Calendar, Clock, Download, FileText, MapPin, Pin, X } from 'lucide-react';
import type { PublicSiteData, SchoolEvent, SchoolNotice } from '../../types/school';
import { NOTICE_CATEGORIES } from '../../data/defaults';
import { SafeImage } from '../SafeImage';
import { HolidayCalendar } from '../HolidayCalendar';
import {
  filterPublishedEvents,
  formatReadableDate,
  isNoticeVisiblePublicly,
  sortNoticesForDisplay,
} from '../../utils/calendar';
import { sanitizeExternalUrl } from '../../utils/validation';

interface EventsNoticesPageProps {
  data: PublicSiteData;
}

export function EventsNoticesPage({ data }: EventsNoticesPageProps) {
  const [activeTab, setActiveTab] = useState<'events' | 'notices' | 'calendar'>('events');
  const [noticeCategoryFilter, setNoticeCategoryFilter] = useState<string>('All');
  const [selectedEvent, setSelectedEvent] = useState<SchoolEvent | null>(null);
  const [selectedNotice, setSelectedNotice] = useState<SchoolNotice | null>(null);

  const visibleEvents = useMemo(() => filterPublishedEvents(data.events), [data.events]);
  const visibleNotices = useMemo(() => {
    const active = data.notices.filter((n) => isNoticeVisiblePublicly(n));
    const filtered =
      noticeCategoryFilter === 'All'
        ? active
        : active.filter((n) => n.category === noticeCategoryFilter);
    return sortNoticesForDisplay(filtered);
  }, [data.notices, noticeCategoryFilter]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 space-y-10">
      <div className="max-w-2xl">
        <p className="text-sm font-semibold text-lk-sky-deep mb-2">Updates & Calendar</p>
        <h1 className="font-display text-4xl sm:text-5xl font-bold text-school-navy leading-tight">
          Events, notices & holiday calendar
        </h1>
        <p className="mt-4 text-base text-school-navy/80 leading-relaxed">
          Stay updated with upcoming school celebrations, parent circulars, and monthly holidays published by the school office.
        </p>
      </div>

      {/* Main Segmented Tabs */}
      <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-lk-cream-deep rounded-2xl" role="tablist" aria-label="Events and notices sections">
        {[
          { id: 'events', label: `Upcoming Events (${visibleEvents.length})` },
          { id: 'notices', label: `School Notices (${visibleNotices.length})` },
          { id: 'calendar', label: 'Holiday Calendar' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            onClick={() => setActiveTab(tab.id as 'events' | 'notices' | 'calendar')}
            className={`px-4 py-2.5 text-sm font-semibold rounded-xl transition-colors whitespace-nowrap cursor-pointer tabular-nums ${
              activeTab === tab.id
                ? 'bg-lk-yellow text-school-navy shadow-xs'
                : 'text-school-navy/70 hover:text-school-navy'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab A: Upcoming Events */}
      {activeTab === 'events' && (
        <div>
          {visibleEvents.length === 0 ? (
            <div className="bg-lk-sky-soft/65 border-2 border-lk-sky/60 rounded-3xl p-12 text-center">
              <Calendar className="w-8 h-8 text-lk-sky-deep mx-auto mb-3" aria-hidden="true" />
              <h2 className="font-display text-xl font-bold text-school-navy">No events published yet</h2>
              <p className="text-sm text-school-navy/75 mt-2 max-w-md mx-auto">
                Annual functions, Sports Day, festivals, and parent-teacher meetings will appear here automatically once published.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {visibleEvents.map((ev) => (
                <article key={ev.id} className="bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col justify-between">
                  <div>
                    {ev.bannerUrl && (
                      <div className="aspect-[16/10] overflow-hidden bg-slate-100">
                        <SafeImage src={ev.bannerUrl} alt={`${ev.title} – event at London Kids Preschool, Lohegaon, Pune`} />
                      </div>
                    )}
                    <div className="p-6">
                      <p className="text-xs text-slate-500 tabular-nums">
                        {ev.category}
                        <span className="mx-2 text-slate-300" aria-hidden="true">·</span>
                        <span>{ev.status === 'completed' ? 'Completed' : 'Upcoming'}</span>
                      </p>
                      <h2 className="font-display text-xl font-bold text-school-navy mt-1.5">{ev.title}</h2>
                      <div className="mt-3 space-y-1.5 text-xs text-slate-600 tabular-nums">
                        <p className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-school-sky-accent" aria-hidden="true" />
                          {formatReadableDate(ev.eventDate)}
                        </p>
                        {ev.eventTime && (
                          <p className="flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5 text-school-sky-accent" aria-hidden="true" />
                            {ev.eventTime}
                          </p>
                        )}
                        <p className="flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-school-sky-accent" aria-hidden="true" />
                          {ev.venue}
                        </p>
                      </div>
                      <p className="text-sm text-slate-600 mt-3 line-clamp-3 leading-relaxed">{ev.description}</p>
                    </div>
                  </div>
                  <div className="px-6 pb-6 pt-2">
                    <button
                      type="button"
                      onClick={() => setSelectedEvent(ev)}
                      className="text-sm font-semibold text-school-navy hover:text-school-sky-accent cursor-pointer"
                    >
                      Read More →
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab B: School Notices */}
      {activeTab === 'notices' && (
        <div className="space-y-6">
          <div className="flex flex-wrap gap-2">
            {['All', ...NOTICE_CATEGORIES].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setNoticeCategoryFilter(cat)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                  noticeCategoryFilter === cat
                    ? 'bg-school-navy text-white border-school-navy'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {visibleNotices.length === 0 ? (
            <div className="bg-lk-pink-soft/65 border-2 border-lk-pink/60 rounded-3xl p-12 text-center">
              <FileText className="w-8 h-8 text-lk-pink-deep mx-auto mb-3" aria-hidden="true" />
              <h2 className="font-display text-xl font-bold text-school-navy">No active notices found</h2>
              <p className="text-sm text-school-navy/75 mt-2 max-w-md mx-auto">
                Published parent circulars and important school notices will appear here automatically. Expired or archived notices are hidden from public view.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {visibleNotices.map((notice) => {
                const safeAttachment = sanitizeExternalUrl(notice.attachmentUrl);
                return (
                  <article
                    key={notice.id}
                    className={`rounded-2xl border p-6 bg-white ${
                      notice.isImportant ? 'border-pink-300 bg-school-pink/30' : 'border-slate-200'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                      <div className="space-y-2 flex-1 min-w-0">
                        <p className="text-xs text-slate-600 tabular-nums flex flex-wrap items-center gap-x-2 gap-y-1">
                          {notice.isPinned && (
                            <span className="inline-flex items-center gap-1 font-semibold text-school-navy">
                              <Pin className="w-3.5 h-3.5" aria-hidden="true" />
                              Pinned
                            </span>
                          )}
                          {notice.isImportant && (
                            <span className="font-semibold text-school-pink-accent">Important Notice</span>
                          )}
                          <span>{notice.category}</span>
                          <span className="text-slate-300" aria-hidden="true">·</span>
                          <span>Published {formatReadableDate(notice.publishDate)}</span>
                        </p>
                        <h2 className="font-display text-xl font-bold text-school-navy">{notice.title}</h2>
                        <p className="text-sm text-slate-700 leading-relaxed line-clamp-3">{notice.description}</p>
                        <div className="pt-2 flex flex-wrap items-center gap-4">
                          <button
                            type="button"
                            onClick={() => setSelectedNotice(notice)}
                            className="text-sm font-semibold text-school-navy hover:text-school-sky-accent cursor-pointer"
                          >
                            Read More →
                          </button>
                          {safeAttachment && (
                            <a
                              href={safeAttachment}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 text-sm font-medium text-school-sky-accent hover:underline"
                            >
                              <Download className="w-4 h-4" aria-hidden="true" />
                              {notice.attachmentName || 'Download PDF'}
                            </a>
                          )}
                        </div>
                      </div>
                      {notice.imageUrl && (
                        <div className="w-full sm:w-36 aspect-[4/3] rounded-xl overflow-hidden shrink-0 border border-slate-200">
                          <SafeImage src={notice.imageUrl} alt={`${notice.title} – parent notice at London Kids Preschool, Lohegaon`} />
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Tab C: Monthly Holiday Calendar */}
      {activeTab === 'calendar' && (
        <HolidayCalendar
          holidays={data.holidays}
          events={visibleEvents}
          showPrintButton={data.settings.showPrintableCalendar !== false}
        />
      )}

      {/* Event Detail Modal */}
      {selectedEvent && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={selectedEvent.title}
          onClick={() => setSelectedEvent(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {selectedEvent.bannerUrl && (
              <div className="aspect-[16/9] overflow-hidden bg-slate-100">
                <SafeImage src={selectedEvent.bannerUrl} alt={`${selectedEvent.title} – event at London Kids Preschool, Lohegaon, Pune`} />
              </div>
            )}
            <div className="p-6 sm:p-8 space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs text-slate-500">
                    {selectedEvent.category} · {selectedEvent.status === 'completed' ? 'Completed' : 'Upcoming'}
                  </p>
                  <h2 className="font-display text-2xl font-bold text-school-navy mt-1">{selectedEvent.title}</h2>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedEvent(null)}
                  aria-label="Close event details"
                  className="w-10 h-10 rounded-xl border border-slate-200 inline-flex items-center justify-center text-slate-600 hover:bg-slate-50 cursor-pointer shrink-0"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-600 tabular-nums border-y border-slate-100 py-3">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-school-sky-accent" aria-hidden="true" />
                  {formatReadableDate(selectedEvent.eventDate)}
                </span>
                {selectedEvent.eventTime && (
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-school-sky-accent" aria-hidden="true" />
                    {selectedEvent.eventTime}
                  </span>
                )}
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-school-sky-accent" aria-hidden="true" />
                  {selectedEvent.venue}
                </span>
              </div>
              <p className="text-sm sm:text-base text-slate-700 leading-relaxed whitespace-pre-line">
                {selectedEvent.description}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Notice Detail Modal */}
      {selectedNotice && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={selectedNotice.title}
          onClick={() => setSelectedNotice(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs text-slate-500 tabular-nums">
                  {selectedNotice.isImportant && <span className="font-semibold text-school-pink-accent mr-2">Important ·</span>}
                  {selectedNotice.category} · Published {formatReadableDate(selectedNotice.publishDate)}
                </p>
                <h2 className="font-display text-2xl font-bold text-school-navy mt-1">{selectedNotice.title}</h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedNotice(null)}
                aria-label="Close notice details"
                className="w-10 h-10 rounded-xl border border-slate-200 inline-flex items-center justify-center text-slate-600 hover:bg-slate-50 cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {selectedNotice.imageUrl && (
              <div className="rounded-2xl overflow-hidden border border-slate-200">
                <SafeImage src={selectedNotice.imageUrl} alt={`${selectedNotice.title} – parent notice at London Kids Preschool, Lohegaon`} className="w-full max-h-80 object-contain bg-slate-50" />
              </div>
            )}
            <p className="text-sm sm:text-base text-slate-700 leading-relaxed whitespace-pre-line">
              {selectedNotice.description}
            </p>
            {sanitizeExternalUrl(selectedNotice.attachmentUrl) && (
              <a
                href={sanitizeExternalUrl(selectedNotice.attachmentUrl)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-school-navy text-white text-sm font-semibold hover:bg-school-navy-deep"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                {selectedNotice.attachmentName || 'Download PDF Attachment'}
              </a>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
