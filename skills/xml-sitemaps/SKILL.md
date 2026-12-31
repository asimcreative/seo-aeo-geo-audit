---
name: xml-sitemaps
description: Checks and fixes XML sitemaps against the sitemaps.org protocol and Google's rules, covering size limits, sitemap index files, honest lastmod dates, which URLs belong in and which stay out, the Sitemap line in robots.txt, and submitting in Search Console. Use when someone asks to create a sitemap, sitemap not found, sitemap errors in Search Console, should I include this page in the sitemap, sitemap index, or lastmod.
license: MIT
---

# XML sitemaps

A sitemap is a list of the URLs you want crawled and indexed, with optional dates. It helps discovery, and Google treats it as a weak canonical signal, so it has to list only the right URLs and tell the truth about dates.

In the audit report: `crawl.sitemap` points here. The audit also uses the sitemap to pick extra pages when you pass `--pages N`, and `llms-txt` drafts from it.

## When to use
- The audit reports `crawl.sitemap`: missing, unreachable, invalid, or not referenced in robots.txt.
- Search Console shows sitemap errors, or "Couldn't fetch".
- The site has grown past one file's limits and needs a sitemap index.
- Every URL in the sitemap shows the same lastmod, or today's date on every build.
- New pages take a long time to be discovered.

## When not to use
- A URL in the sitemap is blocked or noindexed: fix the page first with `technical-crawl-indexing` or `robots-txt-ai-crawlers`.
- The sitemap URLs redirect: fix the redirects or the generator with `redirects-and-status-codes`.
- Choosing between duplicate URLs: use `canonical-tags`; the sitemap should then list the chosen one.
- Per-language alternates in the sitemap: use `hreflang-international`.

## Steps
1. Find the sitemap. Check `robots.txt` for a `Sitemap:` line, then try `/sitemap.xml` and `/sitemap_index.xml`. Run `node scripts/audit.mjs https://www.example.com` and read the `crawl.sitemap` finding.
2. Fetch it with `curl -sI` and `curl -s`. It should answer 200 with an XML content type and parse as XML. A sitemap behind a login, a firewall challenge or a redirect is a common failure.
3. Check the limits. Per the protocol (https://www.sitemaps.org/protocol.html) and Google (https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap): at most 50,000 URLs and 50MB uncompressed per file, UTF-8, `<loc>` under 2,048 characters, absolute URLs, and `&`, `<`, `>`, `'` and `"` entity escaped. Gzip is allowed, but the 50MB limit applies to the uncompressed size.
4. Split large sites with a sitemap index. An index lists up to 50,000 sitemaps, cannot point at another index, and the child sitemaps must sit in the same directory as the index or below it (https://developers.google.com/search/docs/crawling-indexing/sitemaps/large-sitemaps). Splitting by section (pages, posts, products) makes Search Console counts easier to read.
5. Check scope. Per the protocol, a sitemap covers URLs on its own host and protocol, at or below its own directory. Put it at the root unless there is a reason not to.
6. Check every listed URL. Each should return 200, be indexable, be the canonical version, and use the preferred host and protocol. Remove redirects, 404s, noindex pages, parameter duplicates, internal search results, login and cart pages, and staging hosts. Google says to list the canonical URLs you want in results.
7. Make lastmod honest. Google uses it only when it is consistently and verifiably accurate, and it should change for significant edits to the main content, structured data or links, not for a footer or copyright year (https://developers.google.com/search/blog/2023/06/sitemaps-lastmod-ping). Use W3C Datetime: a date such as `2026-12-01`, or a full time with a zone offset. If the real date is not known, leave lastmod out rather than stamping the build time.
8. Drop `<changefreq>` and `<priority>` if you want a lean file. Google ignores both, though other consumers may read them.
9. Fix the source, not the output. The generator usually lives in a CMS setting or plugin, a framework route (for example a `sitemap` file convention in the app directory), or a build script. Make it read real modified dates from the content store and apply the same rules as the canonical tag.
10. Add the sitemap to robots.txt as an absolute URL, for example `Sitemap: https://www.example.com/sitemap.xml`. The line can sit anywhere in the file and can repeat for several sitemaps. Ask the user before editing the live robots.txt.
11. Submit it in the Search Console Sitemaps report and watch for processing errors. Google retired the old sitemap ping endpoint, which now returns 404, so remove any code that calls it.

## What to include and exclude

| Include | Exclude |
| --- | --- |
| Canonical URLs that return 200 | URLs that redirect or return 4xx or 5xx |
| Pages you want in search results | noindex pages and robots.txt blocked paths |
| One version of each page, on the preferred host | Parameter, sort and tracking variants |
| Important PDFs and other indexable files | Internal search results, cart, account and admin pages |
| Paginated list pages that carry unique items | Staging, preview and test hosts |

## Checklist
- [ ] Sitemap answers 200 with valid XML on the preferred host
- [ ] Every file has 50,000 URLs or fewer and is 50MB or less uncompressed
- [ ] Sitemap index used for larger sites, with no nested indexes
- [ ] All `<loc>` values absolute, escaped, canonical and returning 200
- [ ] No noindex, blocked, redirecting or duplicate URLs
- [ ] lastmod reflects real significant changes, or is omitted
- [ ] `Sitemap:` line in robots.txt with an absolute URL
- [ ] Submitted in Search Console with no processing errors

## Example

Before, a generator stamps build time on every URL and includes a redirect and a cart page:

```xml
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>http://example.com/about</loc><lastmod>2026-12-31T09:14:02</lastmod><priority>1.0</priority></url>
  <url><loc>https://www.example.com/cart</loc><lastmod>2026-12-31T09:14:02</lastmod></url>
  <url><loc>https://www.example.com/shoes?sort=price</loc><lastmod>2026-12-31T09:14:02</lastmod></url>
</urlset>
```

After, only canonical URLs, real dates, valid formats:

```xml
<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://www.example.com/about</loc>
    <lastmod>2026-03-18</lastmod>
  </url>
  <url>
    <loc>https://www.example.com/shoes</loc>
    <lastmod>2026-12-02T16:40:00+00:00</lastmod>
  </url>
</urlset>
```

A sitemap index for a larger site:

```xml
<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <sitemap><loc>https://www.example.com/sitemaps/pages.xml</loc></sitemap>
  <sitemap><loc>https://www.example.com/sitemaps/products-1.xml.gz</loc></sitemap>
</sitemapindex>
```

This index sits at `/sitemaps/index.xml`, so its children in `/sitemaps/` are in scope, and robots.txt carries `Sitemap: https://www.example.com/sitemaps/index.xml`.

## Verify
- Rerun `node scripts/audit.mjs https://www.example.com --pages 20` and confirm `crawl.sitemap` is cleared and the sampled pages come from the sitemap.
- Spot-check listed URLs with `curl -s -o /dev/null -w "%{http_code} %{url_effective}\n" URL`, all should be 200 with no redirect.
- In Search Console, open the Sitemaps report and check status, discovered URL count and errors.

## Limits
- A sitemap is a hint. Google does not promise to crawl or index every URL in it.
- The audit checks reachability and format, not whether Google has processed the file. Only Search Console shows that.
- A clean sitemap does not raise rankings by itself.
