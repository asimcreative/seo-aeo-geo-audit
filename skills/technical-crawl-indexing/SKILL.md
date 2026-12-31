---
name: technical-crawl-indexing
description: Finds and fixes what stops a page or a whole site from being crawled and indexed, such as a stray noindex in the meta robots tag or the X-Robots-Tag header, a missing or wrong html lang, www and non-www hosts that both answer, and crawl waste on large sites. Use when someone asks why is my page not indexed, page not showing on Google, Excluded by noindex tag, check indexability, crawl audit, or www vs non-www.
license: MIT
---

# Crawl and indexing checks

A page can only rank or be quoted if a crawler can fetch it and is allowed to index it. This skill finds the switch that is blocking a page, shows where that switch usually lives, and fixes it.

In the audit report: findings `crawl.noindex`, `crawl.lang` and `crawl.host` point here. A `crawl.status` or `crawl.redirects` finding belongs to `redirects-and-status-codes`, and `crawl.robots-blocked` belongs to `robots-txt-ai-crawlers`.

## When to use
- A page is missing from search results, or Search Console says it is excluded by a noindex tag.
- The audit flags `crawl.noindex`, `crawl.lang` or `crawl.host`.
- Both `example.com` and `www.example.com` (or http and https) serve the same site.
- A large site has many URLs that Google discovers but does not index.
- Before launch, to confirm staging blocks were removed.

## When not to use
- The problem is a robots.txt rule or an AI crawler policy: use `robots-txt-ai-crawlers`.
- The page returns a 3xx, 4xx or 5xx, or redirects in a chain: use `redirects-and-status-codes`.
- Several URLs show the same content and you need to pick one: use `canonical-tags`.
- The HTML is fine but the content only appears after JavaScript runs: use `javascript-seo`.
- The sitemap is missing or wrong: use `xml-sitemaps`.
- The whole site is moving to a new domain or URL structure: use `site-migrations`.

## Steps
1. Run `node scripts/audit.mjs https://www.example.com/page --pages 20` and read the crawl section of `report.md`. Note which URLs carry each finding.
2. Fetch the raw response yourself so you see what a crawler sees: `curl -sI https://www.example.com/page` for headers and `curl -s https://www.example.com/page | head -50` for the head. Confirm the final status is 200. If it is not, stop and switch to `redirects-and-status-codes`.
3. Confirm robots.txt allows the URL. Google states that a crawler must be able to fetch the page to see a noindex rule, and a page blocked in robots.txt can still be indexed without its content if other pages link to it (https://developers.google.com/search/docs/crawling-indexing/block-indexing). Never pair a robots.txt block with noindex on the same URL.
4. Look for noindex in all three places: `<meta name="robots">`, crawler-specific meta tags such as `<meta name="googlebot">`, and the `X-Robots-Tag` response header. The value `none` also means noindex. The header is the only option for PDFs and other non-HTML files.
5. Check whether JavaScript adds or removes a robots meta tag. Google says that when it finds noindex in the original HTML it may skip rendering, so removing noindex with JavaScript does not work (https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics). The served HTML must be correct on its own.
6. Find the source of the noindex before editing anything. Common places: a CMS visibility setting (for example the WordPress option that discourages search engines), a per-page toggle in an SEO plugin, framework metadata such as a `robots` field in a page's metadata export, a server rule that adds `X-Robots-Tag`, or a CDN or hosting rule left over from staging.
7. Ask the user before changing anything on the live site. Explain which pages will become indexable, because removing noindex from the wrong template can expose thin, private or duplicate pages.
8. Check `<html lang>`. It should exist on every page and hold a valid BCP 47 tag that matches the main language of the text, such as `en`, `en-GB` or `fr`. The W3C advises always declaring it on the html element (https://www.w3.org/International/questions/qa-html-language-declarations). Google says it does not use the lang attribute to detect a page's language (https://developers.google.com/search/docs/specialty/international/localized-versions), so fix it for screen readers, browsers, translation tools and other consumers, and do not expect a ranking change. The fix lives in the root layout or base template.
9. Check host consolidation. Request all four variants (`http://example.com`, `http://www.example.com`, `https://example.com`, `https://www.example.com`). Exactly one should answer 200 and the other three should 301 or 308 straight to it in one hop. The canonical tag, sitemap URLs and internal links must all use that same host. Ask the user which host is preferred before adding redirects, then write them with `redirects-and-status-codes`.
10. Treat crawl budget as a large-site topic only. Google's crawl budget guide is written for sites with roughly a million or more pages changing weekly, ten thousand or more changing daily, or many URLs stuck in "Discovered - currently not indexed" (https://developers.google.com/search/docs/crawling-indexing/large-site-managing-crawl-budget). For those sites: consolidate duplicates, return 404 or 410 for removed pages, fix soft 404s, avoid redirect chains, keep sitemaps current and support 304 responses. Google notes that noindex does not save crawl budget, because the page is still requested.
11. Use URL Inspection in Search Console on one affected URL (https://support.google.com/webmasters/answer/9012289). Read "Crawl allowed?", "Page fetch", "Indexing allowed?" and the Google-selected canonical. Run a Live test after the fix, then use Request indexing. Requests have a daily quota and do not guarantee indexing, so for many URLs submit a sitemap instead.

## Where the fix usually lives

| Symptom | Usual source | Fix |
| --- | --- | --- |
| `<meta name="robots" content="noindex">` on every page | CMS site visibility setting or staging flag | Turn the setting off in production |
| noindex on some templates | SEO plugin defaults for tags, archives or a post type | Change the template default, keep noindex where pages are thin on purpose |
| `X-Robots-Tag: noindex` header | Server config, CDN rule, hosting preview setting | Remove the rule for production hosts only |
| Missing `lang` | Root layout or base template | Add `lang` to the `<html>` element |
| Two hosts answer 200 | DNS and server both configured, no redirect | One-hop 301 or 308 to the preferred host |

## Checklist
- [ ] Final status of the URL is 200
- [ ] robots.txt allows the URL for Googlebot and the other crawlers the user wants
- [ ] No noindex or none in meta robots, crawler-specific meta tags or `X-Robots-Tag`
- [ ] Noindex is not added or removed by JavaScript
- [ ] Source of each noindex found and the user agreed before it was changed
- [ ] `<html lang>` present, valid and matching the content
- [ ] One host answers 200, the other variants redirect to it in one hop
- [ ] Canonical, sitemap and internal links all use the preferred host
- [ ] URL Inspection shows crawl allowed, page fetch successful, indexing allowed

## Example

Before, a production page still carries its staging settings:

```http
HTTP/1.1 200 OK
Content-Type: text/html; charset=utf-8
X-Robots-Tag: noindex, nofollow
```

```html
<html>
<head>
  <meta name="robots" content="noindex">
  <link rel="canonical" href="https://example.com/pricing">
</head>
```

After, the header rule is removed for the production host, the meta tag is gone, the lang is set, and the canonical uses the preferred `www` host:

```http
HTTP/1.1 200 OK
Content-Type: text/html; charset=utf-8
```

```html
<html lang="en">
<head>
  <link rel="canonical" href="https://www.example.com/pricing">
</head>
```

If the header came from Nginx, the line to delete looks like `add_header X-Robots-Tag "noindex, nofollow";`. On Apache it looks like `Header set X-Robots-Tag "noindex, nofollow"`.

## Verify
- Rerun `node scripts/audit.mjs https://www.example.com/page` and confirm `crawl.noindex`, `crawl.lang` and `crawl.host` are gone.
- To check a template fix before deploying, run `node scripts/audit.mjs https://www.example.com/page --html build/pricing.html`.
- `curl -sI` each host variant and confirm one 200 and three single-hop redirects.
- In Search Console, run a URL Inspection Live test, then watch the Page indexing report over the following weeks.

## Limits
- The audit sees the served HTML and headers only. It cannot see Search Console data, Google's chosen canonical or how long reindexing will take.
- An indexable page is not a promise of ranking, traffic or AI citations. Google decides what it indexes.
- Other search engines may treat noindex and lang differently from Google.
