---
name: canonical-tags
description: Audits and fixes rel=canonical so each piece of content has one preferred URL. Covers self-referencing canonicals, absolute URLs, conflicts with redirects, noindex, sitemaps and hreflang, URL parameters and duplicates, pagination, and the HTTP Link header canonical for PDFs. Use when someone asks about duplicate content, canonical tag missing, wrong canonical, Google chose different canonical than user, canonical for PDF, or parameter URLs.
license: MIT
---

# Canonical tags

When several URLs show the same content, search engines pick one to index and show. A canonical tag states your preference. This skill makes that preference clear and consistent with every other signal the site sends.

In the audit report: `crawl.canonical` points here.

## When to use
- The audit reports `crawl.canonical`: missing, relative, pointing to another host, pointing to a redirect or error, or more than one tag.
- Search Console says "Duplicate, Google chose different canonical than user" or "Alternate page with proper canonical tag" for pages you want indexed.
- The same product or article is reachable through several paths, parameters or hosts.
- PDFs or other files duplicate an HTML page.

## When not to use
- The duplicate URL should be retired for good: a 301 or 308 is the stronger signal, use `redirects-and-status-codes`.
- The page should not be in search at all: use noindex via `technical-crawl-indexing`.
- Language or region versions of the same page: use `hreflang-international`, then come back to check canonicals agree.
- A whole site move: use `site-migrations`.

## Steps
1. Run `node scripts/audit.mjs https://www.example.com --pages 30` and list every page with a `crawl.canonical` finding.
2. For each page, read the canonical from the served HTML (`curl -s URL | grep -i canonical`) and the headers (`curl -sI URL | grep -i link`). Google only accepts the link element in the `<head>` (https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls).
3. Decide the preferred URL for each group of duplicates with the owner: one protocol, one host, one path form (trailing slash or not), no tracking or sort parameters. Write the rule down so templates, sitemaps and internal links can follow it.
4. Make every indexable page carry exactly one self-referencing canonical with an absolute URL, such as `<link rel="canonical" href="https://www.example.com/shoes/">`. Google recommends a self-referencing canonical on the canonical page as well as canonicals on the duplicates.
5. Point duplicates at the preferred URL. Parameter variants (`?utm_source=`, `?sort=`, session IDs), print versions and mirrored paths should name the clean URL. Filter pages that form a useful page of their own can keep a self canonical.
6. Make the target valid. The canonical URL must return 200, be indexable, not redirect and not be blocked in robots.txt. A canonical that points at a 301 or a noindex page sends mixed signals.
7. Remove conflicts. Google warns against these: using robots.txt or noindex to pick a canonical, using the URL removal tool for it, and naming different canonicals in different places (for example the sitemap lists one URL and the tag names another). Also do not name a URL with a `#fragment` as canonical, and do not set the same canonical on every page of a site.
8. For pagination, give each page in the series its own canonical. Google says not to use page 1 as the canonical for the others (https://developers.google.com/search/docs/specialty/ecommerce/pagination-and-incremental-page-loading).
9. With hreflang, each language version points its canonical at itself or a page in the same language. Google ignores rel=canonical links that carry hreflang, lang, media or type attributes. Never canonicalise a French page to the English one.
10. For PDFs and other non-HTML files, send the canonical as an HTTP header: `Link: <https://www.example.com/guide.pdf>; rel="canonical"`, or point a PDF at the HTML version it duplicates. Pick either the header or the HTML element for a URL, not both.
11. Fix it at the source: the theme or layout head, the SEO plugin's canonical setting, the framework's metadata API (for example an `alternates.canonical` field), or the server config for headers. If JavaScript sets the canonical, Google advises it must not change the value already in the HTML; set it in the server HTML.
12. Ask the user before deploying template-wide canonical changes. A wrong pattern can make every page point at the home page and drop the rest of the site from results.

## Common mistakes

| Mistake | Effect | Fix |
| --- | --- | --- |
| Relative or protocol-relative href | Can resolve to the wrong host | Absolute `https://` URL |
| Two canonical tags (theme plus plugin) | Google may ignore both | Remove one source |
| Canonical to a redirecting URL | Mixed signals | Point at the final 200 URL |
| Canonical on a noindex page | Conflicting instructions | Choose one: canonical or noindex |
| Sitemap URL differs from canonical | Weakens both signals | Generate both from the same rule |
| Canonical tag in `<body>` | Ignored by Google | Move it into `<head>` |

## Checklist
- [ ] Exactly one canonical per indexable page, in the `<head>` or the Link header
- [ ] Absolute URL with the preferred protocol and host
- [ ] Canonical target returns 200, is indexable and does not redirect
- [ ] Parameter, print and mirrored variants point at the clean URL
- [ ] Paginated pages each self-canonical
- [ ] Language versions canonical to themselves, consistent with hreflang
- [ ] Sitemap and internal links use the canonical URLs
- [ ] PDFs that duplicate HTML carry a Link header canonical where needed
- [ ] User approved template changes before deploy

## Example

Before, a tracked product URL has a relative canonical and a second tag from a plugin:

```html
<!-- https://www.example.com/shoes/runner?utm_source=news -->
<head>
  <link rel="canonical" href="/shoes/runner?utm_source=news">
  <link rel="canonical" href="http://example.com/shoes/runner">
</head>
```

After, one absolute canonical to the clean URL:

```html
<head>
  <link rel="canonical" href="https://www.example.com/shoes/runner">
</head>
```

A PDF datasheet that duplicates the HTML page, set in Apache:

```apache
<Files "runner-datasheet.pdf">
  Header set Link "<https://www.example.com/shoes/runner>; rel=\"canonical\""
</Files>
```

## Verify
- Rerun `node scripts/audit.mjs https://www.example.com --pages 30` and confirm `crawl.canonical` is cleared.
- Before deploying a template, test it with `node scripts/audit.mjs https://www.example.com/shoes/runner --html build/shoes/runner.html`.
- In Search Console, use URL Inspection to compare the user-declared canonical with the Google-selected canonical. They can take weeks to agree after a change.

## Limits
- A canonical is a hint. Google says it can choose another URL if other signals disagree.
- The audit sees the tag and header, not which URL Google picked. Only URL Inspection shows that.
- Fixing canonicals consolidates signals; it does not promise better rankings or AI citations.
