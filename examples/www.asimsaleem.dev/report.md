# SEO, AEO and GEO audit: www.asimsaleem.dev

Audited https://www.asimsaleem.dev/ on 2026-12-31 with seo-aeo-geo-audit 1.0.0 (full mode, 5 pages).

**Overall score: 98 / 100.** The score summarises this script's checks. It is not a ranking prediction and not a measure of AI citations.

## Scores by area

| Area | Score | Open findings |
| --- | --- | --- |
| Crawl and indexing | `########## 100` | 0 |
| Titles, meta and headings | `########## 97` | 1 |
| Structured data | `#########. 92` | 2 |
| Content and E-E-A-T signals | `########## 100` | 0 |
| Answer readiness (AEO) | `########## 100` | 0 |
| AI search readiness (GEO) | `########## 97` | 1 |
| Speed and page weight | `########## 100` | 0 |
| Images | `########## 98` | 1 |
| Links | `########## 100` | 0 |
| International (hreflang) | `not checked` | - |

## Fix these first

1. **MEDIUM: Structured data is missing required fields** (1 of 5 pages). Add the missing properties with values that are visible on the page, or remove markup for things the page does not show. Required here means required for that rich result in Google's docs. Skill: `structured-data-by-page-type`. `schema.fields`
2. **LOW: llms.txt has no markdown link lists**. Serve a markdown file at /llms.txt: "# Name", a "> summary" line, then "## Section" headings with "- [Page](url): note" lists. Run scripts/llms-txt.mjs to draft one. Skill: `llms-txt`. `geo.llms-txt`
3. **LOW: Title may be cut off in results (71 characters)** (4 of 5 pages). Put the important words first and trim toward 60 characters (heuristic). Skill: `titles-meta-and-headings`. `onpage.title`
4. **LOW: Structured data is missing recommended fields** (all 5 pages). Add recommended properties where the page has the information. Skill: `structured-data-by-page-type`. `schema.fields`
5. **LOW: 4 JPEG/PNG/GIF images and no WebP or AVIF** (1 of 5 pages). Serve WebP or AVIF (with <picture> fallbacks if needed); they are usually much smaller. Skill: `image-seo`. `images.formats`

## AI crawler access

What robots.txt allows for https://www.asimsaleem.dev/. "Kind" is what the crawler owner says the token is for.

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

- robots.txt: HTTP 200, 10 group(s), 1 Sitemap line(s).
- Sitemap: 151 URL(s) found; tried https://www.asimsaleem.dev/sitemap.xml (200).
- llms.txt: HTTP 200, format problems (5 section(s), 0 link(s)).
- asimsaleem.dev: HTTP 200, ends at https://www.asimsaleem.dev/.
- Internal link sample: 20 checked, 0 broken.
- Estimated page weight: 839 KB from 24 of 24 resources named in the HTML. HTML plus scripts, stylesheets, images and preloads named in the HTML, as transferred. Excludes files loaded later by scripts or CSS (fonts, background images, lazy content).

## Details by area

### Crawl and indexing: 100

- PASS: robots.txt found and parses cleanly
- PASS: Sitemap lists 151 URL(s)
- PASS: http:// redirects to https://
- PASS: asimsaleem.dev redirects to www.asimsaleem.dev
- PASS: Page answers 200 OK (5 pages)
- PASS: No redirects (5 pages)
- PASS: Served over HTTPS (5 pages)
- PASS: Indexable (no noindex in meta robots or X-Robots-Tag) (5 pages)
- PASS: html lang="en" (5 pages)
- PASS: Self-referencing absolute canonical (5 pages)
- PASS: robots.txt allows Googlebot and Bingbot (5 pages)

### Titles, meta and headings: 97

- **LOW** Title may be cut off in results (71 characters) (4 of 5 pages). `onpage.title`
  - Found: Clean Code PHP: Principles and Best Practices for PHP 8.3 | Asim Saleem
  - Fix: Put the important words first and trim toward 60 characters (heuristic).
  - Pages: https://www.asimsaleem.dev/open-source/clean-code-php, https://www.asimsaleem.dev/open-source/docker-laravel-stack, https://www.asimsaleem.dev/open-source/github-repo-backup-script, https://www.asimsaleem.dev/open-source/laravel-db-backup-command
- PASS: Every audited page has its own title
- PASS: Every audited page has its own meta description
- PASS: Meta description length 150 characters (5 pages)
- PASS: One H1 with text (5 pages)
- PASS: Heading levels do not skip (5 pages)
- PASS: Viewport meta present (5 pages)
- PASS: Character set declared (5 pages)
- PASS: Open Graph title, description, image and url present (5 pages)
- PASS: twitter:card="summary_large_image" (5 pages)

### Structured data: 92

- **MEDIUM** Structured data is missing required fields (1 of 5 pages). `schema.fields`
  - Found: Review: reviewRating
  - Fix: Add the missing properties with values that are visible on the page, or remove markup for things the page does not show. Required here means required for that rich result in Google's docs.
  - Pages: https://www.asimsaleem.dev/
- **LOW** Structured data is missing recommended fields (all 5 pages). `schema.fields`
  - Found: WebSite: alternateName; Organization: sameAs; Review: datePublished
  - Fix: Add recommended properties where the page has the information.
- PASS: 2 JSON-LD block(s): WebSite, Person, ImageObject, Organization, Language, Country, PostalAddress, ContactPoint, EducationalOrganization, Occupation, ProfilePage, BreadcrumbList, ListItem, Service, Place, ItemList, Review, FAQPage, Question, Answer (5 pages)
- PASS: All JSON-LD blocks parse (5 pages)

### Content and E-E-A-T signals: 100

- PASS: 2991 words of text in the HTML (5 pages)

### Answer readiness (AEO): 100

- **INFO** FAQPage markup no longer earns a Google rich result (all 5 pages). `aeo.faq`
  - Found: Google stopped showing FAQ rich results on 2026-05-07.
  - Fix: Keep it only if the content is visible and other consumers use it; do not expect a rich result in Google.
- PASS: 1 question-style heading(s) (5 pages)
- PASS: 1 question heading(s) followed by a short answer paragraph (5 pages)
- PASS: 13 list(s), 0 table(s) (5 pages)
- PASS: No snippet restrictions in robots directives (5 pages)

### AI search readiness (GEO): 97

- **LOW** llms.txt has no markdown link lists. `geo.llms-txt`
  - Found: No markdown links to pages. Sections without a link list: Current roles, Selected work, Skills, Open source, Education.
  - Fix: Serve a markdown file at /llms.txt: "# Name", a "> summary" line, then "## Section" headings with "- [Page](url): note" lists. Run scripts/llms-txt.mjs to draft one.
- **INFO** No AI training opt-outs in robots.txt. `geo.training-bots`
  - Found: Allowing or blocking training crawlers is a business choice; it does not affect normal search results.
  - Fix: Decide on a policy and run scripts/ai-crawlers.mjs --policy search-only (or open, closed) to draft the rules.
- PASS: AI search and answer crawlers are allowed for the start page
- PASS: AI crawler user agents get the same 200 response
- PASS: Person entity with name, url and sameAs
- PASS: Site name is consistent across og:site_name and structured data
- PASS: Main text is present in the raw HTML (5 pages)

### Speed and page weight: 100

- PASS: Page weight about 839 KB from 24 measured resources (estimate)
- PASS: 210 ms to first byte (one sample) (5 pages)
- PASS: HTML is 361 KB (5 pages)
- PASS: HTML compressed (br) (5 pages)
- PASS: No render-blocking external scripts in the <head> (5 pages)
- PASS: Images declare width and height (5 pages)

### Images: 98

- **LOW** 4 JPEG/PNG/GIF images and no WebP or AVIF (1 of 5 pages). `images.formats`
  - Fix: Serve WebP or AVIF (with <picture> fallbacks if needed); they are usually much smaller.
  - Pages: https://www.asimsaleem.dev/
- PASS: All 20 images have an alt attribute (16 empty, treated as decorative) (5 pages)

### Links: 100

- PASS: 20 sampled internal links all work
- PASS: 29 internal and 50 external links (5 pages)
- PASS: Links have descriptive text (5 pages)

## Pages audited

| URL | Status | Title chars | Description chars | Words | JSON-LD types | Findings |
| --- | --- | --- | --- | --- | --- | --- |
| https://www.asimsaleem.dev/ | 200 | 51 | 150 | 2991 | WebSite, Person, ImageObject, Organization, Language, Country, PostalAddress, ContactPoint, EducationalOrganization, Occupation, ProfilePage, BreadcrumbList, ListItem, Service, Place, ItemList, Review, FAQPage, Question, Answer | 3 |
| https://www.asimsaleem.dev/open-source/clean-code-php | 200 | 71 | 149 | 619 | WebSite, Person, ImageObject, Organization, Language, Country, PostalAddress, ContactPoint, EducationalOrganization, Occupation, SoftwareSourceCode, WebPage, BreadcrumbList, ListItem, FAQPage, Question, Answer | 2 |
| https://www.asimsaleem.dev/open-source/docker-laravel-stack | 200 | 86 | 154 | 676 | WebSite, Person, ImageObject, Organization, Language, Country, PostalAddress, ContactPoint, EducationalOrganization, Occupation, SoftwareSourceCode, WebPage, BreadcrumbList, ListItem, FAQPage, Question, Answer | 2 |
| https://www.asimsaleem.dev/open-source/github-repo-backup-script | 200 | 84 | 157 | 702 | WebSite, Person, ImageObject, Organization, Language, Country, PostalAddress, ContactPoint, EducationalOrganization, Occupation, SoftwareSourceCode, WebPage, BreadcrumbList, ListItem, FAQPage, Question, Answer | 2 |
| https://www.asimsaleem.dev/open-source/laravel-db-backup-command | 200 | 81 | 157 | 815 | WebSite, Person, ImageObject, Organization, Language, Country, PostalAddress, ContactPoint, EducationalOrganization, Occupation, SoftwareSourceCode, WebPage, BreadcrumbList, ListItem, FAQPage, Question, Answer | 2 |

## What this audit cannot check

- Real rankings, impressions and clicks (use Google Search Console and Bing Webmaster Tools).
- Field Core Web Vitals (LCP, INP, CLS from real users). The speed checks here are one lab sample and HTML hints; use PageSpeed Insights or the Chrome UX Report for field data.
- Content that JavaScript adds after load. The script reads the HTML the server sends, which is also what many AI crawlers are reported to read.
- Whether any AI system actually cites the site. Track that with dated manual checks and referral traffic in analytics.
- Backlinks, search volume, competitors and search intent.
- Whether structured data is eligible for a rich result in a given search. Confirm with the Rich Results Test.
- How a firewall or CDN treats real crawlers. The bot-response test sends the crawler token from this machine's IP; real crawlers come from their own verified IPs.

How the score works: Each area starts at 100 and loses points per finding: critical 35, high 18, medium 8, low 3, info 0. A page-level finding counts in full when it affects every audited page and half when it affects one. The overall score is the weighted average of the areas that were checked, capped at 40 while a critical crawl or indexing problem (an error status, noindex, a robots.txt block or a redirect failure) remains. It summarises this script's checks; it does not predict rankings or AI citations.
