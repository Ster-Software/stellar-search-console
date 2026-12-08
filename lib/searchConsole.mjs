// Google Search Console, read-only: the sites of the account, search analytics, URL inspection and sitemaps.
import { siteLabel } from '../shared/format.js';
import { call } from './api.mjs';

const SEARCH_CONSOLE = 'https://www.googleapis.com/webmasters/v3';
const URL_INSPECTION = 'https://searchconsole.googleapis.com/v1/urlInspection/index:inspect';

const site = (siteUrl) => `${SEARCH_CONSOLE}/sites/${encodeURIComponent(siteUrl)}`;

/** The Search Console properties of the account: [{ siteUrl, permissionLevel }], verified ones only, sorted. */
export async function sites(token, fetchImpl) {
  const data = await call(`${SEARCH_CONSOLE}/sites`, { token, fetchImpl });
  return (data?.siteEntry || [])
    .filter((s) => s.permissionLevel !== 'siteUnverifiedUser')
    .map((s) => ({ siteUrl: s.siteUrl, permissionLevel: s.permissionLevel }))
    .sort((a, b) => siteLabel(a.siteUrl).localeCompare(siteLabel(b.siteUrl)));
}

/** Search analytics: rows of { keys, clicks, impressions, ctr, position }. */
export async function searchAnalytics(token, siteUrl, request, fetchImpl) {
  const data = await call(`${site(siteUrl)}/searchAnalytics/query`, { token, method: 'POST', body: request, fetchImpl });
  return data?.rows || [];
}

/** How Google sees one URL of the site (indexed, crawled, canonical, mobile, rich results). */
export async function inspectUrl(token, siteUrl, inspectionUrl, languageCode = 'nl', fetchImpl) {
  const data = await call(URL_INSPECTION, {
    token, method: 'POST', body: { siteUrl, inspectionUrl, languageCode }, fetchImpl,
  });
  return data?.inspectionResult || null;
}

/** The sitemaps submitted for the site. */
export async function sitemaps(token, siteUrl, fetchImpl) {
  const data = await call(`${site(siteUrl)}/sitemaps`, { token, fetchImpl });
  return data?.sitemap || [];
}
