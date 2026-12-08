// Date ranges for the reports: the last N days up to yesterday (today isn't complete), and the N days before as the
// period to compare with. Dates are YYYY-MM-DD in local time, as both Search Console and Analytics take them.

export const RANGES = [7, 28, 90];
export const DEFAULT_RANGE = 28;
const DATE = /^\d{4}-\d{2}-\d{2}$/;

const pad = (n) => String(n).padStart(2, '0');

/** A Date as YYYY-MM-DD in local time. */
export const isoDay = (date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

/** `date` moved by `days` (new Date, the original stays). */
export function addDays(date, days) {
  const next = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  next.setDate(next.getDate() + days);
  return next;
}

/** { current: { startDate, endDate }, previous: { … } } for the last `days` days up to yesterday. */
export function period(days = DEFAULT_RANGE, now = new Date()) {
  const n = RANGES.includes(days) ? days : DEFAULT_RANGE;
  const end = addDays(now, -1);
  const start = addDays(end, -(n - 1));
  return {
    days: n,
    current: { startDate: isoDay(start), endDate: isoDay(end) },
    previous: { startDate: isoDay(addDays(start, -n)), endDate: isoDay(addDays(start, -1)) },
  };
}

/** Every day from start to end, as YYYY-MM-DD (at most 500). */
export function daysBetween(startDate, endDate) {
  const out = [];
  const [y, m, d] = startDate.split('-').map(Number);
  let day = new Date(y, m - 1, d);
  while (out.length < 500) {
    const iso = isoDay(day);
    out.push(iso);
    if (iso >= endDate) break;
    day = addDays(day, 1);
  }
  return out;
}

/**
 * A range an agent asked for: explicit dates, or `days` up to yesterday (default 28). Analytics also takes its own
 * words ("today", "7daysAgo"); those are passed on when `relative` allows them.
 */
export function resolveRange({ startDate, endDate, days } = {}, { relative = false, now = new Date() } = {}) {
  const ok = (value) => DATE.test(value) || (relative && /^(today|yesterday|\d+daysAgo)$/.test(value));
  if (startDate || endDate) {
    const start = startDate || isoDay(addDays(now, -28));
    const end = endDate || isoDay(addDays(now, -1));
    if (!ok(start) || !ok(end)) throw new Error('Datums als JJJJ-MM-DD.');
    if (DATE.test(start) && DATE.test(end) && start > end) throw new Error('De begindatum ligt na de einddatum.');
    return { startDate: start, endDate: end };
  }
  const n = Math.max(1, Math.min(Number(days) || DEFAULT_RANGE, 480));
  const end = addDays(now, -1);
  return { startDate: isoDay(addDays(end, -(n - 1))), endDate: isoDay(end) };
}
