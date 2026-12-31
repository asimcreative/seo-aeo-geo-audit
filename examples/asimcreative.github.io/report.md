# SEO, AEO and GEO audit: asimcreative.github.io

Audited https://asimcreative.github.io/ on 2026-12-31 with seo-aeo-geo-audit 1.0.0 (full mode, 5 pages).

**Overall score: 97 / 100.** The score summarises this script's checks. It is not a ranking prediction and not a measure of AI citations.

## Scores by area

| Area | Score | Open findings |
| --- | --- | --- |
| Crawl and indexing | `########## 100` | 0 |
| Titles, meta and headings | `#########. 94` | 3 |
| Structured data | `#########. 93` | 2 |
| Content and E-E-A-T signals | `########## 100` | 0 |
| Answer readiness (AEO) | `########## 98` | 1 |
| AI search readiness (GEO) | `########## 98` | 1 |
| Speed and page weight | `########## 95` | 1 |
| Images | `########## 96` | 2 |
| Links | `########## 98` | 1 |
| International (hreflang) | `not checked` | - |

## Fix these first

1. **MEDIUM: Structured data is missing required fields** (2 of 5 pages). Add the missing properties with values that are visible on the page, or remove markup for things the page does not show. Required here means required for that rich result in Google's docs. Skill: `structured-data-by-page-type`. `schema.fields`
2. **MEDIUM: 13 image(s) without width and height** (1 of 5 pages). Set width and height attributes (or CSS aspect-ratio) so the layout does not shift as images load (CLS). Skill: `core-web-vitals`. `perf.image-dimensions`
3. **LOW: The site owner appears only as the page's author (Person)** (1 of 5 pages). Also publish a standalone Organization or Person entity (with an @id you reuse as author and publisher), including url, logo or image, and sameAs links to profiles you control. Skill: `entity-brand-consistency`. `geo.entity`
4. **LOW: Title may be cut off in results (164 characters)** (3 of 5 pages). Put the important words first and trim toward 60 characters (heuristic). Skill: `titles-meta-and-headings`. `onpage.title`
5. **LOW: Open Graph tags missing: og:image** (1 of 5 pages). Add the missing og: tags so shared links show a proper title, description and image. Skill: `open-graph-social-previews`. `onpage.open-graph`
6. **LOW: Meta description may be cut off (250 characters)** (1 of 5 pages). Lead with the key point and trim toward 160 characters (heuristic). Skill: `titles-meta-and-headings`. `onpage.meta-description`
7. **LOW: No question-style headings** (3 of 5 pages). Where it fits the page, phrase some H2 or H3 headings as the real questions visitors ask, and answer each directly below. Skill: `answer-ready-blocks`. `aeo.question-headings`
8. **LOW: Structured data is missing recommended fields** (1 of 5 pages). Add recommended properties where the page has the information. Skill: `structured-data-by-page-type`. `schema.fields`
9. **LOW: Only 1 internal link(s) in the HTML** (1 of 5 pages). Link to your key pages with normal <a href> links in the navigation and the text. Links added only by JavaScript click handlers are not crawled. Skill: `internal-linking`. `links.internal-count`
10. **LOW: 13 JPEG/PNG/GIF images and no WebP or AVIF** (1 of 5 pages). Serve WebP or AVIF (with <picture> fallbacks if needed); they are usually much smaller. Skill: `image-seo`. `images.formats`
11. **LOW: The first image on the page is lazy-loaded** (1 of 5 pages). If this is the main visible image, remove loading="lazy" and consider fetchpriority="high" (it may be the LCP element). Skill: `image-seo`. `images.lazy`

## AI crawler access

What robots.txt allows for https://asimcreative.github.io/. "Kind" is what the crawler owner says the token is for.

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

- robots.txt: HTTP 200, 1 group(s), 42 Sitemap line(s).
- Sitemap: 95 URL(s) found; tried https://asimcreative.github.io/sitemap.xml (200).
- llms.txt: HTTP 200, follows the llmstxt.org format (9 section(s), 163 link(s)).
- www.asimcreative.github.io: not reachable (ERR_TLS_CERT_ALTNAME_INVALID).
- Internal link sample: 20 checked, 0 broken.
- Estimated page weight: 15 KB from 0 of 0 resources named in the HTML. HTML plus scripts, stylesheets, images and preloads named in the HTML, as transferred. Excludes files loaded later by scripts or CSS (fonts, background images, lazy content).

## Details by area

### Crawl and indexing: 100

- PASS: robots.txt found and parses cleanly
- PASS: Sitemap lists 95 URL(s)
- PASS: http:// redirects to https://
- PASS: Page answers 200 OK (5 pages)
- PASS: No redirects (5 pages)
- PASS: Served over HTTPS (5 pages)
- PASS: Indexable (no noindex in meta robots or X-Robots-Tag) (5 pages)
- PASS: html lang="en" (5 pages)
- PASS: Self-referencing absolute canonical (5 pages)
- PASS: robots.txt allows Googlebot and Bingbot (5 pages)

### Titles, meta and headings: 94

- **LOW** Title may be cut off in results (164 characters) (3 of 5 pages). `onpage.title`
  - Found: Cafe Loyalty Card: free, open-source digital stamp card and loyalty program for cafes, coffee shops and tea shops, with stamps by phone number and a regulars report
  - Fix: Put the important words first and trim toward 60 characters (heuristic).
  - Pages: https://asimcreative.github.io/cafe-loyalty-card/, https://asimcreative.github.io/data-analysis-skills/, https://asimcreative.github.io/freelancing-skills/
- **LOW** Open Graph tags missing: og:image (1 of 5 pages). `onpage.open-graph`
  - Fix: Add the missing og: tags so shared links show a proper title, description and image.
  - Pages: https://asimcreative.github.io/
- **LOW** Meta description may be cut off (250 characters) (1 of 5 pages). `onpage.meta-description`
  - Found: Cafe Loyalty Card is a free, open-source digital stamp card for cafes and coffee shops that lets staff add a stamp for each visit by the customer's phone number, gives a free item after a set number o
  - Fix: Lead with the key point and trim toward 160 characters (heuristic).
  - Pages: https://asimcreative.github.io/cafe-loyalty-card/
- PASS: Every audited page has its own title
- PASS: Every audited page has its own meta description
- PASS: One H1 with text (5 pages)
- PASS: Heading levels do not skip (5 pages)
- PASS: Viewport meta present (5 pages)
- PASS: Character set declared (5 pages)
- PASS: twitter:card="summary" (5 pages)

### Structured data: 93

- **MEDIUM** Structured data is missing required fields (2 of 5 pages). `schema.fields`
  - Found: WebApplication: offers, aggregateRating or review
  - Fix: Add the missing properties with values that are visible on the page, or remove markup for things the page does not show. Required here means required for that rich result in Google's docs.
  - Pages: https://asimcreative.github.io/, https://asimcreative.github.io/cafe-loyalty-card/
- **LOW** Structured data is missing recommended fields (1 of 5 pages). `schema.fields`
  - Found: Offer: availability, url; VideoObject: duration, embedUrl
  - Fix: Add recommended properties where the page has the information.
  - Pages: https://asimcreative.github.io/cafe-loyalty-card/
- PASS: 1 JSON-LD block(s): CollectionPage, Person, ItemList, ListItem, WebApplication (5 pages)
- PASS: All JSON-LD blocks parse (5 pages)

### Content and E-E-A-T signals: 100

- PASS: 1644 words of text in the HTML (5 pages)

### Answer readiness (AEO): 98

- **LOW** No question-style headings (3 of 5 pages). `aeo.question-headings`
  - Found: Answer features match questions. Pages that phrase sections the way people ask are easier to quote.
  - Fix: Where it fits the page, phrase some H2 or H3 headings as the real questions visitors ask, and answer each directly below.
  - Pages: https://asimcreative.github.io/, https://asimcreative.github.io/cafe-loyalty-card/, https://asimcreative.github.io/freelancing-skills/
- **INFO** FAQPage markup no longer earns a Google rich result (4 of 5 pages). `aeo.faq`
  - Found: Google stopped showing FAQ rich results on 2026-05-07.
  - Fix: Keep it only if the content is visible and other consumers use it; do not expect a rich result in Google.
  - Pages: https://asimcreative.github.io/cafe-loyalty-card/, https://asimcreative.github.io/countdown-timer-widget/, https://asimcreative.github.io/data-analysis-skills/, https://asimcreative.github.io/freelancing-skills/
- PASS: 1 list(s), 0 table(s) (5 pages)
- PASS: No snippet restrictions in robots directives (5 pages)
- PASS: 6 question heading(s) followed by a short answer paragraph (2 pages)

### AI search readiness (GEO): 98

- **LOW** The site owner appears only as the page's author (Person) (1 of 5 pages). `geo.entity`
  - Found: name: Muhammad Asim Saleem; sameAs: present
  - Fix: Also publish a standalone Organization or Person entity (with an @id you reuse as author and publisher), including url, logo or image, and sameAs links to profiles you control.
  - Pages: https://asimcreative.github.io/
- **INFO** No AI training opt-outs in robots.txt. `geo.training-bots`
  - Found: Allowing or blocking training crawlers is a business choice; it does not affect normal search results.
  - Fix: Decide on a policy and run scripts/ai-crawlers.mjs --policy search-only (or open, closed) to draft the rules.
- PASS: llms.txt found: 9 section(s), 163 link(s)
- PASS: AI search and answer crawlers are allowed for the start page
- PASS: AI crawler user agents get the same 200 response
- PASS: Main text is present in the raw HTML (5 pages)

### Speed and page weight: 95

- **MEDIUM** 13 image(s) without width and height (1 of 5 pages). `perf.image-dimensions`
  - Found: docs/screenshots/2-counter.png, docs/screenshots/1-customer-card.png, docs/screenshots/5-customers.png
  - Fix: Set width and height attributes (or CSS aspect-ratio) so the layout does not shift as images load (CLS).
  - Pages: https://asimcreative.github.io/cafe-loyalty-card/
- PASS: Page weight about 15 KB from 0 measured resources (estimate)
- PASS: 364 ms to first byte (one sample) (5 pages)
- PASS: HTML is 114 KB (5 pages)
- PASS: HTML compressed (gzip) (5 pages)
- PASS: No render-blocking external scripts in the <head> (5 pages)

### Images: 96

- **LOW** 13 JPEG/PNG/GIF images and no WebP or AVIF (1 of 5 pages). `images.formats`
  - Fix: Serve WebP or AVIF (with <picture> fallbacks if needed); they are usually much smaller.
  - Pages: https://asimcreative.github.io/cafe-loyalty-card/
- **LOW** The first image on the page is lazy-loaded (1 of 5 pages). `images.lazy`
  - Found: docs/screenshots/2-counter.png
  - Fix: If this is the main visible image, remove loading="lazy" and consider fetchpriority="high" (it may be the LCP element).
  - Pages: https://asimcreative.github.io/cafe-loyalty-card/
- PASS: All 13 images have an alt attribute (0 empty, treated as decorative)

### Links: 98

- **LOW** Only 1 internal link(s) in the HTML (1 of 5 pages). `links.internal-count`
  - Fix: Link to your key pages with normal <a href> links in the navigation and the text. Links added only by JavaScript click handlers are not crawled.
  - Pages: https://asimcreative.github.io/countdown-timer-widget/
- PASS: 20 sampled internal links all work
- PASS: Links have descriptive text (5 pages)

## Pages audited

| URL | Status | Title chars | Description chars | Words | JSON-LD types | Findings |
| --- | --- | --- | --- | --- | --- | --- |
| https://asimcreative.github.io/ | 200 | 48 | 148 | 1644 | CollectionPage, Person, ItemList, ListItem, WebApplication | 4 |
| https://asimcreative.github.io/cafe-loyalty-card/ | 200 | 164 | 250 | 1303 | SoftwareApplication, Offer, Person, VideoObject, FAQPage, Question, Answer | 8 |
| https://asimcreative.github.io/countdown-timer-widget/ | 200 | 60 | 154 | 839 | SoftwareSourceCode, Person, FAQPage, Question, Answer | 1 |
| https://asimcreative.github.io/data-analysis-skills/ | 200 | 170 | 156 | 1871 | SoftwareSourceCode, Person, ItemList, ListItem, FAQPage, Question, Answer | 1 |
| https://asimcreative.github.io/freelancing-skills/ | 200 | 171 | 160 | 1796 | SoftwareSourceCode, Person, ItemList, ListItem, FAQPage, Question, Answer | 2 |

## What this audit cannot check

- Real rankings, impressions and clicks (use Google Search Console and Bing Webmaster Tools).
- Field Core Web Vitals (LCP, INP, CLS from real users). The speed checks here are one lab sample and HTML hints; use PageSpeed Insights or the Chrome UX Report for field data.
- Content that JavaScript adds after load. The script reads the HTML the server sends, which is also what many AI crawlers are reported to read.
- Whether any AI system actually cites the site. Track that with dated manual checks and referral traffic in analytics.
- Backlinks, search volume, competitors and search intent.
- Whether structured data is eligible for a rich result in a given search. Confirm with the Rich Results Test.
- How a firewall or CDN treats real crawlers. The bot-response test sends the crawler token from this machine's IP; real crawlers come from their own verified IPs.

How the score works: Each area starts at 100 and loses points per finding: critical 35, high 18, medium 8, low 3, info 0. A page-level finding counts in full when it affects every audited page and half when it affects one. The overall score is the weighted average of the areas that were checked, capped at 40 while a critical crawl or indexing problem (an error status, noindex, a robots.txt block or a redirect failure) remains. It summarises this script's checks; it does not predict rankings or AI citations.
