---
name: core-web-vitals
description: Explains and fixes Core Web Vitals (LCP, INP and CLS) using the web.dev thresholds, shows where to get real field data from PageSpeed Insights, CrUX and the Search Console report, and maps the audit's perf findings (TTFB, HTML size, compression, render-blocking, page weight, image dimensions) to the metric each one affects. Use when someone asks to improve page speed, fix LCP, INP too high, CLS layout shift, failed Core Web Vitals, or why is my site slow.
license: MIT
---

# Core Web Vitals

Core Web Vitals are three field metrics for loading, responsiveness and visual stability. This skill finds which metric fails for real users, traces it to a cause, and applies the matching fix.

In the audit report: `perf.ttfb`, `perf.html-size`, `perf.compression`, `perf.render-blocking`, `perf.page-weight` and `perf.image-dimensions` point here. They are hints from one lab fetch, not Core Web Vitals.

## When to use
- PageSpeed Insights or Search Console shows Poor or Needs improvement for LCP, INP or CLS.
- The audit flags any `perf.*` finding.
- Users report a slow first view, laggy clicks or content that jumps.
- Before launch, to catch large images, missing dimensions and blocking scripts.

## When not to use
- Images need alt text, modern formats or lazy loading: use `image-seo` for those details, then return here for LCP.
- Content only appears after JavaScript and crawlers miss it: use `javascript-seo`.
- Slow responses caused by redirect hops: fix the chain with `redirects-and-status-codes`.

## Steps
1. Get field data first and judge it against the thresholds table below. Run the URL in PageSpeed Insights (https://pagespeed.web.dev/). Its field section shows real Chrome users over the previous 28 days from the Chrome UX Report (CrUX), and falls back to the whole origin when the page lacks data (https://developers.google.com/speed/docs/insights/v5/about). In Search Console, the Core Web Vitals report groups similar URLs and gives each group the status of its worst metric (https://support.google.com/webmasters/answer/9205520).
2. If there is no field data, say so. New or low-traffic sites often have none. Use lab tools (Lighthouse, Chrome DevTools Performance panel) and treat the results as estimates. Lighthouse cannot measure INP because nothing clicks, so web.dev suggests Total Blocking Time as the lab proxy.
3. Run `node scripts/audit.mjs https://www.example.com --pages 10` and read the `perf.*` hints. Map them to metrics:

| Audit finding | Mostly affects | Why |
| --- | --- | --- |
| `perf.ttfb` | LCP | TTFB is the first part of LCP |
| `perf.html-size` | LCP, INP | Large HTML takes longer to download and parse, and a large DOM slows rendering |
| `perf.compression` | LCP | Uncompressed text transfers more bytes |
| `perf.render-blocking` | LCP | Blocking CSS and sync scripts delay the first render |
| `perf.page-weight` | LCP, INP | Heavy images and scripts compete for bandwidth and the main thread |
| `perf.image-dimensions` | CLS | Images without width and height move content when they load |

4. Fix LCP using web.dev's four parts (https://web.dev/articles/optimize-lcp):
   - Server time: cache HTML at a CDN, cut redirects, speed up the backend.
   - Discovery: put the LCP image in the HTML as `<img src>` or `srcset`, not only in CSS or JavaScript, and set `fetchpriority="high"` on it. Never lazy-load the LCP image.
   - Download: serve the right size, use AVIF or WebP, compress, serve from the same origin or a CDN.
   - Render: inline or shrink critical CSS, `defer` scripts, render on the server instead of waiting for client JavaScript.
5. Fix INP (https://web.dev/articles/optimize-inp): find the slow interaction with real user monitoring or by reproducing it in DevTools, break long tasks into smaller ones and yield to the main thread, do less work in event handlers, avoid reading layout right after writing styles, keep the DOM small, and load third-party scripts later.
6. Fix CLS (https://web.dev/articles/optimize-cls): add `width` and `height` (or CSS `aspect-ratio`) to images, video and iframes, reserve space for ads, embeds and banners, use `font-display: optional` or matched fallback font metrics, animate `transform` instead of `top` or `left`, and keep pages eligible for the back/forward cache.
7. Find where each fix lives: image components and templates, the framework's image and font helpers, build config for code splitting, CDN cache rules, server compression settings (gzip or Brotli), and tag manager rules for third-party scripts.
8. Ask the user before changing server, CDN or caching config on the live site, and before removing any third-party script, since marketing or analytics may depend on it.
9. Deploy, then wait for field data to catch up; CrUX covers 28 days.

## Thresholds
Source: https://web.dev/articles/vitals and the metric pages linked from it. Each metric is judged at the 75th percentile of page loads, separately for mobile and desktop.

| Metric | Measures | Good | Needs improvement | Poor |
| --- | --- | --- | --- | --- |
| LCP, Largest Contentful Paint | Loading of the largest image or text block | 2.5 s or less | over 2.5 s up to 4.0 s | over 4.0 s |
| INP, Interaction to Next Paint | Delay from click, tap or key press to the next frame | 200 ms or less | over 200 ms up to 500 ms | over 500 ms |
| CLS, Cumulative Layout Shift | Unexpected movement of visible content | 0.1 or less | over 0.1 up to 0.25 | over 0.25 |

INP replaced First Input Delay as a Core Web Vital on 12 March 2024 (https://web.dev/blog/inp-cwv-march-12). Google recommends good Core Web Vitals for success in Search (https://developers.google.com/search/docs/appearance/core-web-vitals), but good scores do not promise a ranking.

## Checklist
- [ ] Field data checked for mobile and desktop, or its absence noted
- [ ] Failing metric identified at the 75th percentile
- [ ] LCP element found and not lazy-loaded, with `fetchpriority="high"`
- [ ] HTML and text assets compressed
- [ ] Render-blocking CSS and scripts reduced or deferred
- [ ] Long tasks around key interactions broken up
- [ ] Every image, video and iframe has reserved space
- [ ] Owner approved server, CDN and third-party changes

## Example

Before, the hero image is lazy-loaded, has no dimensions and sits behind a blocking script:

```html
<head>
  <script src="/js/app.js"></script>
</head>
<body>
  <img src="/img/hero.jpg" loading="lazy" alt="Team at work">
</body>
```

After, the script is deferred and the hero loads early with reserved space:

```html
<head>
  <script src="/js/app.js" defer></script>
</head>
<body>
  <img src="/img/hero-1200.avif" width="1200" height="600"
       fetchpriority="high" alt="Team at work">
</body>
```

## Verify
- Rerun `node scripts/audit.mjs https://www.example.com --pages 10` and confirm the `perf.*` hints you fixed are gone. Use `--html FILE` to check a built page before deploy.
- Run Lighthouse or PageSpeed Insights lab tests to confirm the trend.
- Check PageSpeed Insights field data after the 28-day window, and use Validate fix in the Search Console Core Web Vitals report, which tracks for 28 days.

## Limits
- The audit fetches HTML once from one location. It cannot measure LCP, INP or CLS and has no CrUX access.
- Lab and field numbers differ; field data is what Google's report uses.
- Sites with little traffic may never have field data.
- Better vitals improve user experience. They do not promise rankings, traffic or citations.
