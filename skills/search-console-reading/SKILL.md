---
name: search-console-reading
description: Reads Google Search Console correctly, covering the Performance report, Generative AI performance, Page indexing, URL Inspection, Sitemaps, Core Web Vitals and rich result reports, with the data limits that cause wrong conclusions, fair date comparisons and regex filters for questions and brand terms. Use when someone asks "read my Search Console", "why did clicks drop", "pages not indexed", "crawled currently not indexed", "compare traffic year over year", or "regex filter for questions".
license: MIT
---

# Reading Google Search Console

Search Console is the only first-party source for how Google sees a site, but its numbers have limits that are easy to misread. This skill reads each report in order and turns what it shows into fixes.

In the audit report: Search Console confirms or overrides findings such as `crawl.noindex`, `crawl.canonical`, `crawl.sitemap`, `schema.fields` and the `perf.*` lab checks. The audit script itself cannot read Search Console.

## When to use
- A user shares Search Console exports or screenshots, or gives access, and asks what they mean.
- Traffic changed and the user wants to know why.
- After deploying audit fixes, to confirm Google picked them up.

## When not to use
- Fixing a specific indexing cause: use `technical-crawl-indexing`, `canonical-tags`, `xml-sitemaps` or `redirects-and-status-codes`.
- Improving Core Web Vitals: use `core-web-vitals`.
- Measuring AI assistant citations outside Google: use `ai-search-citations`.

## Data limits to state before any conclusion
| Limit | What Google says | Source |
| --- | --- | --- |
| Anonymized queries | Rare queries are omitted from tables to protect privacy but included in chart totals, so table rows do not sum to the chart | https://support.google.com/webmasters/answer/17010575 |
| Row limit | Tables show at most 1,000 rows; Search Console stores top rows, not all rows | https://support.google.com/webmasters/answer/96568 |
| Filters | Adding a query filter drops anonymized queries; match plus no-match may not equal the total | https://support.google.com/webmasters/answer/17011259 |
| Freshness | Data is usually available in 2 to 3 days; the newest data can be preliminary | https://support.google.com/webmasters/answer/96568 |
| Time zone | Daily data is labelled in Pacific Time | https://support.google.com/webmasters/answer/17010575 |
| Sampling | Most reports cover a representative sample of URLs; Page indexing gives full totals | https://support.google.com/webmasters/answer/96568 |
| History | Search Console keeps about 16 months of performance data | https://support.google.com/analytics/answer/13682862 |
| Aggregation | Chart totals aggregate by property, page tables by page, so they can differ | https://support.google.com/webmasters/answer/7576553 |

## Steps
1. Confirm the property. Check whether it is a Domain property or a URL-prefix property, and that it covers the canonical host (https, www or not). A URL-prefix property for the wrong host shows little data.
2. Performance report (https://support.google.com/webmasters/answer/7576553). Set Search type to Web, date range to the last 3 months, and show all four metrics. Read the chart for the date of any change first, then the Queries and Pages tabs. Average position is the topmost position of the site per query, averaged, so a new low-ranking page can lower it while clicks grow.
3. Compare fairly. Compare equal-length ranges that contain the same weekdays, and prefer weekly or monthly granularity, which Google says neutralises the day-of-the-week effect (https://support.google.com/webmasters/answer/17011165). For seasonal businesses compare year over year. Only one comparison can be active at a time.
4. Use regex filters. Filters use RE2 syntax, match partially by default and are not case-sensitive unless the expression starts with `(?-i)` (same source). Use the patterns in the Example section for question queries and brand queries. Where shown, the built-in branded query filter is an alternative; Google says it is not available for low-impression sites.
5. Generative AI performance report. If present, it shows clicks and impressions from AI Overviews and AI Mode (https://support.google.com/webmasters/answer/16984139). Absence usually means too few impressions or an opt-out in Settings.
6. Page indexing report (https://support.google.com/webmasters/answer/7440203). Look at "Why pages aren't indexed". Google says not indexed is not necessarily bad: duplicates, redirects and intentional noindex are expected. Focus on important pages listed under reasons such as "Crawled - currently not indexed", "Discovered - currently not indexed", "Soft 404", "Server error (5xx)" or "Duplicate, Google chose different canonical than user". After fixing every instance, click Validate fix; Google says validation typically takes about two weeks.
7. URL Inspection (https://support.google.com/webmasters/answer/9012289). For one URL, compare the indexed result with Test live URL. Check the user-declared and Google-selected canonical, crawl allowed, indexing allowed, and View crawled page for the rendered HTML. A passing live test only confirms Google can access the page; it does not guarantee indexing. Request indexing has a daily limit, so use it for a few key URLs only.
8. Sitemaps report (https://support.google.com/webmasters/answer/7451001). Status should be Success. "Couldn't fetch" means Google could not load the file; "Has errors" means some entries failed. Discovered pages is a count parsed from the file, not a count of indexed pages.
9. Core Web Vitals report (https://support.google.com/webmasters/answer/9205520). It uses CrUX field data from real users, groups similar URLs, and rates each group by its worst metric. Thresholds for Good are LCP 2.5 s or less, INP 200 ms or less, CLS 0.1 or less. After a fix, Start Tracking runs a 28-day validation.
10. Rich result and enhancement reports. Each structured data type Google found appears as its own report with valid and invalid items. Fix errors first; warnings are optional fields. Reports disappear when Google retires a rich result type, which is not a site problem.
11. Write findings as: what changed, when, which pages or queries, likely cause, fix, and how to confirm. Never edit Search Console settings, remove URLs or submit changes without asking the user.

## Checklist
- [ ] Property type and host confirmed.
- [ ] Data limits stated next to any number quoted.
- [ ] Date ranges equal in length and weekday mix; weekly or monthly granularity used for comparisons.
- [ ] Question and brand queries split with regex filters.
- [ ] Important pages checked in Page indexing and URL Inspection.
- [ ] Sitemaps status Success.
- [ ] Core Web Vitals and rich result errors listed with the pages affected.
- [ ] No settings changed without the user's approval.

## Example
Regex filters for the Queries filter, Custom (regex):

```text
Question queries:
^(who|what|when|where|why|how|which|can|does|do|is|are|should)\b

Brand queries (include misspellings and the domain):
example ?co|examp?le ?company|example\.com

Non-brand: same brand pattern with "Doesn't match regex".
```

Before, a misleading reading (illustrative numbers):

```text
"Clicks fell 30% this week vs last week."  (Mon-Sun vs Tue-Mon, last 2 days preliminary)
```

After, a fair reading:

```text
Last 28 days vs previous 28 days, weekly view, Web search, final data only.
Clicks -6%, impressions +2%. Drop is in non-brand question queries on /blog/ pages
starting the week of 2027-01-11. Anonymized queries excluded from the filtered numbers.
```

## Verify
- After a fix, inspect the affected URL with Test live URL and confirm the issue is gone in the live result.
- Use Validate fix in Page indexing, or Start Tracking in Core Web Vitals, and record the date.
- Rerun `node scripts/audit.mjs https://example.com` to confirm the on-page side of the fix, since the script checks the HTML Google will fetch.

## Limits
- Search Console shows Google only. Bing Webmaster Tools and other engines need their own checks.
- Hidden rows, anonymized queries and sampling mean totals are estimates for detail views. Never present a filtered sum as total traffic.
- Search Console explains what happened, not always why. A drop can come from seasonality, a search feature change or competitors, none of which a site audit can see.
- The audit script cannot read Search Console data; the user must share access or exports.
