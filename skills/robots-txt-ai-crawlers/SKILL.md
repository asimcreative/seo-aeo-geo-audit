---
name: robots-txt-ai-crawlers
description: Reviews and rewrites robots.txt for search engines and AI crawlers. Sorts each AI bot into training, search or answer, and user-triggered fetch, drafts an open, search-only or closed policy, explains robots.txt vs noindex, and finds CDN or firewall rules that return 403 to AI bots. Use when someone asks to block GPTBot, allow ChatGPT search, block AI training, check robots.txt, robots.txt for AI, or why AI bots get 403.
license: MIT
---

# robots.txt and AI crawlers

robots.txt tells crawlers which paths they may fetch. This skill checks the file against the standard, maps each AI crawler to what it is used for, and writes a policy the site owner actually chose.

In the audit report: findings `crawl.robots-blocked`, `crawl.robots-file`, `geo.ai-bots-blocked`, `geo.training-bots` and `geo.bot-response` point here.

## When to use
- The audit says robots.txt blocks a page, is missing, or blocks AI search bots.
- The owner wants to allow AI search and answer bots but refuse model training, or the reverse.
- AI crawlers get 403 or a challenge page even though robots.txt allows them.
- robots.txt was copied from a template and nobody knows what it does.

## When not to use
- The goal is to keep a page out of search results: robots.txt does not do that, use noindex via `technical-crawl-indexing`.
- The sitemap line points at a broken or missing sitemap: use `xml-sitemaps`.
- The question is about an llms.txt file: use `llms-txt`.
- Duplicate URLs: use `canonical-tags`, not Disallow.

## Steps
1. Run `node scripts/ai-crawlers.mjs https://www.example.com` to list which AI crawlers the current file allows for the page.
2. Read the live file with `curl -s https://www.example.com/robots.txt` and the status with `curl -sI`. Check every host the site uses.
3. Ask the owner which policy they want, using the crawler table below: open (all crawlers), search-only (search, answer and user fetch bots allowed, training refused), or closed (all AI bots refused, search engines kept). Do not pick for them; it is a business decision.
4. Draft the file with `node scripts/ai-crawlers.mjs https://www.example.com --policy search-only` (or `open`, `closed`), then merge it with the site's existing rules for admin, cart or search pages. Remember each named group needs its own copy of those rules.
5. Check the firewall and CDN. If `geo.bot-response` or `geo.ai-bots-blocked` shows a 403, a challenge page or a timeout for an AI user agent, the block is in the WAF, bot management or hosting layer, not robots.txt. Find the AI bot or bot fight setting in the CDN dashboard, or a user agent rule in the server config, and align it with the chosen policy. Cloudflare, for example, has per-category AI crawler settings and its docs note robots.txt directives are voluntary (https://developers.cloudflare.com/bots/additional-configurations/block-ai-bots/).
6. Explain the limit of user-triggered fetchers: several owners say these may not follow robots.txt, so the only hard block is at the WAF.
7. Ask the user before uploading a new robots.txt or changing firewall rules, show a diff of the file, and keep the old file to roll back.
8. Deploy, then run the tests in Verify.

## Rules from the standard
robots.txt is defined by RFC 9309 (https://www.rfc-editor.org/rfc/rfc9309.html), and Google documents its parser at https://developers.google.com/search/docs/crawling-indexing/robots/robots_txt.
- The file lives at the root of each host, protocol and port: `https://www.example.com/robots.txt` does not cover `https://shop.example.com`.
- A crawler uses one group, the one with the most specific matching `User-agent`. Rules in `User-agent: *` do not add to a named group, so a named group must repeat any rule it needs.
- The longest matching path wins. On a tie between Allow and Disallow, Allow wins. `*` matches any run of characters and `$` anchors the end. Paths are case-sensitive, user agent names are not.
- Google supports `user-agent`, `allow`, `disallow` and `sitemap`. It ignores `crawl-delay` and does not support `noindex` in robots.txt. Some other crawlers read `Crawl-delay`.
- Google reads the first 500 KiB and usually caches the file for up to 24 hours.
- A 4xx for robots.txt (except 429) means no restrictions. A 5xx or 429 makes Google stop crawling for a while, then fall back to a cached copy.
- RFC 9309 states that robots.txt is not access control. Listing a secret path in it only advertises the path.

## robots.txt vs noindex
Disallow stops fetching. It does not stop indexing: a blocked URL can still appear in Google with no snippet if other pages link to it. Noindex stops indexing but only works if the crawler can fetch the page and read it. Use one or the other per URL, never both.

## AI crawlers by purpose
Owner docs, checked 2026-12-31: OpenAI https://developers.openai.com/api/docs/bots, Anthropic https://support.claude.com/en/articles/8896518, Perplexity https://docs.perplexity.ai/guides/bots, Google https://developers.google.com/crawling/docs/google-extended, Apple https://support.apple.com/en-us/119829, Meta https://developers.facebook.com/docs/sharing/webmasters/web-crawlers/, Common Crawl https://commoncrawl.org/ccbot, Amazon https://developer.amazon.com/amazonbot, DuckDuckGo https://duckduckgo.com/duckduckgo-help-pages/results/duckassistbot, Mistral https://docs.mistral.ai/robots. Recheck these pages before relying on the table, because tokens change.

| Token | Owner | Category | Notes |
| --- | --- | --- | --- |
| GPTBot | OpenAI | Training | |
| ClaudeBot | Anthropic | Training | Honours robots.txt and Crawl-delay |
| Google-Extended | Google | Training | Token only, no separate user agent. Covers Gemini training and grounding. Google says it does not affect Google Search |
| Applebot-Extended | Apple | Training | Token only, does not crawl. Opts out of training Apple's generative models |
| CCBot | Common Crawl | Training (indirect) | Open dataset widely used for AI training |
| MistralAI-Training | Mistral | Training | |
| meta-externalagent | Meta | Training and indexing | Mixed purpose |
| Amazonbot | Amazon | Mixed | May be used to train Amazon models. No crawl-delay support |
| OAI-SearchBot | OpenAI | Search | Sites that opt out are not shown in ChatGPT search answers |
| Claude-SearchBot | Anthropic | Search | Search quality |
| PerplexityBot | Perplexity | Search | Search results, not training |
| meta-webindexer | Meta | Search | Meta AI search results and citations |
| Amzn-SearchBot | Amazon | Search | Alexa and other search, not training |
| MistralAI-Index | Mistral | Search | |
| DuckAssistBot | DuckDuckGo | Answer | Real-time fetches for cited answers, not training |
| Applebot | Apple | Search, mixed | Spotlight, Siri, Safari, may help train Apple models |
| ChatGPT-User | OpenAI | User fetch | robots.txt rules may not apply |
| Claude-User | Anthropic | User fetch | |
| Perplexity-User | Perplexity | User fetch | Generally ignores robots.txt |
| meta-externalfetcher | Meta | User fetch | May bypass robots.txt |
| Amzn-User | Amazon | User fetch | |
| MistralAI-User | Mistral | User fetch | |
| OAI-AdsBot | OpenAI | Other | Ad landing page checks |
| facebookexternalhit | Meta | Other | Link previews |

Google's AI features in Search draw on the normal Search index. Google says a page must be indexed and eligible to show with a snippet (https://developers.google.com/search/docs/appearance/ai-features), so blocking Googlebot removes a site from both, and Google-Extended does not control them. Google has announced a shared training token, `__usage_ai-training`, for early 2027; it was not live when this was written.

## Checklist
- [ ] robots.txt answers 200 at the root of every host, as plain UTF-8 text
- [ ] Googlebot and Bingbot are not blocked from pages meant to rank
- [ ] Each AI token sits in the group the owner chose
- [ ] Shared rules (admin, cart, internal search) repeated in every named group
- [ ] No noindex lines, no secret paths
- [ ] Absolute `Sitemap:` line present
- [ ] WAF and CDN settings match robots.txt, no 403 for allowed bots
- [ ] Owner approved the policy and the final file

## Example

Open policy, everything allowed except private paths:

```text
User-agent: *
Disallow: /admin/
Disallow: /cart/

Sitemap: https://www.example.com/sitemap.xml
```

Search-only policy, training refused, search and user fetches allowed:

```text
User-agent: GPTBot
User-agent: ClaudeBot
User-agent: Google-Extended
User-agent: Applebot-Extended
User-agent: CCBot
User-agent: MistralAI-Training
User-agent: meta-externalagent
User-agent: Amazonbot
Disallow: /

User-agent: *
Disallow: /admin/
Disallow: /cart/

Sitemap: https://www.example.com/sitemap.xml
```

Bots not named, such as OAI-SearchBot, Claude-SearchBot, PerplexityBot and the user fetchers, fall through to `*`. Blocking Google-Extended also removes Gemini grounding, and blocking meta-externalagent or Amazonbot also affects their indexing, so confirm the owner accepts that.

Closed policy, every listed AI token refused, classic search kept:

```text
User-agent: GPTBot
User-agent: OAI-SearchBot
User-agent: ChatGPT-User
User-agent: ClaudeBot
User-agent: Claude-SearchBot
User-agent: Claude-User
User-agent: PerplexityBot
User-agent: Perplexity-User
User-agent: Google-Extended
User-agent: Applebot-Extended
User-agent: CCBot
User-agent: meta-externalagent
User-agent: meta-webindexer
User-agent: meta-externalfetcher
User-agent: Amazonbot
User-agent: Amzn-SearchBot
User-agent: Amzn-User
User-agent: DuckAssistBot
User-agent: MistralAI-Training
User-agent: MistralAI-Index
User-agent: MistralAI-User
Disallow: /

User-agent: *
Disallow: /admin/
Disallow: /cart/

Sitemap: https://www.example.com/sitemap.xml
```

## Verify
- Rerun `node scripts/ai-crawlers.mjs https://www.example.com` and `node scripts/audit.mjs https://www.example.com` and confirm the crawl and geo findings match the chosen policy.
- `curl -s -o /dev/null -w "%{http_code}\n" -A "OAI-SearchBot" https://www.example.com/` should print 200 for an allowed bot. Some firewalls verify bots by IP, so a spoofed user agent can get a different answer than the real crawler; server logs show the truth.
- In Search Console, open the robots.txt report to see the fetched version, and use URL Inspection to confirm Googlebot is allowed.

## Limits
- robots.txt is a request, not enforcement. Well-behaved crawlers follow it; others may not.
- Nobody outside each company knows exactly how crawled pages feed training or answers. Allowing search bots improves the odds of being cited, it does not guarantee it.
- The token list changes. Check the owner pages above before each policy change.
