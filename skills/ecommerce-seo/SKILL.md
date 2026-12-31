---
name: ecommerce-seo
description: Audits and fixes online shop pages for search, covering product and category pages, faceted navigation and URL parameters, out-of-stock and discontinued products, Product and Offer markup with Google's merchant listing fields, real reviews only, duplicate manufacturer descriptions, variants and pagination. Use when someone says "ecommerce SEO", "product schema errors", "merchant listing missing field", "filter URLs indexed", "out of stock products SEO", "category page SEO" or "Shopify or WooCommerce SEO".
license: MIT
---

# Ecommerce SEO

Shops have problems other sites rarely have: thousands of near-identical products, filters that create endless URLs, stock that comes and goes, and product data that must match across the page, the markup and the shopping feed. This skill works through them using Google's ecommerce and merchant listing docs.

In the audit report: this skill covers `schema.fields` and `schema.parse-error` on product pages, and `content.thin` on product and category pages. Canonical, sitemap and redirect findings on shop URLs point to `canonical-tags`, `xml-sitemaps` and `redirects-and-status-codes`.

## When to use
- Product pages show merchant listing or product snippet errors, or missing `price`, `priceCurrency`, `image` or `availability`.
- Filtered and sorted category URLs fill the index or the crawl logs.
- The owner asks what to do with sold-out or discontinued products.
- Product descriptions are copied from the manufacturer across many pages.
- Category pages are thin, paginated badly, or rely on "load more" with no links.

## When not to use
- Markup for non-product page types: use `structured-data-by-page-type`.
- Product images (alt, formats, sizes): use `image-seo`.
- Choosing a canonical in general: use `canonical-tags`.
- Blocking URL patterns in robots.txt in general: use `robots-txt-ai-crawlers`.

## Steps
1. Run `node scripts/audit.mjs https://example.com --pages 50` and `node scripts/schema.mjs` on one product, one category and one filtered URL. List missing fields and duplicate content findings.
2. Fix product markup at the template. Output `Product` with `name`, `image`, `description`, `sku`, `brand`, `gtin` where known, and an `Offer` with `price`, `priceCurrency`, `availability`, `itemCondition` and `url`, all filled from the same data that renders the page.
3. Add shipping and return policy once at organization level, or per offer if they differ by product. Ask the user for the real policy values; never guess them.
4. Only mark up reviews collected from real customers about that product and shown on the page. Do not copy ratings from marketplaces or other sites.
5. Write original descriptions for best sellers first: who it is for, sizing, materials, care, what is in the box, and answers to common questions. Keep the manufacturer specs table if useful, but add your own text.
6. Handle stock. Temporarily out of stock: keep the page live with status 200, mark `availability` as `OutOfStock` or `BackOrder`, show a restock date or alternatives, and keep the feed in sync. Permanently discontinued: if a clear successor exists, a redirect to it is reasonable; if the page still helps people (manuals, specs), keep it with `Discontinued`; otherwise return 404 or 410. A blank "not available" page that returns 200 risks being treated as a soft 404. Ask the user before adding redirects or removing pages.
7. Control facets. Decide with the owner which filter combinations deserve their own indexable page (for example "women's waterproof trail shoes"). Give those clean, linked URLs and real content. Block the rest of the filter and sort parameters in robots.txt, or move them to fragments. Ask the user before changing robots.txt on a live site.
8. Fix pagination: `?page=2` style URLs, a self-referencing canonical on each page, `<a href>` links to the next page, and a crawlable fallback for infinite scroll or "load more".
9. Make category pages useful: a short intro that helps choose, clear filters, and links to subcategories and top products. Put extra text where it helps buyers, not a block of keywords at the bottom.
10. Use `ProductGroup` for variants and either one URL per variant or one canonical product URL, consistently.
11. Check templates locally with `node scripts/audit.mjs --html product.html` and `node scripts/schema.mjs product.html`.

## What the sources say
- Merchant listings (https://developers.google.com/search/docs/appearance/structured-data/merchant-listing), for pages where shoppers can buy: `Product` requires `name`, `image` and `offers` (an `Offer`, not `AggregateOffer`). `Offer` requires `price` above zero and `priceCurrency` as an ISO 4217 code (or both inside `priceSpecification`). Recommended include `availability`, `itemCondition`, `priceValidUntil` (a past date can stop the listing showing), `shippingDetails`, `hasMerchantReturnPolicy`, `brand`, `gtin`, `sku`, `mpn`, `aggregateRating` and `review`. Google recommends setting shipping and return policies at organization level instead of per offer.
- Accepted `availability` values include `InStock`, `OutOfStock`, `BackOrder`, `PreOrder`, `PreSale`, `LimitedAvailability`, `InStoreOnly`, `OnlineOnly`, `SoldOut` and `Discontinued`.
- Product snippets (https://developers.google.com/search/docs/appearance/structured-data/product-snippet) are for pages about a product that do not sell it, such as review sites; they need `name` plus one of `review`, `aggregateRating` or `offers`.
- Variants (https://developers.google.com/search/docs/appearance/structured-data/product-variants) use `ProductGroup` with `hasVariant`, `variesBy` and a `productGroupID`. On single-page setups each variant needs a distinct URL, such as `?color=green&size=small`, that shows the matching price, image and availability.
- Review snippet rules (https://developers.google.com/search/docs/appearance/structured-data/review-snippet) require reviews to be visible on the page and forbid aggregating ratings from other sites. Google's spam policies (https://developers.google.com/search/docs/essentials/spam-policies) treat pages that copy merchant descriptions without adding value as thin affiliation.
- Faceted navigation (https://developers.google.com/search/docs/crawling-indexing/crawling-managing-faceted-navigation): if filtered URLs are not needed in search, block them in robots.txt or use URL fragments; canonical and `nofollow` help less. If they are indexable, use `&` separators, keep filter order fixed, and return 404 for empty filter combinations.
- Pagination (https://developers.google.com/search/docs/specialty/ecommerce/pagination-and-incremental-page-loading): give each page its own URL, do not canonicalise page 2 onward to page 1, link pages with `<a href>`, and know that Google no longer uses `rel="next"` and `rel="prev"`. Googlebot does not click "load more".
- Site structure (https://developers.google.com/search/docs/specialty/ecommerce/help-google-understand-your-ecommerce-site-structure): link every product you want indexed from categories; products reachable only through site search may be missed.
- Merchant Center's availability help (https://support.google.com/merchants/answer/6324448) says products shown as out of stock on the page but `in_stock` in the feed are disapproved, and discontinued products should be removed from the feed rather than marked out of stock.

## Checklist
- [ ] Product pages output `Product` with `name`, `image` and an `Offer` with `price` above zero and `priceCurrency`.
- [ ] `availability`, price and currency in markup match the page and the feed.
- [ ] `priceValidUntil` is in the future or omitted.
- [ ] Shipping and return policies are real and marked up once.
- [ ] Reviews are first-party, visible and about that product.
- [ ] Best sellers have original descriptions.
- [ ] Out-of-stock pages stay live; discontinued pages redirect, stay as info, or return 404 or 410.
- [ ] Non-valuable filter and sort URLs are blocked or use fragments; empty filters return 404.
- [ ] Paginated pages have their own URLs, self canonicals and `<a href>` links.
- [ ] Every product is linked from at least one category page.

## Example
```json
{
  "@context": "https://schema.org",
  "@type": "Product",
  "name": "X2 Trail Running Shoe, Men's",
  "image": ["https://example.com/img/x2-side-1600.jpg", "https://example.com/img/x2-sole-1600.jpg"],
  "description": "Waterproof trail shoe with a 6 mm drop and 5 mm lugs.",
  "sku": "X2-M-GRY",
  "gtin13": "0123456789012",
  "brand": { "@type": "Brand", "name": "Example Outdoors" },
  "offers": {
    "@type": "Offer",
    "url": "https://example.com/products/x2-trail-shoe-mens",
    "price": "129.00",
    "priceCurrency": "USD",
    "availability": "https://schema.org/OutOfStock",
    "itemCondition": "https://schema.org/NewCondition"
  }
}
```

robots.txt lines for sort and session parameters on a shop that keeps only chosen filter pages indexable:

```
User-agent: *
Disallow: /*?*sort=
Disallow: /*?*sessionid=
Disallow: /search
```

## Verify
- Rerun `node scripts/audit.mjs https://example.com --pages 50` and `node scripts/schema.mjs https://example.com/products/x2-trail-shoe-mens`; product field findings should clear.
- Test a product URL in Google's Rich Results Test (https://search.google.com/test/rich-results) and check the Merchant listings and Product snippets reports in Search Console.
- Fetch an empty filter combination and confirm it returns 404.
- Fetch page 2 of a category and confirm its canonical points to itself.

## Limits
- The script checks a sample of pages and basic fields; it cannot see the Merchant Center feed, Search Console reports or crawl logs.
- Google decides whether to show merchant listings, prices or stars; valid markup only makes a page eligible.
- Better product content improves the odds of ranking and being recommended by shopping and AI tools; it guarantees neither.
