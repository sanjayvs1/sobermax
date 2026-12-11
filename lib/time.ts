import type { DateFormat, MilestoneUnit } from './types';

const SEC = 1000;
const MIN = 60 * SEC;
const HOUR = 60 * MIN;
const DAY = 24 * HOUR;

export const UNIT_MS: Record<MilestoneUnit, number> = {
  hour: HOUR,
  day: DAY,
  week: 7 * DAY,
  month: 30.4375 * DAY,
  year: 12 * 30.4375 * DAY,
};

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

function plural(n: number, word: string) {
  return `${n} ${word}${n === 1 ? '' : 's'}`;
}

function startOfDay(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

function addMonths(d: Date, months: number) {
  const y = d.getFullYear();
  const m = d.getMonth() + months;
  const lastDay = new Date(y, m + 1, 0).getDate();
  return new Date(y, m, Math.min(d.getDate(), lastDay));
}

function calendarDaysBetween(a: Date, b: Date) {
  // Round to absorb DST shifts.
  return Math.round((startOfDay(b).getTime() - startOfDay(a).getTime()) / DAY);
}

/** Whole calendar months between two dates (like java.time.Period). */
function monthsBetween(a: Date, b: Date) {
  let months = (b.getFullYear() - a.getFullYear()) * 12 + (b.getMonth() - a.getMonth());
  if (b.getDate() < a.getDate()) months--;
  return Math.max(0, months);
}

export type Breakdown = {
  years: number;
  months: number;
  weeks: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  /** Days within the current month, without splitting out weeks. */
  daysInMonth: number;
  /** Length of the current month period in days, for the progress bar. */
  monthLength: number;
};

/**
 * Splits a time range into calendar years/months/days plus clock hours/minutes/seconds.
 * Days are counted from elapsed 24h periods, so 23:30 → 01:30 is 2 hours, not 1 day.
 */
export function breakdown(start: number, end: number = Date.now()): Breakdown {
  const ms = Math.max(0, end - start);
  const totalDays = Math.floor(ms / DAY);
  const endDate = new Date(end);
  const anchor = new Date(endDate.getFullYear(), endDate.getMonth(), endDate.getDate() - totalDays);
  const totalMonths = monthsBetween(anchor, endDate);
  const monthStart = addMonths(anchor, totalMonths);
  const daysInMonth = calendarDaysBetween(monthStart, endDate);
  const monthLength = calendarDaysBetween(monthStart, addMonths(anchor, totalMonths + 1));

  return {
    years: Math.floor(totalMonths / 12),
    months: totalMonths % 12,
    weeks: Math.floor(daysInMonth / 7),
    days: daysInMonth % 7,
    hours: Math.floor(ms / HOUR) % 24,
    minutes: Math.floor(ms / MIN) % 60,
    seconds: Math.floor(ms / SEC) % 60,
    daysInMonth,
    monthLength,
  };
}

/** "1 year 2 months 3 days 4 hours and 5 seconds" for a calendar range. */
export function formatRange(start: number, end: number = Date.now()) {
  const b = breakdown(start, end);
  return joinParts([
    [b.years, 'year'],
    [b.months, 'month'],
    [b.weeks, 'week'],
    [b.days, 'day'],
    [b.hours, 'hour'],
    [b.minutes, 'minute'],
  ], b.seconds);
}

/** Same as formatRange, but for a plain duration (used for averages). */
export function formatDuration(ms: number) {
  let s = Math.floor(Math.max(0, ms) / SEC);
  const YEAR_S = Math.floor(365.25 * 86400);
  const MONTH_S = Math.floor(YEAR_S / 12);
  const y = Math.floor(s / YEAR_S); s -= y * YEAR_S;
  const mo = Math.floor(s / MONTH_S); s -= mo * MONTH_S;
  const w = Math.floor(s / 604800); s -= w * 604800;
  const d = Math.floor(s / 86400); s -= d * 86400;
  const h = Math.floor(s / 3600); s -= h * 3600;
  const m = Math.floor(s / 60); s -= m * 60;
  return joinParts([[y, 'year'], [mo, 'month'], [w, 'week'], [d, 'day'], [h, 'hour'], [m, 'minute']], s);
}

function joinParts(parts: [number, string][], seconds: number) {
  const out = parts.filter(([n]) => n !== 0).map(([n, w]) => plural(n, w));
  if (out.length === 0) return plural(seconds, 'second');
  return `${out.join(' ')} and ${plural(seconds, 'second')}`;
}

/** The two largest non-zero units of a duration: "3 months 1 week". */
export function formatApprox(ms: number) {
  const full = formatDuration(ms).replace(/ and /, ' ').split(' ');
  return full.slice(0, 4).join(' ');
}

/** Short form for compact places: "3d 4h 12m". */
export function formatShort(ms: number) {
  const s = Math.floor(Math.max(0, ms) / SEC);
  const d = Math.floor(s / 86400);
  const h = Math.floor((s % 86400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  if (d > 0) return `${d}d ${h}h`;
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m ${s % 60}s`;
}

export type ProgressItem = { label: string; value: number; progress: number };

/** One bar per unit, from years down to seconds, skipping leading zeros. */
export function progressList(start: number, end: number = Date.now()): ProgressItem[] {
  const b = breakdown(start, end);
  const items: [number, number, string][] = [
    [b.years, b.years + 2, 'year'],
    [b.months, 12, 'month'],
    [b.daysInMonth, b.monthLength || 30, 'day'],
    [b.hours, 24, 'hour'],
    [b.minutes, 60, 'minute'],
    [b.seconds, 60, 'second'],
  ];
  const first = items.findIndex(([v]) => v !== 0);
  return items.slice(first === -1 ? items.length - 1 : first).map(([v, max, unit]) => ({
    label: plural(v, unit),
    value: v,
    progress: Math.min(1, v / max),
  }));
}

function pad(n: number) {
  return n.toString().padStart(2, '0');
}

export function formatDate(input: number | Date, format: DateFormat) {
  const d = new Date(input);
  const month = MONTHS[d.getMonth()];
  const short = month.slice(0, 3);
  const dd = pad(d.getDate());
  const yyyy = d.getFullYear();
  switch (format) {
    case 'MMMM dd yyyy': return `${month} ${dd} ${yyyy}`;
    case 'dd MMMM yyyy': return `${dd} ${month} ${yyyy}`;
    case 'MMM dd yyyy': return `${short} ${dd} ${yyyy}`;
    case 'dd MMM yyyy': return `${dd} ${short} ${yyyy}`;
  }
}

export function formatTime(input: number | Date, withSeconds = false) {
  const d = new Date(input);
  const base = `${pad(d.getHours())}:${pad(d.getMinutes())}`;
  return withSeconds ? `${base}:${pad(d.getSeconds())}` : base;
}

export function formatDateTime(input: number | Date, format: DateFormat, withSeconds = false) {
  return `${formatDate(input, format)}, ${formatTime(input, withSeconds)}`;
}

/** Local date key, YYYY-MM-DD. */
export function dateKey(input: number | Date = Date.now()) {
  const d = new Date(input);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function parseDateKey(key: string) {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export const DATE_FORMATS: DateFormat[] = ['MMMM dd yyyy', 'dd MMMM yyyy', 'MMM dd yyyy', 'dd MMM yyyy'];
