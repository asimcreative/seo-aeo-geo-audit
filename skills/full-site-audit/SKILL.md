---
name: full-site-audit
description: Runs a complete SEO, AEO and GEO audit of a website from one URL, using the bundled no-key Node scripts for the mechanical checks and a careful manual review for what scripts cannot judge, then ranks the fixes and applies them with the user's approval. Use when someone asks to "audit my website", "SEO audit", "check my site for AI search", "GEO audit", "AEO audit", "why is my site not showing in ChatGPT or Google", or pastes a URL and asks what to fix.
license: MIT
---

# Full SEO, AEO and GEO site audit

This is the entry point of the plugin. It runs the audit script, reads the result like a specialist, checks what the script cannot, and turns it all into a short list of fixes that the agent can apply. Classic SEO comes first because answer engines and generative engines mostly draw on pages that are already crawlable, indexed and clear.

## When to use
- Someone gives a URL and wants to know what to fix for search, featured snippets, People Also Ask or AI answers.
- Before and after a redesign, a migration or a big content change, to compare like for like.
- A client or manager needs an audit report with priorities.

## When not to use
- One narrow question, such as "is my robots.txt right?": go straight to the matching skill (`robots-txt-ai-crawlers`, `llms-txt`, `structured-data-by-page-type` and so on).
- Diagnosing a traffic drop from analytics or Search Console data: start with `search-console-reading`; the audit can follow.
- Sites you do not own or have no permission to test. The script makes a few dozen polite requests; do not run it in loops against other people's sites.

## Steps
1. Confirm the URL and the goal (more search traffic, AI citations, local leads, a client report). Ask whether the current folder holds the site's code; that decides whether fixes can be applied here.
2. Run the script. Inside Claude Code it is `node "${CLAUDE_PLUGIN_ROOT}/scripts/audit.mjs" <url>`; elsewhere `node scripts/audit.mjs <url>` from the cloned repo. Defaults: 5 pages, a 20-link sample, an AI user-agent response test. Use `--pages 10` for bigger sites, `--quick` for one page, `--resolve host:ip` when local DNS fails, `--no-bot-check` if the owner does not want test requests with crawler tokens.
3. Read `seo-audit/<host>/report.md` and keep `report.json` open for exact values. Note the overall score, the weakest areas and the "Fix these first" list.
4. Sanity-check every critical and high finding before you repeat it. Open the URL, view the source, and confirm the evidence. A noindex on a staging page, or a block the owner chose on purpose, is not a bug.
5. Do the judgment review the script cannot do (see the table below). Read the home page, one key service or product page and one article as a visitor would. Where the agent supports subagents, run the three reviews in parallel: technical, content and AEO, and GEO.
6. Merge the results into one ranked list: first anything that stops crawling or indexing, then what stops pages being understood or quoted, then polish. Group findings that share one template, since one edit fixes every page.
7. Present the top fixes in plain words with the evidence, the effort and the skill that explains each one. Ask which to apply.
8. Apply approved fixes with `applying-fixes-in-code`: find where each tag, file or rule comes from, make the smallest change, show the diff. Never deploy, edit live robots.txt, change redirects or touch DNS or CDN settings without an explicit yes.
9. Verify. Rebuild and run `node scripts/audit.mjs <url> --html <built-file>` on the changed output, or rerun the live audit after deploy. Compare the two `report.json` files by finding id.
10. If a report is needed, write it with `audit-reporting`.

## What the script checks and what needs a human eye

| Area | Script checks | Review by reading |
| --- | --- | --- |
| Crawl and indexing | Status, redirects, HTTPS, noindex, canonical, robots.txt rules, sitemap, www and http variants | Whether blocked or noindexed pages are meant to be; parameter and faceted URL traps |
| Titles, meta, headings | Presence, length ranges, duplicates, H1 count, heading order, viewport, Open Graph | Whether titles match what people search; whether the H1 promises what the page delivers |
| Structured data | JSON-LD parse, @context, required and recommended fields, retired types, FAQ text visible | Whether the markup matches the visible page and the right type is used |
| Content and E-E-A-T | Word count, author and date signals on articles | Real expertise, sources, first-hand detail, thin or duplicated pages |
| Answer readiness | Question headings, short answer after each, lists and tables, snippet controls | Whether answers are correct, direct and complete; which real questions are missing |
| AI search readiness | AI crawler rules, server response to AI user agents, llms.txt format, entity markup, name consistency, raw HTML text | Whether facts about the business agree across the site and its profiles; whether the content is worth citing |
| Speed | TTFB sample, HTML size, compression, render-blocking scripts, image sizes, page weight estimate | Field Core Web Vitals from PageSpeed Insights or Search Console |
| Images and links | Alt coverage, formats, lazy loading, internal and external links, broken link sample, anchor text | Whether alt text is accurate, whether key pages get enough internal links |

## Skills by finding area
- Crawl: `technical-crawl-indexing`, `redirects-and-status-codes`, `robots-txt-ai-crawlers`, `xml-sitemaps`, `canonical-tags`, `hreflang-international`, `javascript-seo`, `site-migrations`
- Page: `titles-meta-and-headings`, `open-graph-social-previews`, `structured-data-by-page-type`, `internal-linking`, `image-seo`, `core-web-vitals`
- Content and AEO: `content-quality-eeat`, `answer-ready-blocks`, `faq-and-howto`
- GEO: `robots-txt-ai-crawlers`, `llms-txt`, `entity-brand-consistency`, `ai-search-citations`
- Site types: `local-seo`, `ecommerce-seo`
- Data and delivery: `search-console-reading`, `audit-reporting`, `applying-fixes-in-code`

## Checklist
- [ ] Owner confirmed the URL, goal and permission to test
- [ ] Script run, report.md and report.json saved
- [ ] Every critical and high finding confirmed by hand
- [ ] Judgment review done for content, answers and entity facts
- [ ] Fixes ranked, grouped by template, explained with evidence
- [ ] Approved fixes applied as small diffs, nothing deployed without a yes
- [ ] Re-audit run and compared by finding id
- [ ] Limits stated: no ranking, Search Console, field CWV or citation data

## Example
A user writes: "Audit https://www.example.com, we are not showing up in AI answers."

```text
$ node scripts/audit.mjs https://www.example.com
Overall 71/100 for https://www.example.com/ (5 page(s), 14 finding(s))
Top fixes:
  [high] robots.txt blocks 3 AI search or answer crawler(s) (geo.ai-bots-blocked)
  [high] Only 12 words in the raw HTML; content seems to need JavaScript (geo.js-dependence)
  [medium] No canonical URL (crawl.canonical)
```

Answer in this order: robots.txt blocks OAI-SearchBot, PerplexityBot and Claude-SearchBot through a copied "block all bots" template, so those services cannot fetch the pages (ask whether that was intended). The home page ships an empty app shell, so crawlers that read raw HTML see almost no text; server rendering or static generation fixes it. Then the smaller items. Offer to draft the robots.txt change with `node scripts/ai-crawlers.mjs https://www.example.com --policy search-only` and to find where the canonical tag should be added in the code.

## Verify
- Rerun `node scripts/audit.mjs <url>` with the same flags and compare finding ids between the old and new `report.json`.
- For a page fix before deploy, run `node scripts/audit.mjs <url> --html <built file>`.
- Confirm Google-facing fixes with URL Inspection in Search Console and the Rich Results Test.

## Limits
- The script reads server HTML, one sample at a time, from where it runs. It cannot see rankings, Search Console data, field Core Web Vitals, rendered JavaScript, backlinks or what AI systems actually cite.
- Scores summarise this tool's checks. They are not a prediction of rankings or citations, and they are not comparable with other tools' scores.
- Nobody outside the search and AI companies knows exactly how answers pick sources. Present every AEO and GEO fix as improving the odds.
