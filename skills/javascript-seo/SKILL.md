---
name: javascript-seo
description: Checks whether a JavaScript site shows its content, links and metadata in the raw HTML or only after rendering, compares raw and rendered output, and fixes rendering mode (SSR, SSG, CSR), non-crawlable links, lazy content, hydration problems and soft 404s in single-page apps. Use when someone asks is my React site SEO friendly, Google not seeing content, SPA SEO, client side rendering SEO, AI crawlers cannot read my site, or view source is empty.
license: MIT
---

# JavaScript SEO

Search engines and AI systems can only use what they receive. This skill compares the HTML a server sends with what a browser builds after JavaScript runs, and moves anything important into the first response.

In the audit report: `geo.js-dependence` points here. The audit reads raw HTML only, so this finding means the served HTML looks thin compared with what a browser would show.

## When to use
- The audit flags `geo.js-dependence`, or `content.thin` on a page that looks full in a browser.
- View source shows an empty `<div id="root">` and a script bundle.
- Pages are crawled but indexed without their main text, or not at all.
- Navigation uses buttons or click handlers instead of links.
- A single-page app returns 200 for URLs that should be 404.

## When not to use
- The page is server-rendered and still not indexed: use `technical-crawl-indexing`.
- The issue is speed, not visibility: use `core-web-vitals`.
- Links exist but point at broken targets: use `internal-linking`.
- Structured data is missing or invalid: use `structured-data-by-page-type`.

## Steps
1. Compare raw and rendered output. Raw: `curl -s https://www.example.com/page > raw.html`, then search it for a sentence from the main content, the title, the canonical and the main links. Rendered: open the page in a browser and inspect the DOM, or use URL Inspection in Search Console and view the rendered HTML from a Live test (https://support.google.com/webmasters/answer/9012289). Anything present in rendered and missing in raw depends on JavaScript.
2. Understand how Google handles it. Google crawls, queues pages that return 200 for rendering, renders them with an evergreen Chromium, then indexes the rendered HTML (https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics). Rendering can be delayed, and Google will not render JavaScript from files or pages blocked in robots.txt.
3. Weigh the AI crawler risk carefully. A December 2024 analysis by Vercel reported that none of the major AI crawlers it studied rendered JavaScript, and noted that Google's AI products use Google's own rendering infrastructure (https://vercel.com/blog/the-rise-of-the-ai-crawler). Crawler owners do not all document this, and behaviour can change, so state it as reported, not proven. The safe design is the same either way: put important text in the raw HTML.
4. Choose the rendering mode with the owner. Static generation (SSG) or server rendering (SSR) sends full HTML; client-side rendering (CSR) sends a shell. Google recommends server-side rendering, static rendering or hydration, and calls dynamic rendering (serving bots a different version) a workaround it does not recommend (https://developers.google.com/search/docs/crawling-indexing/javascript/dynamic-rendering). In most frameworks this is a per-route setting: a static or server-rendered page, a server component, or a prerender option in the build config.
5. Make links real. Google can only discover links that are `<a>` elements with an `href`. Replace `<span onclick>` and `<button>` navigation with `<a href="/pricing">`. Router link components usually render a real anchor; check the output.
6. Use the History API for routes, not `#/` fragments. Google says not to load different content on fragment URLs.
7. Put metadata in the server HTML: title, meta description, canonical, robots meta, hreflang, Open Graph and JSON-LD. Google warns that if the original HTML has noindex it may skip rendering, so JavaScript cannot remove it. Do not let JavaScript change the canonical to a different URL.
8. Fix lazy content. Google says content should load when it enters the viewport without needing a scroll or click, because Google Search does not interact with pages (https://developers.google.com/search/docs/crawling-indexing/javascript/lazy-loading). Use native `loading="lazy"` for below-the-fold images or IntersectionObserver, never lazy-load what is visible on first view, and give infinite scroll paginated URLs such as `?page=2` linked in sequence.
9. Fix content behind tabs and accordions by rendering it in the HTML and hiding it with CSS, instead of fetching it on click.
10. Fix soft 404s in SPAs. Return a real 404 status from the server for unknown routes. If the app routes on the client, Google suggests either a JavaScript redirect to a URL that returns 404, or adding `<meta name="robots" content="noindex">` on the error view.
11. Watch hydration. If server HTML and client output differ, frameworks may discard the server markup or show a flash of different content. Fix the mismatch (dates, random values, browser-only APIs during render) so the server HTML stays the real content.
12. Ask the user before switching a route's rendering mode or deploying routing changes, since it changes hosting cost, caching and build output.

## Checklist
- [ ] Main text, title, canonical and robots meta present in raw HTML
- [ ] Important pages rendered with SSR or SSG, or prerendered
- [ ] Every navigation link is an `<a href>`
- [ ] Routes use real paths, not `#` fragments
- [ ] No noindex in raw HTML that JavaScript is meant to remove
- [ ] Lazy content loads on viewport entry, infinite scroll has paged URLs
- [ ] Unknown routes return 404 or carry noindex
- [ ] No hydration mismatch replacing server content
- [ ] JS and CSS files needed for rendering are not blocked in robots.txt

## Example

Before, a client-rendered page sends only a shell:

```html
<!doctype html>
<html>
<head><title>App</title></head>
<body>
  <div id="root"></div>
  <script src="/bundle.js"></script>
  <!-- links rendered later as <span onclick="go('/pricing')">Pricing</span> -->
</body>
</html>
```

After, the same route is server-rendered and hydrated:

```html
<!doctype html>
<html lang="en">
<head>
  <title>Pricing plans | Example</title>
  <meta name="description" content="Compare the Starter, Team and Business plans.">
  <link rel="canonical" href="https://www.example.com/pricing">
</head>
<body>
  <div id="root">
    <nav><a href="/">Home</a> <a href="/pricing">Pricing</a></nav>
    <h1>Pricing plans</h1>
    <p>Starter costs 10 USD a month and includes three projects.</p>
  </div>
  <script src="/bundle.js" defer></script>
</body>
</html>
```

## Verify
- Rerun `node scripts/audit.mjs https://www.example.com --pages 20` and confirm `geo.js-dependence` is cleared. Use `--html FILE` on a build output to check before deploy.
- `curl -s URL | grep -c "a sentence from the page"` should return at least 1.
- Run a URL Inspection Live test and compare the rendered HTML and screenshot with the raw HTML.
- Request a missing route and confirm the status: `curl -s -o /dev/null -w "%{http_code}\n" https://www.example.com/no-such-page` should print 404.

## Limits
- The audit does not run JavaScript, so it cannot see rendered content. It can only show what is missing from raw HTML.
- How each AI crawler fetches pages is mostly undocumented and can change. Raw HTML content improves the odds of being read; it guarantees nothing.
- Google's rendering queue timing is not public.
