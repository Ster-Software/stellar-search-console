---
name: search-console
description: How Stellar's Search Console extension works - the user's Google Search Console sites in a panel (clicks, impressions, CTR and position over 7, 28 or 90 days against the period before, clicks per day, top queries and pages), logged in with their own OAuth client, and read-only tools to list sites, query search performance by query, page, country, device or date, inspect a URL and read the sitemaps. Use when a message starts with /search-console or $search-console, or when asked how a site does in Google search, which queries or pages bring clicks, why a page is not indexed, or whether the sitemaps are read.
---

# How Search Console works

Search Console is a Stellar extension that shows the search performance of the user's sites from Google Search
Console. Its panel (⌘P → "Search Console: openen") has a bar with the site and the period (7, 28 or 90 days up to
yesterday) and below it: clicks, impressions, CTR and average position, each against the period before, clicks per
day, and the top 25 queries and pages (a page opens in a browser tab). Everything is read-only: the extension never
changes anything in Search Console.

## Signing in

The extension logs in with the user's own OAuth client (a "Desktop app" client from their Google Cloud project, with
the Google Search Console API on), filled in in the panel, then a Google login in the browser. The client and the
tokens are kept in the extension's secrets (the keychain). This is all the user's: the panel walks them through it,
and when an API is off it says which one, with a button to turn it on. When a tool answers that there is no login,
tell the user to open the panel and log in; there is nothing to fix in code.

## Tools

- `search_console_sites`: the verified sites (properties) of the account with their permission level. Every other
  tool takes `site` exactly as this gives it: `sc-domain:example.com` for a domain property,
  `https://www.example.com/` for a URL prefix.
- `search_console_query`: clicks, impressions, CTR (0–1) and average position. `dimensions` (up to 4 of `query`,
  `page`, `country`, `device`, `date`, `searchAppearance`) groups the rows; without them you get the totals.
  `filters` narrow on a dimension (`equals`, `contains`, `includingRegex`, …; all must hold; a country as ISO
  alpha-3 like `nld`, a device as `DESKTOP`/`MOBILE`/`TABLET`). `type` is the kind of result (`web` by default,
  `image`, `video`, `news`, `discover`, `googleNews`). Dates: `startDate`/`endDate` as YYYY-MM-DD, or `days` (the
  last N days up to yesterday, 28 by default). `rowLimit` (100 by default, up to 5000) and `startRow` page through.
- `search_console_inspect_url`: how Google sees one URL of the site: indexed or not and why, the last crawl, the
  canonical (the site's and Google's), robots.txt, mobile usability and rich results. About 2000 a day per site.
- `search_console_sitemaps`: the submitted sitemaps, when they were read, errors, warnings and counts.

## Typical flows

- "How is the site doing": `search_console_sites`, then `search_console_query` without dimensions for this period
  and once more with the dates of the period before (one range per call), and with `["query"]` or `["page"]` for what drives it.
- A page that loses traffic: `search_console_query` with `["date"]` and a `page` filter, then `["query"]` with the
  same filter to see which queries dropped.
- A page that doesn't show up: `search_console_inspect_url` for that URL, and `search_console_sitemaps` to see
  whether it is in a sitemap that Google reads.

Search Console data runs 2–3 days behind and the last days can still change; say so when you compare recent days.
