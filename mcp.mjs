// The Search Console extension's tools for agents: sites, search analytics, URL inspection and sitemaps. All
// read-only; they use the login of the Search Console panel.
import { tools, z } from 'stellar/extension';
import { resolveRange } from './lib/dates.mjs';
import { scRow } from './lib/overview.mjs';
import * as google from './lib/searchConsole.mjs';
import { withToken } from './lib/session.mjs';

const NOT_LOGGED_IN = 'Niet ingelogd bij Google. De gebruiker logt in via het paneel (⌘P → "Search Console: openen").';

/** Errors as the agent should read them. */
const run = (fn) => async (args, context) => {
  try {
    return await fn(args, context);
  } catch (error) {
    if (error.kind === 'auth') throw new Error(NOT_LOGGED_IN);
    throw error;
  }
};

const range = {
  startDate: z.string().optional().describe('Begindatum JJJJ-MM-DD'),
  endDate: z.string().optional().describe('Einddatum JJJJ-MM-DD (standaard gisteren)'),
  days: z.number().int().min(1).max(480).optional().describe('Zonder datums: de laatste N dagen tot gisteren (standaard 28)'),
};
const siteInput = z.string().min(1).describe('De site zoals search_console_sites hem geeft, bv. "sc-domain:voorbeeld.nl" of "https://www.voorbeeld.nl/"');

tools.register('sites', {
  title: 'Search Console-sites',
  description: 'De sites (properties) in Google Search Console van het ingelogde account, met het toegangsniveau.',
  readOnly: true,
  run: run(() => withToken((token) => google.sites(token))),
});

const SC_DIMENSIONS = ['query', 'page', 'country', 'device', 'date', 'searchAppearance'];
const SC_OPERATORS = ['equals', 'notEquals', 'contains', 'notContains', 'includingRegex', 'excludingRegex'];

tools.register('query', {
  title: 'Search Console-zoekprestaties',
  description: 'Klikken, vertoningen, CTR (0–1) en gemiddelde positie uit Google Search Console, gegroepeerd op dimensies '
    + '(zoekopdracht, pagina, land, apparaat, datum). Zonder dimensies: de totalen. Filters beperken op een dimensie. '
    + 'De gegevens lopen 2–3 dagen achter; recente dagen kunnen nog veranderen.',
  input: {
    site: siteInput,
    dimensions: z.array(z.enum(SC_DIMENSIONS)).max(4).optional().describe('Waarop groeperen, bv. ["query"] of ["page","query"]'),
    filters: z.array(z.object({
      dimension: z.enum(['query', 'page', 'country', 'device', 'searchAppearance']),
      operator: z.enum(SC_OPERATORS).default('contains'),
      expression: z.string().describe('De waarde; land als ISO 3166-1 alpha-3 ("nld"), apparaat als DESKTOP/MOBILE/TABLET'),
    })).max(5).optional().describe('Alle filters moeten gelden'),
    type: z.enum(['web', 'image', 'video', 'news', 'discover', 'googleNews']).optional().describe('Soort zoekresultaat (standaard web)'),
    rowLimit: z.number().int().min(1).max(5000).optional().describe('Hoeveel rijen (standaard 100)'),
    startRow: z.number().int().min(0).optional().describe('Voor de volgende pagina rijen'),
    ...range,
  },
  readOnly: true,
  run: run(({ site, dimensions = [], filters = [], type, rowLimit = 100, startRow, ...dates }) => withToken(async (token) => {
    const { startDate, endDate } = resolveRange(dates);
    const request = {
      startDate, endDate, dimensions, rowLimit, dataState: 'all',
      ...(startRow ? { startRow } : {}),
      ...(type ? { type } : {}),
      ...(filters.length ? { dimensionFilterGroups: [{ groupType: 'and', filters }] } : {}),
    };
    const rows = await google.searchAnalytics(token, site, request);
    return { site, startDate, endDate, rows: rows.map((r) => scRow(r, dimensions)) };
  })),
});

tools.register('inspect_url', {
  title: 'URL inspecteren',
  description: 'Hoe Google één URL van een Search Console-site ziet: geïndexeerd of niet en waarom, laatste crawl, '
    + 'canonieke URL (van de site en van Google), robots.txt, mobiele bruikbaarheid en rich results. Max. ~2000 per dag per site.',
  input: {
    site: siteInput,
    url: z.string().url().describe('De volledige URL van de pagina, binnen die site'),
    language: z.string().optional().describe('Taal van de meldingen, bv. "nl" of "en-US" (standaard nl)'),
  },
  readOnly: true,
  run: run(({ site, url, language }) => withToken((token) => google.inspectUrl(token, site, url, language || 'nl'))),
});

tools.register('sitemaps', {
  title: 'Sitemaps',
  description: 'De sitemaps die voor een Search Console-site zijn ingediend: wanneer gelezen, fouten, waarschuwingen en aantallen.',
  input: { site: siteInput },
  readOnly: true,
  run: run(({ site }) => withToken((token) => google.sitemaps(token, site))),
});
