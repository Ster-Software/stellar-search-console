// Small pure helpers for the panel: numbers, changes against the period before, bar heights and labels.

/** 12345 → "12.345" (the user's locale); fractional only where asked. */
export const number = (value, digits = 0) => (Number(value) || 0).toLocaleString(undefined, {
  minimumFractionDigits: digits, maximumFractionDigits: digits,
});

/** 0.0345 → "3,5%". */
export const percent = (value) => `${number((Number(value) || 0) * 100, 1)}%`;

/** A Search Console position: one decimal. */
export const position = (value) => number(value, 1);

/**
 * The change from `before` to `now` as { text, tone }: "+12%" in success when better, destructive when worse.
 * `lowerIsBetter` for the position. Null when there was nothing before.
 */
export function change(now, before, { lowerIsBetter = false } = {}) {
  const a = Number(now) || 0;
  const b = Number(before) || 0;
  if (!b) return null;
  const ratio = (a - b) / b;
  if (Math.abs(ratio) < 0.005) return { text: '0%', tone: 'muted' };
  const better = lowerIsBetter ? ratio < 0 : ratio > 0;
  return { text: `${ratio > 0 ? '+' : '−'}${number(Math.abs(ratio) * 100, 0)}%`, tone: better ? 'success' : 'destructive' };
}

/** Bar heights in % of the highest value of `key` (a bar with something is at least 2%). */
export function barHeights(series, key) {
  const max = Math.max(0, ...series.map((d) => Number(d[key]) || 0));
  return series.map((d) => {
    const value = Number(d[key]) || 0;
    if (!max || !value) return 0;
    return Math.max(2, (value / max) * 100);
  });
}

/** "2026-11-30" → "30 nov.". */
export function dayLabel(iso) {
  if (!iso) return '';
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
}

/** A page's address without its site: "https://x.nl/blog/a" → "/blog/a". */
export function pathOf(url) {
  try {
    const u = new URL(url);
    return `${u.pathname}${u.search}` || '/';
  } catch {
    return String(url || '');
  }
}

/** "sc-domain:x.nl" → "x.nl", "https://www.x.nl/" → "www.x.nl". */
export const siteLabel = (siteUrl) => String(siteUrl || '').replace(/^sc-domain:/, '').replace(/^https?:\/\//, '').replace(/\/$/, '');

/** A site's own address to open in the browser. */
export const siteHome = (siteUrl) => (String(siteUrl).startsWith('sc-domain:') ? `https://${siteLabel(siteUrl)}/` : siteUrl);

/** The saved choice when it is still in `ids`, else the first. */
export const pickSaved = (ids, saved) => (ids.includes(saved) ? saved : ids[0] ?? null);
