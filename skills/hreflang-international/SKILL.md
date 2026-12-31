---
name: hreflang-international
description: Audits and fixes hreflang for sites with language or regional versions, in HTML link tags, HTTP Link headers or XML sitemaps. Checks valid language and region codes, self references, return links, x-default and agreement with canonical tags, then writes the corrected markup. Use when someone asks about hreflang errors, no return tags, multilingual SEO, international SEO, wrong country version showing, x-default, or en-gb vs en-us pages.
license: MIT
---

# hreflang for language and region versions

hreflang tells search engines which URL is the right one for a given language or region, so a reader in Germany gets the German page. This skill checks that the annotations are complete, valid and reciprocal, and writes them in the place that suits the site.

In the audit report: `intl.hreflang` points here.

## When to use
- The audit reports `intl.hreflang`: invalid codes, missing self reference, missing return links, relative URLs, or targets that do not return 200.
- Searchers see the wrong language or country version.
- A site is adding a new language or region.
- A site crawler reports "no return tags" or unknown language codes.

## When not to use
- The site has one language and one audience: hreflang adds nothing, skip it.
- The page language is declared wrongly in `<html lang>`: use `technical-crawl-indexing`.
- Duplicate URLs inside one language: use `canonical-tags`.
- Moving language folders to new URLs or domains: use `site-migrations`, then return here.

## Steps
1. Run `node scripts/audit.mjs https://www.example.com --pages 30` and note each `intl.hreflang` finding.
2. List every version of one page and its URL, for example English for the US, English for the UK, German, and a language picker. Build this as a table first; every annotation is generated from it.
3. Check codes against Google's rules (https://developers.google.com/search/docs/specialty/international/localized-versions): a two-letter ISO 639-1 language code, optionally followed by an ISO 3166-1 Alpha 2 region code (`en-GB`, `de-AT`), and optionally an ISO 15924 script (`zh-Hant`). Codes are case-insensitive. A region on its own is invalid. Reserved codes such as `UK` and `EU` are ignored, so use `en-GB` for the United Kingdom. Google also lists `es-419` as unsupported.
4. Make the set complete. Each version must list itself and every other version. If page A names page B, page B must name page A, or Google may ignore the pair.
5. Add `x-default` for the fallback page when no version matches the reader, usually a language picker or the main international page.
6. Use fully qualified URLs with the protocol (`https://www.example.com/de/`), never `/de/` or `//www.example.com/de/`.
7. Check every target URL returns 200, is indexable and is the canonical of its own version. Each version should carry a self-referencing canonical. A page whose canonical points to another language breaks the cluster.
8. Choose one method and use it for the whole set. Google treats HTML link tags, HTTP headers and sitemap entries as equivalent, and gains nothing from using all three. HTML suits most sites, headers suit PDFs, and the sitemap suits large sites where adding tags to every head is hard.
9. Fix it where it is generated: the multilingual plugin or CMS locale settings, the framework's metadata alternates field (for example `alternates.languages`), the i18n routing config, or the sitemap generator. Generate all versions from one locale table so return links cannot drift.
10. Ask the user before deploying, because a bad template can annotate thousands of pages at once.
11. Remember what hreflang does not do. Google says it does not use hreflang or `<html lang>` to detect a page's language; it reads the content. hreflang only helps pick which version to show. It is also not a redirect: do not auto-redirect readers by IP or browser language in a way that hides other versions from crawlers.

## Common errors

| Error | Example | Fix |
| --- | --- | --- |
| Region only | `hreflang="gb"` | `hreflang="en-GB"` |
| Reserved region | `hreflang="en-UK"` | `hreflang="en-GB"` |
| Underscore | `hreflang="en_US"` | `hreflang="en-US"` |
| Missing self reference | US page lists only UK and DE | Add the US entry to the US page |
| No return link | DE lists EN, EN does not list DE | Generate both from one table |
| Relative URL | `href="/de/"` | `href="https://www.example.com/de/"` |
| Target redirects or 404s | `/fr/` redirects to `/fr-fr/` | Use the final 200 URL |
| Canonical to another language | DE canonical points to EN | DE canonical points to DE |

## Checklist
- [ ] Every code is a valid language, or language-region, or language-script
- [ ] Each version lists itself and all others
- [ ] Every pair is reciprocal
- [ ] `x-default` points at a sensible fallback
- [ ] All hrefs absolute, returning 200, indexable and self-canonical
- [ ] One method used for the set
- [ ] Annotations generated from one locale table
- [ ] User approved the change before deploy

## Example

Before, on `https://www.example.com/en-us/pricing`:

```html
<link rel="alternate" hreflang="en-UK" href="/en-gb/pricing">
<link rel="alternate" hreflang="de" href="https://www.example.com/de/preise">
```

After, the same block on all three versions:

```html
<link rel="alternate" hreflang="en-US" href="https://www.example.com/en-us/pricing">
<link rel="alternate" hreflang="en-GB" href="https://www.example.com/en-gb/pricing">
<link rel="alternate" hreflang="de" href="https://www.example.com/de/preise">
<link rel="alternate" hreflang="x-default" href="https://www.example.com/pricing">
```

The same set in an XML sitemap, one `<url>` per version, each repeating the full list:

```xml
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
  <url>
    <loc>https://www.example.com/de/preise</loc>
    <xhtml:link rel="alternate" hreflang="en-US" href="https://www.example.com/en-us/pricing"/>
    <xhtml:link rel="alternate" hreflang="en-GB" href="https://www.example.com/en-gb/pricing"/>
    <xhtml:link rel="alternate" hreflang="de" href="https://www.example.com/de/preise"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="https://www.example.com/pricing"/>
  </url>
</urlset>
```

For a PDF, the HTTP header form:

```http
Link: <https://www.example.com/en/guide.pdf>; rel="alternate"; hreflang="en", <https://www.example.com/de/guide.pdf>; rel="alternate"; hreflang="de"
```

## Verify
- Rerun `node scripts/audit.mjs https://www.example.com --pages 30` and confirm `intl.hreflang` is cleared on each version.
- Fetch two versions and diff their hreflang blocks; they should list the same URLs.
- Use URL Inspection in Search Console on a translated page and check the Google-selected canonical is that page, not another language.

## Limits
- The audit checks the pages it fetches. It cannot see every version on a large site or how Google clustered them.
- Google can still show another version if it judges it better for the searcher.
- Other search engines may read hreflang differently or rely on other signals.
- Correct hreflang helps the right version appear; it does not add traffic by itself.
