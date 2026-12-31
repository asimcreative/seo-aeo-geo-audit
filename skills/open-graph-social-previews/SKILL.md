---
name: open-graph-social-previews
description: Checks and writes Open Graph and Twitter/X card tags so shared links show the right title, description and image on Facebook, LinkedIn, X, Slack, messaging apps and other tools that build link previews. Use when someone says "my link preview is wrong", "no image when I share", "add og tags", "twitter card not showing", "fix social sharing image" or "Facebook shows the old image".
license: MIT
---

# Open Graph and social previews

When a link is pasted into a social network, chat app or other tool, that tool fetches the page and reads its Open Graph and Twitter/X card tags to build a preview. This skill makes sure those tags exist, point to a real image and describe the page accurately.

In the audit report: `onpage.open-graph`, `onpage.twitter-card`.

## When to use
- The audit reports missing `og:title`, `og:type`, `og:image` or `og:url`, or no `twitter:card`.
- A shared link shows no image, the wrong image, the site logo instead of the article image, or an old title.
- A new site or template is being built and needs default share tags.

## When not to use
- The problem is the title or snippet in Google results: use `titles-meta-and-headings`.
- You need schema.org markup for rich results: use `structured-data-by-page-type`.
- The image itself is slow or heavy on the page: use `image-seo`.

## Steps
1. Run `node scripts/audit.mjs https://example.com --pages 10` and list the `onpage.open-graph` and `onpage.twitter-card` findings.
2. View the raw HTML source for a flagged page and note every existing `og:` and `twitter:` tag. Look for duplicates printed by both a theme and a plugin.
3. Decide the values from the page itself: `og:title` can match the H1 (no brand suffix needed), `og:description` can reuse the meta description, `og:url` must equal the canonical URL, `og:type` is `website` for most pages and `article` for posts.
4. Pick or create the image. Use an absolute `https://` URL that returns 200 without cookies or login and is not blocked by robots.txt. Aim for about 1200 x 630, under the smallest documented file limit (5 MB), with text large enough to read on a phone.
5. Add `og:image:width`, `og:image:height` and `og:image:alt` so the first share renders without the platform having to download and measure the image.
6. Add `twitter:card` (`summary_large_image` for big images, `summary` for a square thumbnail). Add `twitter:site` only if the brand has an X account.
7. Put the tags in the shared layout and feed them per page from the CMS or front matter, with a sensible site-wide default image for pages that have none.
8. Ask the user before deploying template changes to a live site.
9. After deploying, refresh the platform caches with their tools (see Verify). Platforms cache previews, so an old image can persist until rescraped.

## What the sources say
- The Open Graph protocol (https://ogp.me/) lists four required properties: `og:title`, `og:type`, `og:image` and `og:url` (the canonical URL). Optional ones include `og:description`, `og:site_name` and `og:locale`. For images it defines `og:image:width`, `og:image:height`, `og:image:type` and `og:image:alt`, and says `og:image:alt` should be given whenever `og:image` is.
- Meta's image guide (https://developers.facebook.com/docs/sharing/webmasters/images) gives a minimum of 200 x 200 pixels, recommends at least 1200 x 630 for high resolution displays, an aspect ratio as close to 1.91:1 as possible, and a file no larger than 8 MB.
- LinkedIn's help page (https://www.linkedin.com/help/linkedin/answer/a521928) reads `og:title`, `og:image`, `og:description` and `og:url`, and asks for an image of at least 1200 x 627 pixels, a 1.91:1 ratio and at most 5 MB.
- X's cards markup page (https://developer.x.com/cards/markup) sets the card type with `twitter:card`. For `summary_large_image` it documents a 2:1 ratio, a minimum of 300 x 157 and a maximum of 4096 x 4096 pixels, files under 5 MB, and JPG, PNG, WEBP and GIF (first frame only), with SVG not supported. X falls back to Open Graph for title, description and image when its own tags are missing, so `twitter:card` is the one tag you cannot skip.
- Platforms change these numbers. Re-check the pages above before quoting them to a client. A single 1200 x 630 PNG or JPG, with the important content kept away from the edges, works acceptably on all three today.

## Why it matters
Previews decide whether a shared link looks trustworthy and gets clicked. Many chat apps, link unfurlers and some AI tools and agents also read page metadata, including Open Graph tags, when they fetch a URL. None of them documents this as a ranking or citation signal, so treat accurate tags as good hygiene that helps any tool that reads them, not as a lever.

## Where the fix usually lives
| Stack | Where to edit |
| --- | --- |
| Plain HTML | `<head>` of the page or shared header include |
| WordPress | SEO plugin "Social" settings plus per-post social image; remove theme duplicates |
| Next.js App Router | `openGraph` and `twitter` keys in `metadata` or `generateMetadata()`, or an `opengraph-image` file in the route folder |
| Nuxt | `useSeoMeta({ ogTitle, ogImage, twitterCard })` |
| Shopify | theme snippet that outputs social meta tags, fed by product and page images |

## Checklist
- [ ] `og:title`, `og:type`, `og:image` and `og:url` are present on every indexable page.
- [ ] `og:url` matches the canonical URL.
- [ ] `og:image` is an absolute HTTPS URL that returns 200 and is not blocked by robots.txt.
- [ ] The image is roughly 1.91:1, about 1200 x 630, under 5 MB, and not SVG.
- [ ] `og:image:width`, `og:image:height` and `og:image:alt` are set.
- [ ] `twitter:card` is set.
- [ ] Each tag appears once in the HTML source.
- [ ] Values describe the page truthfully (no clickbait image or a title that differs from the page).

## Example
```html
<meta property="og:type" content="article">
<meta property="og:title" content="How to waterproof leather hiking boots">
<meta property="og:description" content="A five step method with household supplies, plus what to avoid on suede.">
<meta property="og:url" content="https://example.com/guides/waterproof-leather-boots">
<meta property="og:site_name" content="Example Outdoors">
<meta property="og:image" content="https://example.com/og/waterproof-leather-boots.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Brown leather boot being coated with wax on a workbench">
<meta name="twitter:card" content="summary_large_image">
```

Next.js App Router:

```ts
export const metadata = {
  openGraph: {
    type: 'article',
    url: 'https://example.com/guides/waterproof-leather-boots',
    title: 'How to waterproof leather hiking boots',
    images: [{ url: 'https://example.com/og/waterproof-leather-boots.jpg', width: 1200, height: 630, alt: 'Brown leather boot being coated with wax' }],
  },
  twitter: { card: 'summary_large_image' },
};
```

## Verify
- Rerun `node scripts/audit.mjs https://example.com --pages 10` and confirm the `onpage.open-graph` and `onpage.twitter-card` findings are cleared.
- Use Meta's Sharing Debugger (https://developers.facebook.com/tools/debug) to see what Facebook reads and to force a rescrape.
- Use LinkedIn's Post Inspector (https://www.linkedin.com/post-inspector/) to refresh LinkedIn's cached preview.
- Open the image URL in a private window to confirm it loads without a login.
- Paste the link into a private chat or draft post to see a real preview.

## Limits
- Each platform decides how to crop, cache and display a preview, and the rules change without notice.
- The audit reads tags in the served HTML. Tags injected only by client-side JavaScript are often missed by link preview crawlers too.
- Good previews can help clicks from shares, but no platform promises extra reach, and no search or AI engine documents Open Graph as a ranking or citation factor.
