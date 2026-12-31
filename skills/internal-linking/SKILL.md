---
name: internal-linking
description: Audits and fixes how a site's pages link to each other, covering crawlable link markup, descriptive anchor text, orphan pages, hub pages, click depth, broken and insecure internal links, internal nofollow and navigation and footer links. Use when someone says "fix broken links", "internal linking strategy", "orphan pages", "click here links", "pages Google can't find", "site structure" or "add related links".
license: MIT
---

# Internal linking

Links are how crawlers find pages and how readers and search engines understand which pages matter and how they relate. This skill finds links that cannot be crawled, links that go nowhere, pages nothing links to, and anchor text that says nothing, and then fixes them.

In the audit report: `links.broken`, `links.empty-anchor`, `links.generic-anchor`, `links.internal-count`, `links.insecure`.

## When to use
- The audit reports broken internal links, empty anchors, "click here" style anchors, few internal links on a page, or `http://` links on an HTTPS site.
- Important pages are not indexed and may be hard to reach.
- A site has grown without structure and needs hubs or related links.
- Navigation is built with buttons or JavaScript click handlers instead of links.

## When not to use
- The linked URL redirects in chains or returns the wrong status: use `redirects-and-status-codes`.
- Links appear only after JavaScript runs and the question is rendering: use `javascript-seo`.
- Filter and sort links on a shop create endless URLs: use `ecommerce-seo`.
- Pages are reachable but blocked from indexing: use `technical-crawl-indexing`.

## Steps
1. Run `node scripts/audit.mjs https://example.com --pages 50` and collect all `links.*` findings. The script checks a sample of internal links, so treat its broken list as a starting point.
2. Get the full list of URLs that should be indexed, from the XML sitemap or the CMS. Compare it with the URLs found by following links. Sitemap URLs that no crawled page links to are orphan candidates.
3. Fix broken internal links at the source: change the `href` to the live URL. Add a redirect from the old URL only when outside sites or bookmarks still use it. Ask the user before adding redirects on a live server.
4. Replace non-crawlable navigation (`<div onclick>`, `<button>` that changes location, `javascript:` URLs) with `<a href="/real/path">`. Keep the JavaScript behaviour if needed, but the `href` must exist.
5. Rewrite empty and generic anchors. Name the destination: "compare our hosting plans" instead of "click here". For icon links, add visible text or an `aria-label`, and for image links give the image a descriptive `alt`.
6. Change `http://` internal links on an HTTPS site to `https://` or to root-relative paths (`/pricing`), which also avoids a redirect hop.
7. Remove `rel="nofollow"` from ordinary internal links. If it was added to save "crawl budget" on filter links, handle those with `ecommerce-seo` instead.
8. Link orphans and deep pages from relevant places: a hub or category page, related articles, and in-text links where the topic comes up. Do not dump them all into the footer.
9. Build hub pages for major topics: one page that introduces the topic and links to every detailed page on it, with each detailed page linking back to the hub and to close siblings.
10. Keep main navigation and the footer to the sections people use most. Site-wide links are fine, but contextual links inside content say more about how pages relate.
11. Test changed templates with `node scripts/audit.mjs --html page.html` before deploying.

## What the sources say
- Google's link guide (https://developers.google.com/search/docs/crawling-indexing/links-crawlable) says Google can generally only crawl a link if it is an `<a>` element with an `href` that resolves to a real URL. `<span href>`, `<a onclick>` without `href`, and `href="javascript:..."` are not crawlable links. Links inserted by JavaScript are fine if they use the same `<a href>` markup.
- The same guide says anchor text should be descriptive, concise and relevant, and suggests reading the anchor out of context to see if it still makes sense. "Click here" and "Read more" are weak. For an image link, the image `alt` text acts as the anchor text. Empty links are bad.
- It says every page you care about should have a link from at least one other page on the site, and there is no ideal number of links per page.
- It says to use `nofollow` only when you do not trust the source, and `sponsored` or `ugc` for paid or user-added links. Internal links to your own pages should normally not carry `nofollow`.
- Google's ecommerce structure guide (https://developers.google.com/search/docs/specialty/ecommerce/help-google-understand-your-ecommerce-site-structure) says Google infers relative importance from how many internal links a page has, and that it generally does not use URL structure to work out site structure. Links do that job.
- Google publishes no maximum click depth. "Within a few clicks of the home page" is a practical goal, not a rule.

## Checklist
- [ ] No internal link returns 4xx or 5xx.
- [ ] Every navigational link is an `<a>` with a real `href`.
- [ ] No empty anchors; icon and image links have accessible names.
- [ ] Anchor text names the destination and makes sense out of context.
- [ ] No `http://` internal links on an HTTPS site.
- [ ] Internal links do not use `nofollow` without a clear reason.
- [ ] Every sitemap URL is linked from at least one other indexable page.
- [ ] Each main topic has a hub that links to its detail pages and back.
- [ ] Important pages are reachable in a few clicks from the home page.

## Example
Before:

```html
<div class="card" onclick="location.href='/guides/boot-care'">Boot care</div>
<p>We tested twelve waxes. <a href="/blog/wax-test">Click here</a>.</p>
<a href="http://example.com/pricing" rel="nofollow"><svg>...</svg></a>
<a href="/old-returns-page">Returns</a> <!-- returns 404 -->
```

After:

```html
<a class="card" href="/guides/boot-care">Boot care guides</a>
<p>We tested twelve waxes; see the <a href="/blog/wax-test">results of our boot wax test</a>.</p>
<a href="/pricing" aria-label="Pricing"><svg aria-hidden="true">...</svg></a>
<a href="/help/returns">Returns policy</a>
```

A hub section at the end of each boot care article:

```html
<nav aria-label="More boot care guides">
  <h2>More boot care guides</h2>
  <ul>
    <li><a href="/guides/boot-care/">All boot care guides</a></li>
    <li><a href="/guides/clean-suede-boots">How to clean suede boots</a></li>
    <li><a href="/guides/dry-wet-boots">How to dry wet boots without damage</a></li>
  </ul>
</nav>
```

## Verify
- Rerun `node scripts/audit.mjs https://example.com --pages 50` and confirm the `links.*` findings are cleared.
- Re-run the sitemap versus crawled-links comparison; the orphan list should be empty or explained.
- In Search Console, use URL Inspection on a previously orphaned page and check the "Referring page" data after the next crawl.
- Tab through the page with a keyboard to confirm converted links work and have readable names.

## Limits
- The script samples internal links; it is not a full site crawl, so some broken links and orphans may remain.
- It reads served HTML. Links that only appear after JavaScript runs are not checked.
- Click depth and link counts are rough signals. Google does not publish how it weighs internal links, and better linking improves discovery odds, not rankings by a known amount.
