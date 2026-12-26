import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, CalendarDays, MapPin, Clock, Printer } from 'lucide-react';
import type { Holiday, SchoolEvent } from '../types/school';
import { buildMonthGrid, formatReadableDate, getMonthLabel } from '../utils/calendar';

interface HolidayCalendarProps {
  holidays: Holiday[];
  events: SchoolEvent[];
  showPrintButton?: boolean;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function HolidayCalendar({ holidays, events, showPrintButton = true }: HolidayCalendarProps) {
  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [monthIndex, setMonthIndex] = useState(today.getMonth());
  const todayIso = today.toISOString().slice(0, 10);
  const [selectedIso, setSelectedIso] = useState<string>(todayIso);

  const cells = useMemo(
    () => buildMonthGrid(year, monthIndex, holidays, events),
    [year, monthIndex, holidays, events],
  );

  const selectedCell = cells.find((c) => c.isoDate === selectedIso) ?? {
    isoDate: selectedIso,
    dayNumber: Number(selectedIso.slice(8, 10)),
    inCurrentMonth: true,
    holidays: holidays.filter((h) => h.date === selectedIso || (h.endDate && selectedIso >= h.date && selectedIso <= h.endDate)),
    events: events.filter((e) => e.published && e.eventDate === selectedIso),
  };

  const monthHolidays = holidays.filter((h) => {
    const prefix = `${year}-${String(monthIndex + 1).padStart(2, '0')}`;
    return h.date.startsWith(prefix) || (h.endDate && h.endDate.startsWith(prefix));
  });

  const goPrev = () => {
    if (monthIndex === 0) {
      setMonthIndex(11);
      setYear((y) => y - 1);
    } else {
      setMonthIndex((m) => m - 1);
    }
  };

  const goNext = () => {
    if (monthIndex === 11) {
      setMonthIndex(0);
      setYear((y) => y + 1);
    } else {
      setMonthIndex((m) => m + 1);
    }
  };

  const handlePrintCalendar = () => {
    document.body.classList.add('lk-printing-calendar');
    window.setTimeout(() => {
      window.print();
      window.setTimeout(() => {
        document.body.classList.remove('lk-printing-calendar');
      }, 300);
    }, 60);
  };

  return (
    <div id="lk-calendar-sheet" className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      <div className="lg:col-span-8 bg-white border-2 border-lk-border rounded-3xl p-5 sm:p-6 shadow-xs">
        <div className="hidden print:block pb-3 mb-4 border-b-2 border-[#FFB703]">
          <p className="text-xs font-bold uppercase tracking-wider text-[#F4722B]">
            London Kids Preschool, Lohegaon · Pune
          </p>
          <h2 className="font-display text-2xl font-extrabold text-[#16304F]">
            Academic &amp; Holiday Calendar — {getMonthLabel(year, monthIndex)}
          </h2>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <h3 className="font-display text-xl font-bold text-school-navy">
            {getMonthLabel(year, monthIndex)}
          </h3>
          <div className="flex items-center gap-2 lk-no-print">
            {showPrintButton && (
              <button
                type="button"
                onClick={handlePrintCalendar}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-extrabold school-btn-gold cursor-pointer whitespace-nowrap"
              >
                <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                Print / Save
              </button>
            )}
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous month"
              className="w-9 h-9 inline-flex items-center justify-center rounded-xl border border-lk-border text-school-navy hover:bg-lk-cream cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                setYear(today.getFullYear());
                setMonthIndex(today.getMonth());
                setSelectedIso(todayIso);
              }}
              className="px-3 py-2 rounded-xl border border-lk-border text-xs font-medium text-school-navy hover:bg-lk-cream cursor-pointer whitespace-nowrap"
            >
              Today
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Next month"
              className="w-9 h-9 inline-flex items-center justify-center rounded-xl border border-lk-border text-school-navy hover:bg-lk-cream cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-1 text-center text-xs font-medium text-slate-500 mb-2">
          {WEEKDAYS.map((day) => (
            <div key={day} className="py-1.5">{day}</div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1.5">
          {cells.map((cell) => {
            const hasHoliday = cell.holidays.length > 0;
            const hasEvent = cell.events.length > 0;
            const isSelected = cell.isoDate === selectedIso;
            const isToday = cell.isoDate === todayIso;

            let bg = 'bg-white hover:bg-slate-50 border-slate-100';
            if (!cell.inCurrentMonth) bg = 'bg-slate-50/50 text-slate-400 border-transparent';
            else if (hasHoliday && hasEvent) bg = 'bg-school-purple border-purple-200';
            else if (hasHoliday) bg = 'bg-school-pink border-pink-200';
            else if (hasEvent) bg = 'bg-school-sky border-sky-200';

            if (isSelected) {
              bg += ' ring-2 ring-school-navy';
            }

            return (
              <button
                key={cell.isoDate}
                type="button"
                onClick={() => setSelectedIso(cell.isoDate)}
                aria-label={`${formatReadableDate(cell.isoDate)}${hasHoliday ? ', holiday' : ''}${hasEvent ? ', school event' : ''}`}
                className={`min-h-[58px] sm:min-h-[68px] p-1.5 sm:p-2 rounded-xl border text-left flex flex-col justify-between transition-all cursor-pointer ${bg}`}
              >
                <span
                  className={`text-xs sm:text-sm tabular-nums ${
                    isToday ? 'font-bold text-school-sky-accent' : cell.inCurrentMonth ? 'font-medium text-school-navy' : 'text-slate-400'
                  }`}
                >
                  {cell.dayNumber}
                </span>
                <div className="space-y-0.5 overflow-hidden">
                  {cell.holidays.slice(0, 1).map((h) => (
                    <span key={h.id} className="block text-[10px] leading-tight text-school-pink-accent font-medium truncate">
                      {h.title}
                    </span>
                  ))}
                  {cell.events.slice(0, 1).map((ev) => (
                    <span key={ev.id} className="block text-[10px] leading-tight text-school-sky-accent font-medium truncate">
                      {ev.title}
                    </span>
                  ))}
                </div>
              </button>
            );
          })}
        </div>

        <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap items-center gap-5 text-xs text-slate-600">
          <span className="inline-flex items-center gap-2">
            <span className="w-3 h-3 rounded bg-school-pink border border-pink-200" aria-hidden="true" />
            Holiday / Festival
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="w-3 h-3 rounded bg-school-sky border border-sky-200" aria-hidden="true" />
            School Event
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="w-3 h-3 rounded bg-school-purple border border-purple-200" aria-hidden="true" />
            Holiday & Event
          </span>
        </div>
      </div>

      {/* Selected Date Details Panel */}
      <div className="lg:col-span-4 space-y-6">
        <div className="bg-lk-yellow-soft/75 border-2 border-lk-yellow/70 rounded-3xl p-6">
          <div className="flex items-center gap-2 text-xs font-semibold text-lk-yellow-deep mb-1">
            <CalendarDays className="w-4 h-4 text-lk-yellow-deep" aria-hidden="true" />
            <span>Selected Date</span>
          </div>
          <h4 className="font-display text-lg font-semibold text-school-navy tabular-nums">
            {formatReadableDate(selectedCell.isoDate)}
          </h4>

          {selectedCell.holidays.length === 0 && selectedCell.events.length === 0 ? (
            <p className="mt-4 text-sm text-slate-600 leading-relaxed">
              No school holidays or scheduled events are listed for this date.
            </p>
          ) : (
            <div className="mt-4 space-y-4">
              {selectedCell.holidays.map((h) => (
                <div key={h.id} className="bg-white border border-pink-200/80 rounded-xl p-4">
                  <p className="text-xs font-medium text-school-pink-accent">{h.type}</p>
                  <p className="font-display font-semibold text-school-navy mt-0.5">{h.title}</p>
                  {h.endDate && h.endDate > h.date && (
                    <p className="text-xs text-slate-500 mt-1 tabular-nums">
                      {formatReadableDate(h.date)} – {formatReadableDate(h.endDate)}
                    </p>
                  )}
                  {h.description && <p className="text-sm text-slate-600 mt-2 leading-relaxed">{h.description}</p>}
                </div>
              ))}
              {selectedCell.events.map((ev) => (
                <div key={ev.id} className="bg-white border border-sky-200/80 rounded-xl p-4">
                  <p className="text-xs font-medium text-school-sky-accent">{ev.category}</p>
                  <p className="font-display font-semibold text-school-navy mt-0.5">{ev.title}</p>
                  <div className="mt-2 space-y-1 text-xs text-slate-500">
                    {ev.eventTime && (
                      <p className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                        {ev.eventTime}
                      </p>
                    )}
                    <p className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                      {ev.venue}
                    </p>
                  </div>
                  <p className="text-sm text-slate-600 mt-2 leading-relaxed">{ev.description}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-6">
          <h4 className="font-display text-base font-semibold text-school-navy mb-3">
            This Month’s Holidays
          </h4>
          {monthHolidays.length === 0 ? (
            <p className="text-sm text-slate-500">No holidays added for this month yet.</p>
          ) : (
            <ul className="space-y-3 text-sm">
              {monthHolidays.map((h) => (
                <li key={h.id} className="flex items-start justify-between gap-3 border-b border-slate-100 pb-2.5 last:border-0 last:pb-0">
                  <div>
                    <p className="font-medium text-school-navy">{h.title}</p>
                    <p className="text-xs text-slate-500">{h.type}</p>
                  </div>
                  <span className="text-xs text-slate-500 tabular-nums shrink-0">{formatReadableDate(h.date)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
