# SEO, AEO and GEO audit: aymeetech.com

Audited https://aymeetech.com/ on 2026-12-31 with seo-aeo-geo-audit 1.0.0 (full mode, 5 pages).

**Overall score: 97 / 100.** The score summarises this script's checks. It is not a ranking prediction and not a measure of AI citations.

## Scores by area

| Area | Score | Open findings |
| --- | --- | --- |
| Crawl and indexing | `########## 100` | 0 |
| Titles, meta and headings | `#########. 89` | 5 |
| Structured data | `########## 97` | 1 |
| Content and E-E-A-T signals | `########## 100` | 0 |
| Answer readiness (AEO) | `########## 98` | 1 |
| AI search readiness (GEO) | `########## 97` | 1 |
| Speed and page weight | `########## 95` | 1 |
| Images | `########## 100` | 0 |
| Links | `########## 100` | 0 |
| International (hreflang) | `not checked` | - |

## Fix these first

1. **MEDIUM: 7 image(s) without width and height** (1 of 5 pages). Set width and height attributes (or CSS aspect-ratio) so the layout does not shift as images load (CLS). Skill: `core-web-vitals`. `perf.image-dimensions`
2. **LOW: llms.txt has no markdown link lists**. Serve a markdown file at /llms.txt: "# Name", a "> summary" line, then "## Section" headings with "- [Page](url): note" lists. Run scripts/llms-txt.mjs to draft one. Skill: `llms-txt`. `geo.llms-txt`
3. **LOW: Open Graph tags missing: og:image** (4 of 5 pages). Add the missing og: tags so shared links show a proper title, description and image. Skill: `open-graph-social-previews`. `onpage.open-graph`
4. **LOW: Title may be cut off in results (68 characters)** (3 of 5 pages). Put the important words first and trim toward 60 characters (heuristic). Skill: `titles-meta-and-headings`. `onpage.title`
5. **LOW: Meta description may be cut off (164 characters)** (2 of 5 pages). Lead with the key point and trim toward 160 characters (heuristic). Skill: `titles-meta-and-headings`. `onpage.meta-description`
6. **LOW: The title repeats a segment** (1 of 5 pages). "aymeetech" appears twice, usually because both the page and the site template add the brand. Remove one. Skill: `titles-meta-and-headings`. `onpage.title`
7. **LOW: Heading levels skip (1x)** (1 of 5 pages). Go one level at a time (H2 then H3) so the outline reads as a table of contents. Skill: `titles-meta-and-headings`. `onpage.heading-order`
8. **LOW: Structured data is missing recommended fields** (all 5 pages). Add recommended properties where the page has the information. Skill: `structured-data-by-page-type`. `schema.fields`
9. **LOW: No question-style headings** (1 of 5 pages). Where it fits the page, phrase some H2 or H3 headings as the real questions visitors ask, and answer each directly below. Skill: `answer-ready-blocks`. `aeo.question-headings`

## AI crawler access

What robots.txt allows for https://aymeetech.com/. "Kind" is what the crawler owner says the token is for.

| Crawler token | Owner | Kind | robots.txt | Rule |
| --- | --- | --- | --- | --- |
| Googlebot | Google | search | allowed | `Allow: /` |
| Bingbot | Microsoft | search | allowed | `Allow: /` |
| OAI-SearchBot | OpenAI | search | allowed | `Allow: /` |
| ChatGPT-User | OpenAI | user | allowed | `Allow: /` |
| GPTBot | OpenAI | training | allowed | `Allow: /` |
| Claude-SearchBot | Anthropic | search | allowed | `Allow: /` |
| Claude-User | Anthropic | user | allowed | `Allow: /` |
| ClaudeBot | Anthropic | training | allowed | `Allow: /` |
| PerplexityBot | Perplexity | search | allowed | `Allow: /` |
| Perplexity-User | Perplexity | user | allowed | `Allow: /` |
| Google-Extended | Google | control | allowed | `Allow: /` |
| Applebot | Apple | search | allowed | `Allow: /` |
| Applebot-Extended | Apple | control | allowed | `Allow: /` |
| meta-webindexer | Meta | search | allowed | `Allow: /` |
| meta-externalagent | Meta | training | allowed | `Allow: /` |
| meta-externalfetcher | Meta | user | allowed | `Allow: /` |
| Amzn-SearchBot | Amazon | search | allowed | `Allow: /` |
| Amzn-User | Amazon | user | allowed | `Allow: /` |
| Amazonbot | Amazon | training | allowed | `Allow: /` |
| DuckAssistBot | DuckDuckGo | search | allowed | `Allow: /` |
| MistralAI-Index | Mistral | search | allowed | `Allow: /` |
| MistralAI-User | Mistral | user | allowed | `Allow: /` |
| MistralAI-Training | Mistral | training | allowed | `Allow: /` |
| CCBot | Common Crawl | training | allowed | `Allow: /` |

Server response to AI crawler user agents (sent from this machine, so a CDN may treat real crawlers differently): normal request 200; OAI-SearchBot 200, ChatGPT-User 200, Claude-SearchBot 200, PerplexityBot 200.

## Site files

- robots.txt: HTTP 200, 9 group(s), 1 Sitemap line(s).
- Sitemap: 305 URL(s) found; tried https://aymeetech.com/sitemap.xml (200).
- llms.txt: HTTP 200, format problems (9 section(s), 0 link(s)).
- www.aymeetech.com: HTTP 200, ends at https://aymeetech.com/.
- Internal link sample: 20 checked, 0 broken.
- Estimated page weight: 1111 KB from 23 of 23 resources named in the HTML. HTML plus scripts, stylesheets, images and preloads named in the HTML, as transferred. Excludes files loaded later by scripts or CSS (fonts, background images, lazy content).

## Details by area

### Crawl and indexing: 100

- PASS: robots.txt found and parses cleanly
- PASS: Sitemap lists 305 URL(s)
- PASS: http:// redirects to https://
- PASS: www.aymeetech.com redirects to aymeetech.com
- PASS: Page answers 200 OK (5 pages)
- PASS: No redirects (5 pages)
- PASS: Served over HTTPS (5 pages)
- PASS: Indexable (no noindex in meta robots or X-Robots-Tag) (5 pages)
- PASS: html lang="en" (5 pages)
- PASS: Self-referencing absolute canonical (5 pages)
- PASS: robots.txt allows Googlebot and Bingbot (5 pages)

### Titles, meta and headings: 89

- **LOW** Open Graph tags missing: og:image (4 of 5 pages). `onpage.open-graph`
  - Fix: Add the missing og: tags so shared links show a proper title, description and image.
  - Pages: https://aymeetech.com/product-photography-malaysia/, https://aymeetech.com/blog/category/software-development/, https://aymeetech.com/2026/12/25/internal-linking-strategy-guide/, https://aymeetech.com/2026/10/16/design-system-creation-guide/
- **LOW** Title may be cut off in results (68 characters) (3 of 5 pages). `onpage.title`
  - Found: Product Photography for Malaysian E-Commerce | Aymeetech | Aymeetech
  - Fix: Put the important words first and trim toward 60 characters (heuristic).
  - Pages: https://aymeetech.com/product-photography-malaysia/, https://aymeetech.com/2026/12/25/internal-linking-strategy-guide/, https://aymeetech.com/2026/10/16/design-system-creation-guide/
- **LOW** Meta description may be cut off (164 characters) (2 of 5 pages). `onpage.meta-description`
  - Found: Professional product photography for Malaysian e-commerce businesses. Shopee, Lazada, and catalog-ready images at rates below KL studio prices. Delivered digitally.
  - Fix: Lead with the key point and trim toward 160 characters (heuristic).
  - Pages: https://aymeetech.com/product-photography-malaysia/, https://aymeetech.com/2026/12/25/internal-linking-strategy-guide/
- **LOW** The title repeats a segment (1 of 5 pages). `onpage.title`
  - Found: Product Photography for Malaysian E-Commerce | Aymeetech | Aymeetech
  - Fix: "aymeetech" appears twice, usually because both the page and the site template add the brand. Remove one.
  - Pages: https://aymeetech.com/product-photography-malaysia/
- **LOW** Heading levels skip (1x) (1 of 5 pages). `onpage.heading-order`
  - Found: H1 -> H3 ("Platform Engineering in 2026: What It Is")
  - Fix: Go one level at a time (H2 then H3) so the outline reads as a table of contents.
  - Pages: https://aymeetech.com/blog/category/software-development/
- PASS: Every audited page has its own title
- PASS: Every audited page has its own meta description
- PASS: One H1 with text (5 pages)
- PASS: Viewport meta present (5 pages)
- PASS: Character set declared (5 pages)
- PASS: twitter:card="summary_large_image" (5 pages)

### Structured data: 97

- **LOW** Structured data is missing recommended fields (all 5 pages). `schema.fields`
  - Found: WebSite: alternateName
  - Fix: Add recommended properties where the page has the information.
- PASS: 3 JSON-LD block(s): WebSite, SearchAction, Organization, LocalBusiness, ImageObject, Place, Country, PostalAddress, GeoCoordinates, ContactPoint, OpeningHoursSpecification, QuantitativeValue, OfferCatalog, Offer, Service, AggregateRating, WebPage, SpeakableSpecification, BreadcrumbList, ListItem (5 pages)
- PASS: All JSON-LD blocks parse (5 pages)

### Content and E-E-A-T signals: 100

- PASS: 1421 words of text in the HTML (5 pages)
- PASS: Author signal found (2 pages)
- PASS: Date signal found (2 pages)

### Answer readiness (AEO): 98

- **LOW** No question-style headings (1 of 5 pages). `aeo.question-headings`
  - Found: Answer features match questions. Pages that phrase sections the way people ask are easier to quote.
  - Fix: Where it fits the page, phrase some H2 or H3 headings as the real questions visitors ask, and answer each directly below.
  - Pages: https://aymeetech.com/
- **INFO** FAQPage markup no longer earns a Google rich result (1 of 5 pages). `aeo.faq`
  - Found: Google stopped showing FAQ rich results on 2026-05-07.
  - Fix: Keep it only if the content is visible and other consumers use it; do not expect a rich result in Google.
  - Pages: https://aymeetech.com/product-photography-malaysia/
- PASS: 24 list(s), 0 table(s) (5 pages)
- PASS: No snippet restrictions in robots directives (5 pages)
- PASS: 1 question heading(s) followed by a short answer paragraph (4 pages)

### AI search readiness (GEO): 97

- **LOW** llms.txt has no markdown link lists. `geo.llms-txt`
  - Found: No markdown links to pages. Sections without a link list: Company, Services, How We Work, Key Pages, Service Pages, Blog Categories, Frequently Asked Questions, Social Profiles, RSS Feed.
  - Fix: Serve a markdown file at /llms.txt: "# Name", a "> summary" line, then "## Section" headings with "- [Page](url): note" lists. Run scripts/llms-txt.mjs to draft one.
- **INFO** No AI training opt-outs in robots.txt. `geo.training-bots`
  - Found: Allowing or blocking training crawlers is a business choice; it does not affect normal search results.
  - Fix: Decide on a policy and run scripts/ai-crawlers.mjs --policy search-only (or open, closed) to draft the rules.
- PASS: AI search and answer crawlers are allowed for the start page
- PASS: AI crawler user agents get the same 200 response
- PASS: Organization entity with name, url and sameAs
- PASS: Site name is consistent across og:site_name and structured data
- PASS: Main text is present in the raw HTML (5 pages)

### Speed and page weight: 95

- **MEDIUM** 7 image(s) without width and height (1 of 5 pages). `perf.image-dimensions`
  - Found: /_next/image/?url=%2Fportfolio%2Fstore-manager.png&w=3840&q=75, /_next/image/?url=%2Fportfolio%2Fstore-manager.png&w=3840&q=75, /_next/image/?url=%2Fportfolio%2Fangels-world.webp&w=3840&q=75
  - Fix: Set width and height attributes (or CSS aspect-ratio) so the layout does not shift as images load (CLS).
  - Pages: https://aymeetech.com/
- PASS: Page weight about 1111 KB from 23 measured resources (estimate)
- PASS: 249 ms to first byte (one sample) (5 pages)
- PASS: HTML is 295 KB (5 pages)
- PASS: HTML compressed (br) (5 pages)
- PASS: No render-blocking external scripts in the <head> (5 pages)

### Images: 100

- PASS: All 10 images have an alt attribute (1 empty, treated as decorative) (5 pages)
- PASS: Modern formats or an image CDN in use, or few raster images (5 pages)

### Links: 100

- PASS: 20 sampled internal links all work
- PASS: 107 internal and 5 external links (5 pages)
- PASS: Links have descriptive text (5 pages)

## Pages audited

| URL | Status | Title chars | Description chars | Words | JSON-LD types | Findings |
| --- | --- | --- | --- | --- | --- | --- |
| https://aymeetech.com/ | 200 | 50 | 150 | 1421 | WebSite, SearchAction, Organization, LocalBusiness, ImageObject, Place, Country, PostalAddress, GeoCoordinates, ContactPoint, OpeningHoursSpecification, QuantitativeValue, OfferCatalog, Offer, Service, AggregateRating, WebPage, SpeakableSpecification, BreadcrumbList, ListItem | 3 |
| https://aymeetech.com/product-photography-malaysia/ | 200 | 68 | 164 | 796 | WebSite, SearchAction, Organization, LocalBusiness, ImageObject, Place, Country, PostalAddress, GeoCoordinates, ContactPoint, OpeningHoursSpecification, QuantitativeValue, OfferCatalog, Offer, Service, AggregateRating, BreadcrumbList, ListItem, FAQPage, Question, Answer | 5 |
| https://aymeetech.com/blog/category/software-development/ | 200 | 58 | 115 | 1268 | WebSite, SearchAction, Organization, LocalBusiness, ImageObject, Place, Country, PostalAddress, GeoCoordinates, ContactPoint, OpeningHoursSpecification, QuantitativeValue, OfferCatalog, Offer, Service, AggregateRating, CollectionPage, BreadcrumbList, ListItem | 3 |
| https://aymeetech.com/2026/12/25/internal-linking-strategy-guide/ | 200 | 96 | 171 | 621 | WebSite, SearchAction, Organization, LocalBusiness, ImageObject, Place, Country, PostalAddress, GeoCoordinates, ContactPoint, OpeningHoursSpecification, QuantitativeValue, OfferCatalog, Offer, Service, AggregateRating, BlogPosting, WebPage, SpeakableSpecification, Blog, BreadcrumbList, ListItem | 4 |
| https://aymeetech.com/2026/10/16/design-system-creation-guide/ | 200 | 88 | 142 | 589 | WebSite, SearchAction, Organization, LocalBusiness, ImageObject, Place, Country, PostalAddress, GeoCoordinates, ContactPoint, OpeningHoursSpecification, QuantitativeValue, OfferCatalog, Offer, Service, AggregateRating, BlogPosting, WebPage, SpeakableSpecification, Blog, BreadcrumbList, ListItem | 3 |

## What this audit cannot check

- Real rankings, impressions and clicks (use Google Search Console and Bing Webmaster Tools).
- Field Core Web Vitals (LCP, INP, CLS from real users). The speed checks here are one lab sample and HTML hints; use PageSpeed Insights or the Chrome UX Report for field data.
- Content that JavaScript adds after load. The script reads the HTML the server sends, which is also what many AI crawlers are reported to read.
- Whether any AI system actually cites the site. Track that with dated manual checks and referral traffic in analytics.
- Backlinks, search volume, competitors and search intent.
- Whether structured data is eligible for a rich result in a given search. Confirm with the Rich Results Test.
- How a firewall or CDN treats real crawlers. The bot-response test sends the crawler token from this machine's IP; real crawlers come from their own verified IPs.

How the score works: Each area starts at 100 and loses points per finding: critical 35, high 18, medium 8, low 3, info 0. A page-level finding counts in full when it affects every audited page and half when it affects one. The overall score is the weighted average of the areas that were checked, capped at 40 while a critical crawl or indexing problem (an error status, noindex, a robots.txt block or a redirect failure) remains. It summarises this script's checks; it does not predict rankings or AI citations.
