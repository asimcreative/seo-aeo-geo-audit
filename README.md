# SEO AEO GEO Audit

**One command audits any website for Google, featured snippets and AI search, scores every area, ranks the fixes, and then your coding agent fixes them.**

[![CI](https://github.com/asimcreative/seo-aeo-geo-audit/actions/workflows/ci.yml/badge.svg)](https://github.com/asimcreative/seo-aeo-geo-audit/actions/workflows/ci.yml) [![Skills: 26](https://img.shields.io/badge/skills-26-0b5cad.svg)](#all-26-skills) [![Node 18+](https://img.shields.io/badge/node-18%2B-339933.svg)](package.json) [![No API keys](https://img.shields.io/badge/API%20keys-none-555.svg)](#scripts) [![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

SEO AEO GEO Audit is a free, open-source plugin for Claude Code that also works with Codex and any agent that reads `SKILL.md` files. It checks a site for classic SEO (crawling, indexing, titles, canonicals, sitemaps, speed), for answer engines or AEO (featured snippets, People Also Ask, question-and-answer blocks, snippet controls) and for generative engines or GEO (AI crawler access in robots.txt, firewall blocks on AI bots, llms.txt, entity clarity, text that crawlers can read without JavaScript).

The mechanical checks run in plain Node.js scripts with no dependencies and no API keys. The agent then does what a script cannot: confirms the evidence, reviews content like a specialist, and edits your codebase to fix what it found, one approved change at a time.

**[Website](https://asimcreative.github.io/seo-aeo-geo-audit/)** · **[Sample reports](examples/)** · **[All skills](#all-26-skills)**

[![Watch the demo video](docs/poster.png)](https://asimcreative.github.io/seo-aeo-geo-audit/docs/demo.mp4)

**[Watch the demo video](https://asimcreative.github.io/seo-aeo-geo-audit/docs/demo.mp4)** (57 seconds, no sound, with subtitles)

If the audit helps your site, a ⭐ star on GitHub helps other people find it.

## Install

In Claude Code, add the marketplace once, then install the plugin:

```text
/plugin marketplace add asimcreative/seo-aeo-geo-audit
/plugin install seo-aeo-geo-audit@seo-aeo-geo-audit
```

From a terminal, the same two steps are `claude plugin marketplace add asimcreative/seo-aeo-geo-audit` and `claude plugin install seo-aeo-geo-audit@seo-aeo-geo-audit`.

For Codex and other agents that read Agent Skills, clone the repo and point your agent at the `skills/` folder, for example by copying or linking each skill folder into `.agents/skills/` in your project. Keep the clone: the skills call the scripts in its `scripts/` folder.

```bash
git clone https://github.com/asimcreative/seo-aeo-geo-audit.git
```

Only want the audit script? You need Node.js 18 or newer and nothing else:

```bash
node seo-aeo-geo-audit/scripts/audit.mjs https://example.com
```

## Quick start

```text
/seo-aeo-geo-audit:audit https://example.com
```

The agent runs the audit script, reads the report, sends three subagents to review the technical, content and AI search sides in parallel, writes a ranked summary to `seo-audit/<host>/`, and asks whether to fix the findings in your codebase.

| Command | What it does |
| --- | --- |
| `/seo-aeo-geo-audit:audit <url> [--pages N]` | Full audit: several pages, site files, a link sample, page weight, AI user-agent test, subagent review, ranked fixes |
| `/seo-aeo-geo-audit:quick-check <url>` | One page in seconds: scores and the top five fixes |
| `/seo-aeo-geo-audit:fix [report.json] [finding ids]` | Applies the fixes from the last report to this codebase, with a diff and your approval for each group, then re-checks |
| `/seo-aeo-geo-audit:fix-schema <url or file>` | Checks JSON-LD and writes corrected markup that matches the visible page |
| `/seo-aeo-geo-audit:llms-txt <url>` | Checks /llms.txt and drafts a better one from the sitemap |
| `/seo-aeo-geo-audit:ai-crawlers <url> [--policy ...]` | Shows which AI crawlers robots.txt allows and drafts rules for an open, search-only or closed policy |

You can also just ask: "audit https://example.com for SEO and AI search", "why is my site not cited by AI answers", "fix my robots.txt for AI crawlers". The skills load on their own when the request matches.

Subagents used by the full audit: `technical-auditor` (crawl, indexing, canonicals, redirects, sitemaps, hreflang, speed, JavaScript rendering), `content-auditor` (titles, headings, content quality, answer blocks, FAQ, structured data fit) and `geo-auditor` (AI crawler access, firewall behaviour, llms.txt, entity consistency, citability).

## What it checks

| Area | Checks in the script |
| --- | --- |
| Crawl and indexing | Status code, redirect chains and temporary redirects, HTTPS and the http:// version, www and non-www hosts, noindex in meta robots and X-Robots-Tag, canonical (missing, multiple, relative, cross-host, outside the head), html lang, robots.txt syntax and rules for Googlebot and Bingbot, sitemap reachability, format, lastmod values and coverage |
| Titles, meta and headings | Title and meta description presence and length range, duplicates across pages, a title that repeats the brand, H1 count, skipped heading levels, viewport, charset, Open Graph and Twitter card tags |
| Structured data | Every JSON-LD block parsed, schema.org @context, required and recommended fields for common types, retired rich result types, FAQ questions that are not visible on the page, breadcrumbs on deeper pages |
| Content and E-E-A-T signals | Text in the HTML, author and date signals on articles |
| Answer readiness (AEO) | Question-style headings, a short direct answer under each, lists and tables, nosnippet, max-snippet and data-nosnippet |
| AI search readiness (GEO) | robots.txt rules for 22 AI crawler and control tokens plus Googlebot and Bingbot, the server's response to AI crawler user agents (403s and challenge pages), llms.txt presence and format, Organization or Person entity, name consistency, pages that need JavaScript to show any text |
| Speed and page weight | Time to first byte (two samples when slow), HTML size, compression, render-blocking scripts, images without dimensions, estimated page weight |
| Images | Alt text coverage, WebP or AVIF use, lazy loading, a lazy-loaded first image |
| Links | Internal and external counts, a sample of internal links tested for 4xx and 5xx, empty and generic anchor text, http:// links, nofollow on internal links |
| International | hreflang codes, absolute URLs, self reference, x-default, return links from alternates |

Every finding has an id (such as `geo.ai-bots-blocked`), a severity, the evidence, a fix, and the skill that explains it.

## Sample report

Real excerpt from [examples/aymeetech.com/report.md](examples/aymeetech.com/report.md), run on 2026-12-31:

```text
Overall 97/100 for https://aymeetech.com/ (5 page(s), 9 finding(s))
  Crawl and indexing             100
  Titles, meta and headings       89
  Structured data                 97
  Content and E-E-A-T signals    100
  Answer readiness (AEO)          98
  AI search readiness (GEO)       97
  Speed and page weight           95
  Images                         100
  Links                          100
Top fixes:
  [medium] 7 image(s) without width and height (perf.image-dimensions)
  [low] llms.txt has no markdown link lists (geo.llms-txt)
  [low] Open Graph tags missing: og:image (onpage.open-graph)
  [low] Title may be cut off in results (68 characters) (onpage.title)
  [low] Meta description may be cut off (164 characters) (onpage.meta-description)
```

The same report also caught a title that repeats the brand ("Product Photography for Malaysian E-Commerce | Aymeetech | Aymeetech"). The full report has a table of 24 crawler tokens with the robots.txt rule that applies to each, the site files, details by area, every audited page and what the audit cannot check.

For a page with real problems, see [examples/fixture-broken-page/report.md](examples/fixture-broken-page/report.md). It is a test fixture, not a live site: the audit finds a noindex, a canonical to another host, a JSON-LD block that does not parse, nosnippet, FAQ markup for a question the page never shows, and 24 more findings, and caps the score at 40 until the noindex is fixed.

## Results on real sites

These are the three sites the release was tested on, with the default settings (5 pages). Each folder has the full `report.md` and `report.json`.

| Site | Overall | Open findings | Notes from the report |
| --- | --- | --- | --- |
| [www.asimsaleem.dev](examples/www.asimsaleem.dev/report.md) | 98 | 1 medium, 4 low | All 24 crawler tokens allowed; llms.txt lists bare URLs instead of markdown links; titles over 60 characters on 4 of 5 pages |
| [asimcreative.github.io](examples/asimcreative.github.io/report.md) | 97 | 2 medium, 9 low | 13 screenshots without width and height on one demo page; WebApplication markup without the offers and rating fields Google's software app result requires |
| [aymeetech.com](examples/aymeetech.com/report.md) | 97 | 1 medium, 8 low | Images without dimensions; og:image missing on 4 of 5 pages; a doubled brand in one title |

High scores here mean these sites pass most of this script's checks. They do not say anything about rankings or AI citations.

## Scripts

All scripts run with Node.js 18 or newer, have no dependencies and need no API keys. They identify themselves with the user agent `seo-aeo-geo-audit/1.0.0` and a link to this repo.

| Script | Use |
| --- | --- |
| `node scripts/audit.mjs <url>` | The audit. Options: `--pages N` (default 5), `--quick`, `--out DIR` (default `./seo-audit`), `--html FILE` with `--url URL` to audit a local build without network, `--resolve host:ip` when DNS fails, `--links N`, `--no-bot-check`, `--json`, `--stdout` |
| `node scripts/ai-crawlers.mjs <url> [--policy open\|search-only\|closed]` | AI crawler table for a page, and a drafted robots.txt block for the chosen policy. `--robots FILE` reads a local robots.txt |
| `node scripts/llms-txt.mjs <url> [--max N] [--write FILE]` | Checks /llms.txt and drafts one from the sitemap and each page's title and description |
| `node scripts/schema.mjs <url or file.html>` | Every JSON-LD block, parse errors, missing fields per type and retired rich result types |

A full audit with default settings fetches the pages, robots.txt, sitemaps, llms.txt, the http:// and alternate host, up to 20 internal links, up to 40 resources named in the start page and 4 requests with AI crawler user agents. On the three test sites that came to 35 to 60 requests, and a quick check made 4. Run it on sites you own or have permission to test.

## How the score works

Each area starts at 100 and loses points per finding: critical 35, high 18, medium 8, low 3, info 0. A page-level finding counts in full when it affects every audited page and half when it affects one. The overall score is the weighted average of the areas that were checked, and it is capped at 40 while a critical crawl or indexing problem remains. Length ranges for titles and descriptions are heuristics, and the report says so. The score summarises this tool's checks; it is not a ranking prediction and it is not comparable with other tools' scores.

## What it cannot check

- Rankings, impressions and clicks. Use Google Search Console and Bing Webmaster Tools; the `search-console-reading` skill explains how to read them.
- Field Core Web Vitals from real users. The speed checks are one lab sample and HTML hints; use PageSpeed Insights or the Chrome UX Report.
- Content that JavaScript adds after the page loads. The script reads the HTML the server sends.
- Whether any AI system cites the site today, and how each one picks sources.
- Backlinks, search volume, competitors and search intent.
- How a CDN treats real crawlers: the AI user-agent test sends crawler tokens from your machine, while real crawlers come from their own IP ranges.

## All 26 skills

<!-- skills:start -->
| Skill | What it covers |
| --- | --- |
| [ai-search-citations](skills/ai-search-citations/SKILL.md) | Improves the odds that AI answer engines and AI search features cite a site (GEO), by making pages crawlable by the search and answer bots, indexed in normal search, clearly answered, sourced and current, then measures results with referrals, webmaster reports, logged prompt checks and bot hits. |
| [answer-ready-blocks](skills/answer-ready-blocks/SKILL.md) | Reshapes page sections so a search engine or AI answer tool can lift a clear, correct answer, using question headings, a direct answer in the first sentence or two, lists, tables and definitions, and sets snippet controls (nosnippet, max-snippet, data-nosnippet) where the owner wants limits. |
| [applying-fixes-in-code](skills/applying-fixes-in-code/SKILL.md) | Applies audit fixes safely in a real codebase by finding where head tags, robots.txt, sitemaps, redirects and JSON-LD come from in static HTML, Next.js App Router, Astro, Nuxt, WordPress, Shopify and Laravel Blade, making the smallest change, showing a diff, asking before deploys, and re-running the audit. |
| [audit-reporting](skills/audit-reporting/SKILL.md) | Turns the report.json and report.md written by the audit script into a client-ready or team-ready report, with a plain-words summary, honest notes on what the scores mean, a fix list ranked by impact and effort, owners and dates, what was not checked, and a re-audit plan. |
| [canonical-tags](skills/canonical-tags/SKILL.md) | Audits and fixes rel=canonical so each piece of content has one preferred URL. Covers self-referencing canonicals, absolute URLs, conflicts with redirects, noindex, sitemaps and hreflang, URL parameters and duplicates, pagination, and the HTTP Link header canonical for PDFs. |
| [content-quality-eeat](skills/content-quality-eeat/SKILL.md) | Reviews page content against Google's helpful, reliable, people-first guidance and the E-E-A-T idea from its rater guidelines, then improves it with real authorship, honest dates, cited sources and added substance instead of padding, and flags thin, duplicate or mass-produced pages. |
| [core-web-vitals](skills/core-web-vitals/SKILL.md) | Explains and fixes Core Web Vitals (LCP, INP and CLS) using the web.dev thresholds, shows where to get real field data from PageSpeed Insights, CrUX and the Search Console report, and maps the audit's perf findings (TTFB, HTML size, compression, render-blocking, page weight, image dimensions) to the metric each one affects. |
| [ecommerce-seo](skills/ecommerce-seo/SKILL.md) | Audits and fixes online shop pages for search, covering product and category pages, faceted navigation and URL parameters, out-of-stock and discontinued products, Product and Offer markup with Google's merchant listing fields, real reviews only, duplicate manufacturer descriptions, variants and pagination. |
| [entity-brand-consistency](skills/entity-brand-consistency/SKILL.md) | Makes the organization or person behind a site unambiguous to search engines and AI systems, with one consistent name, Organization or Person JSON-LD with sameAs links, a real About page, matching site name signals and consistent contact details across the web. |
| [faq-and-howto](skills/faq-and-howto/SKILL.md) | Writes FAQ sections and step-by-step how-to content that answer questions people really ask, explains that Google retired HowTo rich results in 2023 and FAQ rich results in 2026, decides when FAQPage markup is still reasonable, makes markup match visible text, and limits QAPage to real user Q&A. |
| [full-site-audit](skills/full-site-audit/SKILL.md) | Runs a complete SEO, AEO and GEO audit of a website from one URL, using the bundled no-key Node scripts for the mechanical checks and a careful manual review for what scripts cannot judge, then ranks the fixes and applies them with the user's approval. |
| [hreflang-international](skills/hreflang-international/SKILL.md) | Audits and fixes hreflang for sites with language or regional versions, in HTML link tags, HTTP Link headers or XML sitemaps. Checks valid language and region codes, self references, return links, x-default and agreement with canonical tags, then writes the corrected markup. |
| [image-seo](skills/image-seo/SKILL.md) | Audits and fixes images for search and speed, covering descriptive alt text, empty alt on decorative images, file names, WebP and AVIF, responsive srcset and sizes, width and height to stop layout shift, lazy loading below the fold but never on the LCP image, and image sitemaps. |
| [internal-linking](skills/internal-linking/SKILL.md) | Audits and fixes how a site's pages link to each other, covering crawlable link markup, descriptive anchor text, orphan pages, hub pages, click depth, broken and insecure internal links, internal nofollow and navigation and footer links. |
| [javascript-seo](skills/javascript-seo/SKILL.md) | Checks whether a JavaScript site shows its content, links and metadata in the raw HTML or only after rendering, compares raw and rendered output, and fixes rendering mode (SSR, SSG, CSR), non-crawlable links, lazy content, hydration problems and soft 404s in single-page apps. |
| [llms-txt](skills/llms-txt/SKILL.md) | Writes, checks and hosts an llms.txt file that follows the llmstxt.org proposal, with optional Markdown copies of key pages. Explains honestly what the file does and does not do. |
| [local-seo](skills/local-seo/SKILL.md) | Sets up and fixes local search signals for a business that serves customers in a place, covering Google Business Profile rules, consistent name address and phone, LocalBusiness JSON-LD, useful location pages that are not doorway pages, honest review requests, and local links and citations. |
| [open-graph-social-previews](skills/open-graph-social-previews/SKILL.md) | Checks and writes Open Graph and Twitter/X card tags so shared links show the right title, description and image on Facebook, LinkedIn, X, Slack, messaging apps and other tools that build link previews. |
| [redirects-and-status-codes](skills/redirects-and-status-codes/SKILL.md) | Audits HTTP status codes and redirects, then writes the server fix. Covers 301 vs 302 vs 307 vs 308, redirect chains and loops, soft 404s, error pages that return 200, HTTP to HTTPS, and redirect rules for Apache, Nginx, Netlify, Vercel and framework config. |
| [robots-txt-ai-crawlers](skills/robots-txt-ai-crawlers/SKILL.md) | Reviews and rewrites robots.txt for search engines and AI crawlers. Sorts each AI bot into training, search or answer, and user-triggered fetch, drafts an open, search-only or closed policy, explains robots.txt vs noindex, and finds CDN or firewall rules that return 403 to AI bots. |
| [search-console-reading](skills/search-console-reading/SKILL.md) | Reads Google Search Console correctly, covering the Performance report, Generative AI performance, Page indexing, URL Inspection, Sitemaps, Core Web Vitals and rich result reports, with the data limits that cause wrong conclusions, fair date comparisons and regex filters for questions and brand terms. |
| [site-migrations](skills/site-migrations/SKILL.md) | Plans, checks and monitors a site migration, such as a domain move, redesign, URL structure change, platform change or HTTP to HTTPS move. Builds the redirect map, runs pre-launch and post-launch checklists, explains when the Search Console Change of Address tool applies, and sets up monitoring. |
| [structured-data-by-page-type](skills/structured-data-by-page-type/SKILL.md) | Chooses, writes and checks schema.org JSON-LD for each kind of page (home, article, product, local business, software app, event, recipe, profile page, breadcrumbs) using the required and recommended properties in Google's current docs, and removes markup for retired features. |
| [technical-crawl-indexing](skills/technical-crawl-indexing/SKILL.md) | Finds and fixes what stops a page or a whole site from being crawled and indexed, such as a stray noindex in the meta robots tag or the X-Robots-Tag header, a missing or wrong html lang, www and non-www hosts that both answer, and crawl waste on large sites. |
| [titles-meta-and-headings](skills/titles-meta-and-headings/SKILL.md) | Audits and fixes the title tag, meta description, H1 and heading order, plus the viewport and charset tags, on one page or across a whole site, and finds titles or descriptions repeated on many pages. |
| [xml-sitemaps](skills/xml-sitemaps/SKILL.md) | Checks and fixes XML sitemaps against the sitemaps.org protocol and Google's rules, covering size limits, sitemap index files, honest lastmod dates, which URLs belong in and which stay out, the Sitemap line in robots.txt, and submitting in Search Console. |
<!-- skills:end -->

## Develop and test

```bash
npm test
```

`npm test` validates `plugin.json`, `marketplace.json`, every `SKILL.md` front matter and section, the commands and subagents, script references and flags used in the docs, the README, the site files, then runs the unit tests against saved HTML, robots.txt, sitemap and llms.txt fixtures with a fake fetcher. The tests make no network requests. After adding or editing a skill, run `node scripts/build-docs.mjs` to refresh the skill lists in this README, `index.html` and `llms.txt`.

## Contributing

Corrections with a source are the most useful contribution: a crawler token that changed, a rich result Google retired, a false positive with the HTML that caused it. See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

MIT. See [LICENSE](LICENSE). Made by [Muhammad Asim Saleem](https://www.asimsaleem.dev).
