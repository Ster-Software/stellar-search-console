import { test } from 'node:test';
import assert from 'node:assert/strict';
import { addDays, daysBetween, isoDay, period, resolveRange } from '../lib/dates.mjs';
import { scRow, scSeries, searchConsoleOverview } from '../lib/overview.mjs';

const NOW = new Date(2026, 11, 1, 10); // 1 Dec 2026

test('period: N days up to yesterday and the N days before; an unknown length is 28', () => {
  assert.deepEqual(period(7, NOW), {
    days: 7,
    current: { startDate: '2026-11-24', endDate: '2026-11-30' },
    previous: { startDate: '2026-11-17', endDate: '2026-11-23' },
  });
  assert.equal(period(5, NOW).days, 28);
  assert.equal(isoDay(addDays(new Date(2026, 2, 1), -1)), '2026-02-28');
  assert.deepEqual(daysBetween('2026-11-29', '2026-12-01'), ['2026-11-29', '2026-11-30', '2026-12-01']);
});

test('resolveRange: dates as given, else days up to yesterday; GA words only when relative', () => {
  assert.deepEqual(resolveRange({ days: 7 }, { now: NOW }), { startDate: '2026-11-24', endDate: '2026-11-30' });
  assert.deepEqual(resolveRange({}, { now: NOW }), { startDate: '2026-11-03', endDate: '2026-11-30' });
  assert.deepEqual(resolveRange({ startDate: '2026-01-01', endDate: '2026-01-31' }), { startDate: '2026-01-01', endDate: '2026-01-31' });
  assert.throws(() => resolveRange({ startDate: '2026-02-01', endDate: '2026-01-01' }), /na de einddatum/);
  assert.throws(() => resolveRange({ startDate: '30daysAgo' }), /JJJJ-MM-DD/);
  assert.deepEqual(resolveRange({ startDate: '30daysAgo', endDate: 'today' }, { relative: true }), { startDate: '30daysAgo', endDate: 'today' });
});

test('scRow and scSeries: named keys, numbers, missing days as zero', () => {
  assert.deepEqual(scRow({ keys: ['q', 'p'], clicks: 2, impressions: 10, ctr: 0.2, position: 3.5 }, ['query', 'page']),
    { query: 'q', page: 'p', clicks: 2, impressions: 10, ctr: 0.2, position: 3.5 });
  assert.deepEqual(scSeries([{ keys: ['2026-11-30'], clicks: 4, impressions: 9 }], { startDate: '2026-11-29', endDate: '2026-11-30' }),
    [{ date: '2026-11-29', clicks: 0, impressions: 0 }, { date: '2026-11-30', clicks: 4, impressions: 9 }]);
});


test('searchConsoleOverview: five queries on the site, shaped for the panel', async () => {
  const requests = [];
  const fetchImpl = async (url, init) => {
    const body = JSON.parse(init.body);
    requests.push(body);
    const dim = body.dimensions?.[0];
    const rows = !dim ? [{ clicks: 10, impressions: 100, ctr: 0.1, position: 4 }]
      : dim === 'query' ? [{ keys: ['stellar'], clicks: 5, impressions: 20, ctr: 0.25, position: 1.2 }] : [];
    return { ok: true, status: 200, text: async () => JSON.stringify({ rows }) };
  };
  const data = await searchConsoleOverview('T', 'sc-domain:x.nl', 7, fetchImpl);
  assert.equal(requests.length, 5);
  assert.ok(requests.every((r) => r.dataState === 'all'));
  assert.equal(data.totals.clicks, 10);
  assert.equal(data.series.length, 7);
  assert.deepEqual(data.queries, [{ query: 'stellar', clicks: 5, impressions: 20, ctr: 0.25, position: 1.2 }]);
  assert.deepEqual(data.pages, []);
});
