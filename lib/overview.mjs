// What the panel shows of a Search Console site: the totals of a period and the one before, clicks per day, and the
// top queries and pages. Also the shaping of Google's rows, which the agents' tools use too.
import { daysBetween, period } from './dates.mjs';
import { searchAnalytics } from './searchConsole.mjs';

const TOP = 25;
export const SC_METRICS = ['clicks', 'impressions', 'ctr', 'position'];

/** A Search Console row ({ keys, clicks, … }) as { key, clicks, impressions, ctr, position }; `dims` names the keys. */
export function scRow(row, dims = []) {
  const out = {};
  dims.forEach((dim, i) => { out[dim] = row.keys?.[i] ?? ''; });
  for (const metric of SC_METRICS) out[metric] = Number(row[metric]) || 0;
  return out;
}

const scTotals = (rows) => scRow(rows[0] || {});

/** Per day, with the days Google has no row for (no impressions) as zero. */
export function scSeries(rows, { startDate, endDate }) {
  const byDate = new Map(rows.map((r) => [r.keys?.[0], r]));
  return daysBetween(startDate, endDate).map((date) => {
    const row = byDate.get(date) || {};
    return { date, clicks: Number(row.clicks) || 0, impressions: Number(row.impressions) || 0 };
  });
}

export async function searchConsoleOverview(token, siteUrl, days, fetchImpl) {
  const p = period(days);
  const query = (range, extra = {}) => searchAnalytics(token, siteUrl, { ...range, dataState: 'all', ...extra }, fetchImpl);
  const [current, previous, byDate, queries, pages] = await Promise.all([
    query(p.current),
    query(p.previous),
    query(p.current, { dimensions: ['date'], rowLimit: 500 }),
    query(p.current, { dimensions: ['query'], rowLimit: TOP }),
    query(p.current, { dimensions: ['page'], rowLimit: TOP }),
  ]);
  return {
    period: p,
    totals: scTotals(current),
    previous: scTotals(previous),
    series: scSeries(byDate, p.current),
    queries: queries.map((r) => scRow(r, ['query'])),
    pages: pages.map((r) => scRow(r, ['page'])),
  };
}
