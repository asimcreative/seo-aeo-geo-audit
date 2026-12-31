# SEO, AEO and GEO audit: shop.example.com

Audited https://shop.example.com/products/widget on 2026-12-31 with seo-aeo-geo-audit 1.0.0 (local-html mode, 1 page).

**Overall score: 40 / 100.** The score summarises this script's checks. It is not a ranking prediction and not a measure of AI citations. It is capped at 40 because a critical crawl or indexing problem stops the page being found at all; fix that first.

## Scores by area

| Area | Score | Open findings |
| --- | --- | --- |
| Crawl and indexing | `####...... 44` | 3 |
| Titles, meta and headings | `#####..... 48` | 9 |
| Structured data | `#####..... 52` | 6 |
| Content and E-E-A-T signals | `#########. 92` | 1 |
| Answer readiness (AEO) | `########.. 79` | 2 |
| AI search readiness (GEO) | `not checked` | - |
| Speed and page weight | `########.. 84` | 2 |
| Images | `#########. 89` | 2 |
| Links | `#########. 88` | 4 |
| International (hreflang) | `not checked` | - |

## Fix these first

1. **CRITICAL: Page tells search engines not to index it (noindex)**. Remove noindex if this page should appear in search. Check CMS "discourage search engines" settings and staging flags left on after launch. Skill: `technical-crawl-indexing`. `crawl.noindex`
2. **HIGH: Canonical points to another host**. Point the canonical at this site unless the page really is a copy of the other site's page. Skill: `canonical-tags`. `crawl.canonical`
3. **HIGH: No viewport meta tag**. Add <meta name="viewport" content="width=device-width, initial-scale=1"> so the page works on phones. Skill: `titles-meta-and-headings`. `onpage.viewport`
4. **HIGH: JSON-LD block 1 does not parse**. Fix the JSON syntax (trailing commas, unescaped quotes, HTML inside the script). Search engines skip a block that does not parse. Skill: `structured-data-by-page-type`. `schema.parse-error`
5. **HIGH: nosnippet or max-snippet:0 blocks text snippets**. Remove nosnippet / max-snippet:0 unless you mean to stop search engines quoting this page in snippets and AI answers. Skill: `answer-ready-blocks`. `aeo.snippet-controls`
6. **MEDIUM: 2 <title> elements**. Keep one <title> in the <head>; SVG titles do not count. Skill: `titles-meta-and-headings`. `onpage.title`
7. **MEDIUM: No meta description**. Add <meta name="description" content="..."> that summarises the page in one or two sentences. Search engines may use it as the snippet. Skill: `titles-meta-and-headings`. `onpage.meta-description`
8. **MEDIUM: 1 JSON-LD block(s) without a schema.org @context**. Start each block with "@context": "https://schema.org". Skill: `structured-data-by-page-type`. `schema.context`
9. **MEDIUM: Structured data is missing required fields**. Add the missing properties with values that are visible on the page, or remove markup for things the page does not show. Required here means required for that rich result in Google's docs. Skill: `structured-data-by-page-type`. `schema.fields`
10. **MEDIUM: 1 FAQ question(s) in markup not found in the page text**. Structured data must describe visible content. Show the questions on the page or remove them from the markup. Skill: `faq-and-howto`. `schema.faq-not-visible`
11. **MEDIUM: 3 render-blocking script(s) in the <head>**. Add defer (or async for independent scripts), or move them to the end of the body. Skill: `core-web-vitals`. `perf.render-blocking`
12. **MEDIUM: 4 image(s) without width and height**. Set width and height attributes (or CSS aspect-ratio) so the layout does not shift as images load (CLS). Skill: `core-web-vitals`. `perf.image-dimensions`
13. **MEDIUM: Very little text in the HTML (23 words)**. Add the facts, steps and answers a visitor needs. If the text is built by JavaScript, see geo.js-dependence. Skill: `content-quality-eeat`. `content.thin`
14. **MEDIUM: 3 of 4 images have no alt attribute**. Add alt text that says what the image shows; use alt="" for purely decorative images. Skill: `image-seo`. `images.alt`
15. **LOW: No lang attribute on <html>**. Add lang, for example <html lang="en">. It helps screen readers and translation tools. Skill: `technical-crawl-indexing`. `crawl.lang`

14 more finding(s) are listed under "Details by area".

## Site files

- Site files were not fetched in this mode.

## Details by area

### Crawl and indexing: 44

- **CRITICAL** Page tells search engines not to index it (noindex). `crawl.noindex`
  - Found: meta robots: noindex, nosnippet; X-Robots-Tag: none
  - Fix: Remove noindex if this page should appear in search. Check CMS "discourage search engines" settings and staging flags left on after launch.
- **HIGH** Canonical points to another host. `crawl.canonical`
  - Found: https://other.example.net/page
  - Fix: Point the canonical at this site unless the page really is a copy of the other site's page.
- **LOW** No lang attribute on <html>. `crawl.lang`
  - Fix: Add lang, for example <html lang="en">. It helps screen readers and translation tools.
- PASS: Page answers 200 OK
- PASS: No redirects
- PASS: Served over HTTPS

### Titles, meta and headings: 48

- **HIGH** No viewport meta tag. `onpage.viewport`
  - Fix: Add <meta name="viewport" content="width=device-width, initial-scale=1"> so the page works on phones.
- **MEDIUM** 2 <title> elements. `onpage.title`
  - Fix: Keep one <title> in the <head>; SVG titles do not count.
- **MEDIUM** No meta description. `onpage.meta-description`
  - Fix: Add <meta name="description" content="..."> that summarises the page in one or two sentences. Search engines may use it as the snippet.
- **LOW** Title is short (4 characters). `onpage.title`
  - Found: Home
  - Fix: Say what the page is and who it is for; roughly 30 to 60 characters is a common range (heuristic, Google truncates by pixel width).
- **LOW** 2 H1 headings. `onpage.h1`
  - Found: Welcome | Our shop
  - Fix: Use one H1 for the main topic and H2 for sections. Several H1s are allowed in HTML but blur the main topic.
- **LOW** Heading levels skip (1x). `onpage.heading-order`
  - Found: H1 -> H4 ("Latest news")
  - Fix: Go one level at a time (H2 then H3) so the outline reads as a table of contents.
- **LOW** No character set declared. `onpage.charset`
  - Fix: Add <meta charset="utf-8"> as the first element in the <head>.
- **LOW** Open Graph tags missing: og:title, og:description, og:image, og:url. `onpage.open-graph`
  - Fix: Add the missing og: tags so shared links show a proper title, description and image.
- **LOW** No twitter:card meta tag. `onpage.twitter-card`
  - Fix: Add <meta name="twitter:card" content="summary_large_image"> for a large preview on X.

### Structured data: 52

- **HIGH** JSON-LD block 1 does not parse. `schema.parse-error`
  - Found: Expected double-quoted property name in JSON at position 67 (line 1 column 68)
  - Fix: Fix the JSON syntax (trailing commas, unescaped quotes, HTML inside the script). Search engines skip a block that does not parse.
- **MEDIUM** 1 JSON-LD block(s) without a schema.org @context. `schema.context`
  - Fix: Start each block with "@context": "https://schema.org".
- **MEDIUM** Structured data is missing required fields. `schema.fields`
  - Found: Product: offers or review or aggregateRating
  - Fix: Add the missing properties with values that are visible on the page, or remove markup for things the page does not show. Required here means required for that rich result in Google's docs.
- **MEDIUM** 1 FAQ question(s) in markup not found in the page text. `schema.faq-not-visible`
  - Found: Is this question hidden from visitors?
  - Fix: Structured data must describe visible content. Show the questions on the page or remove them from the markup.
- **LOW** Structured data is missing recommended fields. `schema.fields`
  - Found: Product: image, description, brand, sku
  - Fix: Add recommended properties where the page has the information.
- **LOW** No BreadcrumbList on a deeper page. `schema.breadcrumb`
  - Fix: Add visible breadcrumbs and matching BreadcrumbList JSON-LD (Google shows breadcrumb rich results on desktop).
- PASS: 3 JSON-LD block(s): FAQPage, Question, Answer, Product

### Content and E-E-A-T signals: 92

- **MEDIUM** Very little text in the HTML (23 words). `content.thin`
  - Found: Word count is not a ranking factor, but a page needs enough text to answer the question it targets, and AI answers can only quote text they can read.
  - Fix: Add the facts, steps and answers a visitor needs. If the text is built by JavaScript, see geo.js-dependence.

### Answer readiness (AEO): 79

- **HIGH** nosnippet or max-snippet:0 blocks text snippets. `aeo.snippet-controls`
  - Found: noindex, nosnippet
  - Fix: Remove nosnippet / max-snippet:0 unless you mean to stop search engines quoting this page in snippets and AI answers.
- **LOW** No question-style headings. `aeo.question-headings`
  - Found: Answer features match questions. Pages that phrase sections the way people ask are easier to quote.
  - Fix: Where it fits the page, phrase some H2 or H3 headings as the real questions visitors ask, and answer each directly below.
- **INFO** FAQPage markup no longer earns a Google rich result. `aeo.faq`
  - Found: Google stopped showing FAQ rich results on 2026-05-07.
  - Fix: Keep it only if the content is visible and other consumers use it; do not expect a rich result in Google.

### Speed and page weight: 84

- **MEDIUM** 3 render-blocking script(s) in the <head>. `perf.render-blocking`
  - Found: https://cdn.example.net/jquery.js, /tracking.js, /widgets.js
  - Fix: Add defer (or async for independent scripts), or move them to the end of the body.
- **MEDIUM** 4 image(s) without width and height. `perf.image-dimensions`
  - Found: /a.jpg, /b.png, /c.jpg
  - Fix: Set width and height attributes (or CSS aspect-ratio) so the layout does not shift as images load (CLS).
- PASS: HTML is 1 KB

### Images: 89

- **MEDIUM** 3 of 4 images have no alt attribute. `images.alt`
  - Found: /a.jpg, /b.png, /icon.png
  - Fix: Add alt text that says what the image shows; use alt="" for purely decorative images.
- **LOW** 4 JPEG/PNG/GIF images and no WebP or AVIF. `images.formats`
  - Fix: Serve WebP or AVIF (with <picture> fallbacks if needed); they are usually much smaller.

### Links: 88

- **LOW** Only 2 internal link(s) in the HTML. `links.internal-count`
  - Fix: Link to your key pages with normal <a href> links in the navigation and the text. Links added only by JavaScript click handlers are not crawled.
- **LOW** 1 link(s) with no text or label. `links.empty-anchor`
  - Found: /x
  - Fix: Give icon links an aria-label or alt text on the image inside, so the link says where it goes.
- **LOW** 1 link(s) with generic text like "read more". `links.generic-anchor`
  - Found: click here
  - Fix: Use anchor text that names the target ("pricing for teams", not "click here").
- **LOW** 1 link(s) to http:// URLs. `links.insecure`
  - Found: http://insecure.example.org/
  - Fix: Link to https:// versions where they exist.

## Pages audited

| URL | Status | Title chars | Description chars | Words | JSON-LD types | Findings |
| --- | --- | --- | --- | --- | --- | --- |
| https://shop.example.com/products/widget | 200 | 4 | 0 | 23 | FAQPage, Question, Answer, Product | 29 |

## What this audit cannot check

- Local HTML mode: robots.txt, sitemaps, llms.txt, redirects, links and response tests were skipped.
- Real rankings, impressions and clicks (use Google Search Console and Bing Webmaster Tools).
- Field Core Web Vitals (LCP, INP, CLS from real users). The speed checks here are one lab sample and HTML hints; use PageSpeed Insights or the Chrome UX Report for field data.
- Content that JavaScript adds after load. The script reads the HTML the server sends, which is also what many AI crawlers are reported to read.
- Whether any AI system actually cites the site. Track that with dated manual checks and referral traffic in analytics.
- Backlinks, search volume, competitors and search intent.
- Whether structured data is eligible for a rich result in a given search. Confirm with the Rich Results Test.
- How a firewall or CDN treats real crawlers. The bot-response test sends the crawler token from this machine's IP; real crawlers come from their own verified IPs.

How the score works: Each area starts at 100 and loses points per finding: critical 35, high 18, medium 8, low 3, info 0. A page-level finding counts in full when it affects every audited page and half when it affects one. The overall score is the weighted average of the areas that were checked, capped at 40 while a critical crawl or indexing problem (an error status, noindex, a robots.txt block or a redirect failure) remains. It summarises this script's checks; it does not predict rankings or AI citations.
