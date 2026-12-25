import type { Holiday, SchoolEvent, SchoolNotice } from '../types/school';

export interface CalendarCell {
  isoDate: string; // YYYY-MM-DD
  dayNumber: number;
  inCurrentMonth: boolean;
  holidays: Holiday[];
  events: SchoolEvent[];
}

export function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export function toIsoDate(year: number, monthIndex: number, day: number): string {
  return `${year}-${pad2(monthIndex + 1)}-${pad2(day)}`;
}

export function formatReadableDate(iso: string | undefined | null): string {
  if (!iso || !/^\d{4}-\d{2}-\d{2}/.test(iso)) return '';
  const [y, m, d] = iso.slice(0, 10).split('-').map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export function getMonthLabel(year: number, monthIndex: number): string {
  const date = new Date(Date.UTC(year, monthIndex, 1));
  return date.toLocaleDateString('en-IN', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export function buildMonthGrid(
  year: number,
  monthIndex: number,
  holidays: Holiday[],
  events: SchoolEvent[],
): CalendarCell[] {
  const firstOfMonth = new Date(Date.UTC(year, monthIndex, 1));
  const startWeekday = firstOfMonth.getUTCDay(); // 0 = Sun
  const daysInMonth = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
  const prevMonthDays = new Date(Date.UTC(year, monthIndex, 0)).getUTCDate();

  const totalCells = startWeekday + daysInMonth > 35 ? 42 : 35;
  const cells: CalendarCell[] = [];

  for (let i = 0; i < totalCells; i++) {
    let cellYear = year;
    let cellMonth = monthIndex;
    let dayNumber = 1;
    let inCurrentMonth = true;

    if (i < startWeekday) {
      dayNumber = prevMonthDays - (startWeekday - 1 - i);
      cellMonth = monthIndex - 1;
      inCurrentMonth = false;
    } else if (i >= startWeekday + daysInMonth) {
      dayNumber = i - (startWeekday + daysInMonth) + 1;
      cellMonth = monthIndex + 1;
      inCurrentMonth = false;
    } else {
      dayNumber = i - startWeekday + 1;
    }

    if (cellMonth < 0) {
      cellMonth = 11;
      cellYear = year - 1;
    } else if (cellMonth > 11) {
      cellMonth = 0;
      cellYear = year + 1;
    }

    const isoDate = toIsoDate(cellYear, cellMonth, dayNumber);
    const matchingHolidays = holidays.filter((h) => {
      if (!h.date) return false;
      if (h.endDate && h.endDate >= h.date) {
        return isoDate >= h.date && isoDate <= h.endDate;
      }
      return h.date === isoDate;
    });
    const matchingEvents = events.filter((e) => e.published && e.eventDate === isoDate);

    cells.push({
      isoDate,
      dayNumber,
      inCurrentMonth,
      holidays: matchingHolidays,
      events: matchingEvents,
    });
  }

  return cells;
}

export function isNoticeVisiblePublicly(notice: SchoolNotice, todayIso = new Date().toISOString().slice(0, 10)): boolean {
  if (!notice.published || notice.archived) return false;
  if (notice.expiryDate && notice.expiryDate < todayIso) return false;
  if (notice.publishDate && notice.publishDate > todayIso) return false;
  return true;
}

export function sortNoticesForDisplay(notices: SchoolNotice[]): SchoolNotice[] {
  return [...notices].sort((a, b) => {
    if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
    if (a.isImportant !== b.isImportant) return a.isImportant ? -1 : 1;
    return (b.publishDate || '').localeCompare(a.publishDate || '');
  });
}

export function filterPublishedEvents(
  events: SchoolEvent[],
  todayIso = new Date().toISOString().slice(0, 10),
): SchoolEvent[] {
  return events
    .filter((event) => {
      if (!event.published) return false;
      if (event.publishAt && event.publishAt.slice(0, 10) > todayIso) return false;
      return true;
    })
    .sort((a, b) => (a.eventDate || '').localeCompare(b.eventDate || ''));
}
