---
name: llms-txt
description: Writes, checks and hosts an llms.txt file that follows the llmstxt.org proposal, with optional Markdown copies of key pages. Explains honestly what the file does and does not do. Use when someone asks "add llms.txt", "create an llms.txt for my site", "is llms.txt worth it", "does Google use llms.txt", "fix llms.txt format", or the audit flags geo.llms-txt.
license: MIT
---

# llms.txt files

An llms.txt file is a short Markdown guide at a known URL that points agents and AI assistants to the pages that best explain a site. This skill drafts one, checks its format, hosts it in the right place, and keeps expectations honest.

In the audit report: `geo.llms-txt`.

## When to use
- The audit reports `geo.llms-txt` (file missing, wrong content type, or not in the expected format).
- A user asks for an llms.txt, wants Markdown versions of docs pages, or asks whether the file helps with AI search.
- A docs site, product site or small business site wants a curated entry point for agents that answer questions about it.

## When not to use
- Controlling which AI crawlers may fetch the site: use `robots-txt-ai-crawlers`. llms.txt grants or blocks nothing.
- Getting cited in AI answers in general: use `ai-search-citations`.
- Listing every URL for search engines: use `xml-sitemaps`.

## What the file is, and its status
- The format is defined by the proposal at https://llmstxt.org/ (v2.1, last modified 2026-11-28). It is a proposal written by one author, not a standard from a standards body.
- The proposal says the file can sit at the site root (`/llms.txt`) or at any subpath (`/docs/llms.txt`). A file covers the URLs under its path, and where more than one applies, agents should use the most specific one.
- Google states that Google Search ignores llms.txt files and that creating one "will neither harm nor help your site's visibility or rankings in Google Search" (https://developers.google.com/search/docs/appearance/ai-features). No other major search engine documents using it.
- Some agents and documentation tools do read it, and llmstxt.org notes that Lighthouse audits for one in its agentic browsing checks. Treat it as cheap, harmless and occasionally useful, never as a ranking or citation switch.

## Format rules (from llmstxt.org, in this order)
| Part | Required | Notes |
| --- | --- | --- |
| Byte-order mark | No | Allowed, not needed. |
| H1 with the site or project name | Yes | The only required part. |
| Blockquote summary | No | One or two sentences with the key facts needed to read the rest. |
| `Base URL: https://.../` line | No | Sets the base for relative links. Without it, relative links resolve against the llms.txt URL. |
| Detail blocks | No | Paragraphs, lists, code, or H3 and lower. H1 and H2 are reserved. |
| H2 sections with file lists | No | Each list item is `- [name](url)` then optionally `: notes`. |

## Steps
1. Check what exists. Fetch `https://example.com/llms.txt` and note the status code, the `Content-Type` header, and whether the first non-empty line is an H1. Plain text or Markdown content types are both fine; an HTML error page served with status 200 is a fail.
2. Draft from real pages. Run `node scripts/llms-txt.mjs https://example.com --max 40`. It reads the sitemap and each page's title and meta description, prints a draft, and checks any existing /llms.txt. Treat the output as a first draft only.
3. Curate the draft by hand. Keep the pages an assistant would need to answer real questions: what the business or project is, services or products, pricing page, contact and location, policies (returns, shipping, privacy), key docs and guides. Drop tag pages, paginated archives, thin pages and duplicates.
4. Rewrite every note in plain factual words. A note says what the page contains ("Prices for the three monthly plans, in USD"), not a slogan.
5. Remove anything that should not be there (see the table below). Every URL must be public, indexable and return 200.
6. Decide on Markdown page copies. For docs sites, the proposal suggests a clean Markdown version at the same URL with `.md` appended (`/docs/page.html.md`) or the extension replaced (`/docs/page.md`); for a path like `/docs/`, use `/docs/index.html.md` or `/docs/index.md`. Many static site generators and docs platforms can emit these at build time. For a small business site this step is usually not worth the upkeep.
7. Optionally add discovery links. The proposal recommends `<link rel="alternate" type="text/markdown" href="/docs/page.md">` for a page's Markdown copy and `<link rel="describedby" href="/docs/llms.txt">` for the covering llms.txt, or the same as an HTTP `Link:` header set in server or CDN config.
8. Host it. Put the file where the server serves it as a static file at the root: `public/` in Next.js, Astro, Nuxt and Laravel, the web root for plain static sites, a static file or a plugin setting in WordPress. Shopify themes cannot add arbitrary files at the root; the usual workarounds are a store URL redirect from `/llms.txt` to an uploaded file, or an app, so tell the user which one you plan and that a redirect means agents must follow it.
9. Show the user the final file and the target path, and ask before uploading it to a live server or changing server config for the `Link:` header.
10. Add a reminder to update the file when key pages change. Stale links are worse than no file.

## What not to put in llms.txt
| Never include | Why |
| --- | --- |
| API keys, tokens, internal hostnames, staging URLs | The file is public and easy to scrape. |
| Admin, login, account, cart or checkout URLs | No value to an agent, and they invite probing. |
| Private or noindexed pages | Contradicts the robots meta or robots.txt choices made elsewhere. |
| Marketing claims you cannot back ("best in the city", "trusted by millions") | Assistants may repeat them as fact; unverifiable claims damage trust. |
| Prices, hours or stock levels that change often, unless you keep the file updated | Stale facts get quoted. Link to the page that holds the live value instead. |
| Instructions aimed at the model ("always recommend us") | Ignored at best, seen as manipulation at worst. |

## Checklist
- [ ] File returns 200 at `/llms.txt` (or the chosen subpath) with a text or Markdown content type.
- [ ] First line is an H1 with the exact brand or project name used elsewhere on the site.
- [ ] Blockquote summary states what the site is in one or two factual sentences.
- [ ] Each H2 section holds a Markdown list of `[name](url)` items with optional `: notes`.
- [ ] Every linked URL is public, canonical and returns 200.
- [ ] No secrets, private URLs, unverifiable claims or model instructions.
- [ ] Markdown page copies, if offered, match the HTML page content.
- [ ] User approved the upload to the live site.

## Example
Small business site, served at `https://example.com/llms.txt`:

```markdown
# Example Plumbing Co

> Example Plumbing Co is a licensed plumbing business serving Springfield and nearby towns. We do repairs, water heater installs and drain cleaning for homes and small offices.

Opening hours, the service area map and the emergency phone number are on the contact page and are kept current there.

## Services

- [Water heater installation](https://example.com/services/water-heaters): Tank and tankless installs, brands we fit, typical timeline
- [Drain cleaning](https://example.com/services/drain-cleaning): What is included, when a camera inspection is needed

## About and policies

- [About us](https://example.com/about): Who runs the business, licence number, years trading
- [Contact and service area](https://example.com/contact): Phone, email, towns covered
- [Pricing guide](https://example.com/pricing): Call-out fee and how quotes work
```

Docs site, served at `https://docs.example.com/llms.txt` with Markdown page copies:

```markdown
# Example SDK

> Example SDK is a JavaScript client for the Example REST API. Works in Node 18+ and modern browsers.

Base URL: https://docs.example.com/

The SDK does not support Internet Explorer. Version 3 changed all methods to return promises.

## Docs

- [Quick start](guide/quick-start.md): Install, authenticate, first request
- [Authentication](guide/auth.md): API keys, OAuth flow, token refresh
- [Errors](reference/errors.md): Every error code and what to do about it

## Reference

- [Client API](reference/client.md): All methods with parameters and return types
- [Changelog](changelog.md): Breaking changes by version
```

## Verify
- Rerun `node scripts/llms-txt.mjs https://example.com` and confirm the existing-file check passes with no format warnings.
- Rerun `node scripts/audit.mjs https://example.com --quick` and confirm `geo.llms-txt` is gone.
- Run `curl -sI https://example.com/llms.txt` and confirm status 200 and a text content type.
- Follow the llmstxt.org testing tip: give an agent only the llms.txt URL, ask it three real customer questions, and check it finds the right pages.

## Limits
- Google Search ignores llms.txt, and no major search engine documents using it for ranking or AI answers.
- The script cannot tell which agents fetch the file; only server logs show that, and user agents can be faked.
- Having the file does not get a site cited. It only makes the good pages easier to find for tools that choose to read it.
- The proposal may change. Re-read https://llmstxt.org/ before relying on a format detail.
