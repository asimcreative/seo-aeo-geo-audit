---
name: titles-meta-and-headings
description: Audits and fixes the title tag, meta description, H1 and heading order, plus the viewport and charset tags, on one page or across a whole site, and finds titles or descriptions repeated on many pages. Use when someone says "fix my title tags", "meta description too long", "missing H1", "multiple H1s", "duplicate titles", "Google rewrote my title", "heading structure" or "on-page SEO basics".
license: MIT
---

# Titles, meta descriptions and headings

The title, meta description and headings are the first text a search engine and a reader see for a page. This skill checks them, explains what Google actually documents about them, and rewrites them where they are missing, vague or repeated.

In the audit report: `onpage.title`, `onpage.meta-description`, `onpage.h1`, `onpage.heading-order`, `onpage.duplicate-title`, `onpage.duplicate-description`, `onpage.viewport`, `onpage.charset`.

## When to use
- The audit flags a missing, empty, very short or very long title or meta description.
- A page has no H1, several competing H1s, or headings that jump levels (H2 straight to H4).
- Many pages share the same title or description, often from a template default.
- Google shows a different title link than the one written in the page.
- The `<meta name="viewport">` or `<meta charset>` tag is missing or malformed.

## When not to use
- Social preview cards on Facebook, LinkedIn or X look wrong: use `open-graph-social-previews`.
- The page is not indexed at all: use `technical-crawl-indexing` first.
- Duplicate titles come from duplicate URLs (http and https, trailing slash, parameters): fix with `canonical-tags` or `redirects-and-status-codes`.
- You want question headings shaped for snippets and AI answers: use `answer-ready-blocks`.

## Steps
1. Run `node scripts/audit.mjs https://example.com --pages 25` and open `report.md`. List every `onpage.*` finding with its URL.
2. For each flagged page, read the visible content first. The title and H1 must describe what the page really is, not what you wish it ranked for.
3. Write the title: the specific topic first, then the brand, separated by a pipe, hyphen or colon. Avoid "Home", "Untitled" and lists of keywords. Use the same language as the page.
4. Write the meta description as one or two plain sentences that say what the reader gets on the page. Include concrete details (price range, location, format, who it is for). Do not repeat the title word for word.
5. Make sure the page has one clear main heading. Google's title link guide asks for the main title to stand out, for example as the first visible `<h1>`. One visible H1 that matches the title topic is the clearest signal for readers, screen readers and title link generation. Logos, promo banners and sidebar labels should not be H1s.
6. Fix heading order: H2 for main sections, H3 inside an H2, and so on. Do not pick a heading level for its font size; style with CSS instead. Do not use headings for non-heading text such as "Follow us".
7. For duplicates across the site, find the template that produces them (CMS default, layout file, SEO plugin setting) and change it to build the title from the page's own data, such as product name plus category plus brand.
8. Add or fix `<meta charset="utf-8">` as the first element inside `<head>` and `<meta name="viewport" content="width=device-width, initial-scale=1">`. Do not add `maximum-scale=1` or `user-scalable=no`, which block zoom.
9. Test the edited HTML locally with `node scripts/audit.mjs --html path/to/page.html` before deploying.
10. Ask the user before publishing changes to a live site or editing a CMS template used by many pages. Show them the before and after for a sample of pages.

## What the sources say
- Google's title link guide (https://developers.google.com/search/docs/appearance/title-link) says every page should have a `<title>`, that titles should be descriptive and concise, distinct per page, and not stuffed with keywords. It says there is no limit on how long a title element can be; the display is truncated as needed, typically to fit the device width.
- Google builds the title link from several sources, including the `<title>`, the main visible heading, `<h1>` elements, `og:title`, prominent text and anchor text. A title that is vague, obsolete, boilerplate or out of step with the visible H1 is more likely to be replaced.
- Google's snippet guide (https://developers.google.com/search/docs/appearance/snippet) says there is no limit on meta description length, snippets are truncated to fit the device, and the snippet usually comes from page content, with the meta description used when it describes the page better. Identical or similar descriptions on every page are not helpful.
- The audit script flags titles outside roughly 30 to 60 characters and descriptions outside roughly 70 to 160 characters. This is a heuristic for "probably too vague" or "probably cut off", not a Google rule. A 65 character title that reads well is fine.
- MDN (https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/meta) states the charset value must be `utf-8` and the declaring `<meta>` must sit entirely within the first 1024 bytes of the document.

## Where the fix usually lives
| Stack | Where to edit |
| --- | --- |
| Plain HTML | `<head>` of each file, or the shared header include |
| WordPress | SEO plugin title and description templates, plus per-post fields; theme `header.php` must not hard-code a second `<title>` |
| Next.js App Router | `export const metadata` or `generateMetadata()` in `layout` and `page` files; use `title.template` in the root layout for the brand suffix |
| Nuxt | `useHead()` or `useSeoMeta()` in the page, `titleTemplate` in app config |
| Astro, Eleventy, Hugo | layout file `<head>` fed by front matter `title` and `description` |
| Shopify | theme `layout/theme.liquid` uses `page_title` and `page_description`; set per product in the admin "Search engine listing" section |

## Checklist
- [ ] Every indexable page has a non-empty `<title>` that names the page topic.
- [ ] No two indexable pages share the same title unless they are true duplicates handled by canonicals.
- [ ] Each important page has a meta description written for that page.
- [ ] Each page has one visible main heading that agrees with the title.
- [ ] Heading levels do not skip, and headings are used only for headings.
- [ ] `<meta charset="utf-8">` is within the first 1024 bytes of the HTML.
- [ ] `<meta name="viewport" content="width=device-width, initial-scale=1">` is present and does not disable zoom.
- [ ] Only one `<title>` and one meta description are output (check for a theme and a plugin both printing them).

## Example
Before, a template default on every product page:

```html
<head>
  <title>Shop | Example Store</title>
  <meta name="description" content="Welcome to Example Store, the best store for all your needs.">
</head>
<body>
  <h3>Trail Running Shoe X2</h3>
  <h1>Free shipping on orders over $50</h1>
```

After:

```html
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Trail Running Shoe X2, Men's Waterproof | Example Store</title>
  <meta name="description" content="Waterproof trail running shoe with a 6 mm drop and a grippy lug sole. Sizes 7 to 13, free returns within 30 days.">
</head>
<body>
  <h1>Trail Running Shoe X2</h1>
  <p class="promo">Free shipping on orders over $50</p>
  <h2>Features</h2>
  <h2>Sizing</h2>
  <h3>How the X2 fits compared to the X1</h3>
```

Next.js App Router, with the brand added once in the root layout:

```ts
// app/layout.tsx
export const metadata = { title: { template: '%s | Example Store', default: 'Example Store' } };

// app/products/[slug]/page.tsx
export async function generateMetadata({ params }) {
  const p = await getProduct((await params).slug);
  return { title: `${p.name}, ${p.variantLabel}`, description: p.summary };
}
```

## Verify
- Rerun `node scripts/audit.mjs https://example.com --pages 25` and confirm the `onpage.*` findings are gone or explained.
- View the page source (not the inspector) and search for `<title` and `name="description"` to confirm each appears once.
- After Google recrawls, check the result with a `site:` search or the URL Inspection tool in Search Console. Google says title link changes can take a few days to a few weeks.

## Limits
- Google may still rewrite a title or pick a different snippet; both are generated per query. Good tags improve the odds that yours are used, nothing more.
- The character ranges in the audit are rough guides. Real truncation depends on pixel width, device and query.
- The script reads the HTML as served. Titles set only by client-side JavaScript may not be seen; use `javascript-seo` for that case.
- These tags alone do not decide rankings.
