---
name: audit-reporting
description: Turns the report.json and report.md written by the audit script into a client-ready or team-ready report, with a plain-words summary, honest notes on what the scores mean, a fix list ranked by impact and effort, owners and dates, what was not checked, and a re-audit plan. Use when someone asks "write up the SEO audit", "make a client report", "summarise the audit for my boss", "prioritise these SEO fixes", or "what do these scores mean".
license: MIT
---

# Writing the audit report

The audit script produces raw findings and area scores. People who act on them need a short, honest document that says what matters, who fixes it and by when. This skill writes that document.

In the audit report: this skill covers every finding id; it links each one to the skill that fixes it.

## When to use
- After running `node scripts/audit.mjs <url>` and getting `report.json` and `report.md`.
- A user wants a report for a client, manager or developer team.
- A user asks what a score means or which fixes to do first.

## When not to use
- Applying the fixes in code: use `applying-fixes-in-code`.
- Reading Search Console data for the report: use `search-console-reading`, then add its results here.
- Explaining one finding in depth: use the skill named for that finding id.

## Steps
1. Read `report.json` for exact values and `report.md` for wording. Note the URL, the date and time of the run, the number of pages checked and the flags used (`--pages`, `--quick`, `--no-bot-check`). These go at the top of the report.
2. Group findings by area (crawl, onpage, schema, content, aeo, geo, perf, images, links, intl) and by how many pages each affects. A finding on every page usually lives in a shared template, which is one fix.
3. Explain the scores honestly. Each area score from 0 to 100 summarises the results of this script's checks in that area on the pages it fetched; read the weighting in the script or report.md rather than guessing it. Say plainly that it is not a ranking prediction, not a Google score, and not comparable with other tools' scores.
4. Rate each fix for impact and effort. Impact: high if it can stop pages being crawled, indexed or shown (blocked by robots.txt, noindex, 5xx, broken canonical, search bots blocked), medium if it affects how results look or how well pages answer questions (titles, structured data errors, thin content), low for polish. Effort: small (one template or config line), medium (several templates or content edits), large (rebuild or many pages of content). Do the high impact, small effort items first.
5. Assign an owner role and a target date for each fix: developer, content writer, site owner, or the person who controls hosting or DNS. Ask the user for real names and dates; do not invent them.
6. Write the executive summary last, in five sentences or fewer, in plain words a non-specialist can act on. No jargon without a one-line explanation.
7. List what was not checked. Always include: real rankings, Search Console data, field Core Web Vitals (CrUX), content that only appears after JavaScript runs, what AI systems actually cite, backlinks, search volume. Add anything skipped by flags, such as the bot check under `--no-bot-check`.
8. Add the re-audit plan: rerun the same command with the same flags after fixes ship, and again after a set interval, so scores compare like for like.
9. Remove anything sensitive before sharing: staging URLs, internal IPs from `--resolve`, tokens in URLs, customer data in page samples.
10. Show the draft to the user before sending it to a client or posting it anywhere.

## Writing rules for the report
- Every claim ties to a finding id, a URL and a value from the script, or to a named official source.
- No promised outcomes. Write "should help Google read the page" or "improves the odds", never "will rank" or "will be cited".
- No invented industry averages or benchmarks. If a threshold is mentioned, name its source (for example web.dev for Core Web Vitals).
- Keep existing positive facts about the site that are true; the report is not a sales pitch for more work.

## Checklist
- [ ] Run details at the top: URL, date, pages checked, flags.
- [ ] Executive summary of five sentences or fewer.
- [ ] Scores explained as summaries of this script's checks, not ranking predictions.
- [ ] Fix list ranked by impact and effort, with finding ids.
- [ ] Owner role and date for each fix, confirmed with the user.
- [ ] "Not checked" section present.
- [ ] Re-audit plan with the exact command.
- [ ] Sensitive details removed; user approved before sharing.

## Example
Report template:

```markdown
# Site audit: example.com

Run: 2027-01-05 10:30 UTC, `node scripts/audit.mjs https://example.com --pages 25`, 25 pages checked.

## Summary
Search engines can reach the site, but 4 service pages tell Google not to index them, so they cannot appear in search. Titles are missing on the blog template. The home page has no business details in structured data. Fixing the first item is a one-line change and matters most. Nothing here guarantees rankings; it removes obstacles.

## Scores
| Area | Score | What it means |
| --- | --- | --- |
| Crawl | 62 | Summary of this script's crawl checks on the pages fetched |
| On-page | 78 | Same, for titles, descriptions, headings |
Scores summarise this script's checks only. They are not a ranking prediction.

## Fix list
| # | Finding | Pages | Impact | Effort | Owner | Due |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | crawl.noindex on /services/* | 4 | High | Small | Developer | 2027-01-12 |
| 2 | onpage.title missing on blog template | 11 | Medium | Small | Developer | 2027-01-12 |
| 3 | geo.entity no Organization markup | 1 | Medium | Small | Developer | 2027-01-19 |
| 4 | content.thin on /locations/* | 6 | Medium | Large | Content writer | 2027-02-15 |

## Not checked
Rankings, Search Console data, field Core Web Vitals, JavaScript-rendered content, AI citations, backlinks, search volume.

## Re-audit
Rerun the same command after fixes 1 to 3 ship, then monthly.
```

## Verify
- Every row in the fix list matches a finding id and page count in `report.json`.
- Rerun `node scripts/audit.mjs <url>` with the same flags after fixes ship and compare scores and finding counts with the first run.
- Ask someone who did not see the raw output to read the summary and say what to do first; if they cannot, rewrite it.

## Limits
- The scores reflect only the checks this script runs on the pages it fetched. A page outside the sample can have problems the report does not mention.
- Impact ratings are judgement based on what each issue blocks, not measured traffic effects.
- The report cannot say how rankings, traffic or AI citations will change after the fixes.
