---
name: ai-search-citations
description: Improves the odds that AI answer engines and AI search features cite a site (GEO), by making pages crawlable by the search and answer bots, indexed in normal search, clearly answered, sourced and current, then measures results with referrals, webmaster reports, logged prompt checks and bot hits. Use when someone asks "get cited by ChatGPT", "show up in AI Overviews", "GEO", "generative engine optimization", "why doesn't Perplexity mention us", or "track AI traffic".
license: MIT
---

# Getting cited in AI answers (GEO)

AI answer engines mostly cite pages they can fetch and that already rank or index well in a search index. This skill fixes the access and content basics that improve the odds of citation, and sets up honest measurement.

In the audit report: `geo.ai-bots-blocked`, `geo.bot-response`, `geo.js-dependence`, `geo.entity`, `aeo.answer-blocks`, `content.dates` are the findings most related to citations; each has its own skill listed below.

## When to use
- A user wants their site to appear as a source in AI answers or Google's AI features.
- AI referral traffic is low or unknown and the user wants to measure it.
- After an audit, to turn GEO findings into a plan.

## When not to use
- Allowing or blocking specific AI crawlers in robots.txt: use `robots-txt-ai-crawlers`.
- Writing question headings and short answer blocks: use `answer-ready-blocks`.
- Content depth, authorship and dates: use `content-quality-eeat`.
- Pages that need JavaScript to show content: use `javascript-seo`.
- The llms.txt file: use `llms-txt`.

## How the main services find pages (from their own docs)
| Service | What to allow | Source |
| --- | --- | --- |
| Google AI Overviews and AI Mode | Googlebot and normal indexing. Google says a page must be indexed and eligible to show with a snippet, and needs no special files or markup | https://developers.google.com/search/docs/appearance/ai-features |
| ChatGPT search | `OAI-SearchBot`. OpenAI says sites opted out of it will not be shown in ChatGPT search answers | https://developers.openai.com/api/docs/bots |
| Claude search and user fetches | `Claude-SearchBot`, `Claude-User` | https://support.claude.com/en/articles/8896518 |
| Perplexity | `PerplexityBot` (search, not training) | https://docs.perplexity.ai/guides/bots |
| Microsoft Copilot and Bing AI summaries | `Bingbot` and Bing indexing; Bing reports citations in its AI Performance report | https://blogs.bing.com/webmaster/February-2026/Introducing-AI-Performance-in-Bing-Webmaster-Tools-Public-Preview |
| DuckDuckGo AI answers | `DuckAssistBot` | https://duckduckgo.com/duckduckgo-help-pages/results/duckassistbot |

Training crawlers (GPTBot, ClaudeBot, Google-Extended, CCBot and others) are a separate choice. Blocking them does not remove a site from the search bots above.

## Steps
1. Confirm access. Run `node scripts/ai-crawlers.mjs https://example.com` and check that the search and answer bots in the table are allowed for the pages that matter. If the user wants changes, use `robots-txt-ai-crawlers` and ask before editing robots.txt.
2. Confirm the bots get real HTML. Check `geo.bot-response` in the audit: a firewall, CDN bot rule or challenge page that returns 403 or a captcha to these agents blocks citation as surely as robots.txt. Ask the user before changing firewall or CDN rules.
3. Confirm normal indexing. Google's AI features draw on pages indexed in Search, and Copilot on Bing. Check the pages in Search Console URL Inspection and Bing Webmaster Tools. Fix noindex, canonical and sitemap problems first (`technical-crawl-indexing`, `canonical-tags`, `xml-sitemaps`).
4. Check the Google opt-out settings. Search Console has a Search generative AI control under Settings that includes sites by default (https://support.google.com/webmasters/answer/16908024); `nosnippet` and `max-snippet` can also stop a page being a direct input for AI Overviews and AI Mode (https://developers.google.com/search/docs/fundamentals/gen-ai-controls). Make sure neither was set by accident.
5. Answer clearly. For each target question, put a direct answer in the first lines under a heading that matches the question, then the detail. Use lists and tables for steps and comparisons (`answer-ready-blocks`).
6. Show sources and first-hand facts. State who wrote the page and why they know, cite primary sources inline with links, and add original material: your own prices, test results, photos, process steps, local knowledge. Bing's AI Performance announcement (linked in the table) lists supporting claims with evidence and keeping content current among its publisher tips.
7. Keep facts consistent. The name, address, prices, founding year and product specs must match across the site, structured data and main profiles (`entity-brand-consistency`). Conflicting facts give an engine a reason to cite someone else.
8. Keep pages fresh. Update facts that change, show a visible "Updated" date only when the content really changed, and set `dateModified` to match. Notify engines that support IndexNow (Bing and others) when pages change.
9. Set up measurement before making claims about results (next section). Record a baseline date.
10. Report back honestly: what was changed, what will be measured, and that citations cannot be guaranteed.

## How to measure
- **Webmaster reports.** Google Search Console has a Generative AI performance report with clicks and impressions from AI Overviews and AI Mode (https://support.google.com/webmasters/answer/16984139). Bing Webmaster Tools has an AI Performance report, in public preview, with citation counts and grounding queries for Copilot and Bing AI summaries, without clicks.
- **Analytics referrals.** In the analytics tool, filter sessions by referrer or source domain, for example `chatgpt.com`, `perplexity.ai`, `gemini.google.com`, `copilot.microsoft.com`, `claude.ai`. Some assistants add a `utm_source` tag to cited links; check your own data rather than assume. Many AI clicks arrive with no referrer and show as direct traffic, so treat the number as a floor.
- **Manual prompt checks.** Keep a log of 10 to 30 real customer questions. Each month, ask each assistant the same questions, and record the date, the assistant, whether you were cited, which URL, and which competitors appeared. Answers vary by user, location and time, so look for trends across months, not single results.
- **Server logs.** Count hits from the bot user agents above per day and per URL, and the status codes they got. Verify important bots against the published IP lists (for example OpenAI publishes `https://openai.com/searchbot.json`), because user agent strings are easy to fake.

## Checklist
- [ ] Search and answer bots allowed in robots.txt for key pages.
- [ ] Bots get status 200 and full HTML, not a challenge page.
- [ ] Key pages indexed in Google and Bing.
- [ ] Search generative AI control and snippet settings checked.
- [ ] Each target question answered directly near the top of a page.
- [ ] Sources cited, author shown, first-hand facts present.
- [ ] Facts consistent across pages, markup and profiles.
- [ ] Baseline recorded: webmaster reports, referral counts, prompt log, bot hits.

## Example
Prompt check log, kept in a spreadsheet or Markdown file:

```markdown
| Date       | Assistant  | Question                                   | Cited? | Our URL                     | Others cited          |
| ---------- | ---------- | ------------------------------------------ | ------ | --------------------------- | --------------------- |
| 2027-01-05 | Assistant A| how much does a tankless water heater cost | No     |                             | example-rival.com     |
| 2027-01-05 | Assistant B| how much does a tankless water heater cost | Yes    | example.com/pricing         | example-rival.com     |
| 2027-02-05 | Assistant A| how much does a tankless water heater cost | Yes    | example.com/pricing         |                       |
```

Log line count for bot hits (combined log format):

```sh
grep -E "OAI-SearchBot|Claude-SearchBot|PerplexityBot|DuckAssistBot|bingbot" access.log | awk '{print $9}' | sort | uniq -c
```

## Verify
- Rerun `node scripts/audit.mjs https://example.com` and confirm the GEO findings listed above are fixed.
- Rerun `node scripts/ai-crawlers.mjs https://example.com` and confirm the intended bots are allowed.
- Use Search Console URL Inspection on key pages to confirm they are indexed.
- Compare the prompt log and referral counts against the baseline after at least one full month.

## Limits
- No one outside the engines knows exactly how AI answers pick sources, and the selection changes often. Everything here improves the odds; nothing guarantees a citation.
- The audit script cannot see what AI systems cite, Search Console data, or rankings.
- Referral data undercounts AI traffic, and manual prompt checks are samples, not measurements of all users.
- Do not quote third-party "GEO studies" as rules; check any claim against the engine's own documentation.
