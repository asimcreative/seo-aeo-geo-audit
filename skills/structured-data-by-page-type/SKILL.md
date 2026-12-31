---
name: structured-data-by-page-type
description: Chooses, writes and checks schema.org JSON-LD for each kind of page (home, article, product, local business, software app, event, recipe, profile page, breadcrumbs) using the required and recommended properties in Google's current docs, and removes markup for retired features. Use when someone says "add schema", "fix structured data errors", "JSON-LD for my homepage", "rich results not showing", "Organization schema", "product schema" or "breadcrumb schema".
license: MIT
---

# Structured data by page type

Structured data is a machine-readable description of what a page is about. This skill picks the right schema.org type for each page, fills the properties Google documents for it, keeps it in line with the visible content, and tests it.

In the audit report: `schema.none`, `schema.parse-error`, `schema.context`, `schema.fields`, `schema.breadcrumb`.

## When to use
- The audit reports no JSON-LD, a JSON parse error, a wrong `@context`, or missing fields for a type.
- A site wants eligibility for Google rich results such as product, recipe, event or breadcrumb.
- Markup exists for a feature Google has retired and should be reviewed.

## When not to use
- FAQ sections, FAQPage, HowTo or QAPage questions: use `faq-and-howto`.
- Detailed product, offer, shipping and return markup for a shop: use `ecommerce-seo`.
- Making the brand name, logo and profiles consistent everywhere: use `entity-brand-consistency`.
- Social preview tags: use `open-graph-social-previews`.

## Steps
1. Run `node scripts/schema.mjs https://example.com` for each page type and note every block, parse error and missing field.
2. Classify each URL by what the page really is. Use one main type per page; add `BreadcrumbList`, and on the home page `WebSite` plus `Organization` or `Person`.
3. Write JSON-LD in a `<script type="application/ld+json">` block, with `"@context": "https://schema.org"`. Use `@graph` to hold several nodes and `@id` URLs to connect them (for example the article `publisher` pointing to the Organization `@id`).
4. Fill every required property, then the recommended ones you can support with visible content. Leave a property out rather than invent a value.
5. Check that names, prices, ratings, dates and addresses in the markup match what the page shows.
6. Generate the markup from the same data that renders the page (CMS fields, product database), not by hand, so it cannot drift.
7. Remove broken, duplicate or contradictory blocks, such as a plugin and a theme each outputting a different Organization.
8. Test locally with `node scripts/schema.mjs page.html` and `node scripts/audit.mjs --html page.html`.
9. Ask the user before deploying template changes that affect many pages.

## Rules from Google
Google's general guidelines (https://developers.google.com/search/docs/appearance/structured-data/sd-policies) recommend JSON-LD, require markup to be a true representation of the page, forbid marking up content that is not visible to readers, and say items missing required properties are not eligible for rich results. Markup that breaks the guidelines can lead to a manual action that removes rich result eligibility. Valid markup never guarantees a rich result.

Google's page on AI features (https://developers.google.com/search/docs/appearance/ai-features) says structured data is not required for its generative AI search features and there is no special markup for them. Use structured data for rich result eligibility and clear entity facts, not as an AI ranking switch.

## Types by page
Property lists below were checked against each Google doc on 2026-12-31. "Req" is required for Google rich result eligibility; "Rec" is recommended.

| Page | Type | Req | Main Rec | Source |
| --- | --- | --- | --- | --- |
| Home page | `WebSite` | `name`, `url` (must be on the home page) | `alternateName` | https://developers.google.com/search/docs/appearance/site-names |
| Home or About (company) | `Organization` | none | `name`, `url`, `logo`, `sameAs`, `address`, `telephone`, `email`, `legalName`, `description` | https://developers.google.com/search/docs/appearance/structured-data/organization |
| Home (person's own site) | `Person` inside `ProfilePage` | `mainEntity`, its `name` | `sameAs`, `image`, `description`, `dateModified` | https://developers.google.com/search/docs/appearance/structured-data/profile-page |
| Blog post, news | `Article`, `BlogPosting`, `NewsArticle` | none | `headline`, `image`, `datePublished`, `dateModified`, `author` with `name` and `url` | https://developers.google.com/search/docs/appearance/structured-data/article |
| Product review or info page | `Product` | `name` plus one of `review`, `aggregateRating`, `offers` | `offers.price`, `priceCurrency`, `availability` | https://developers.google.com/search/docs/appearance/structured-data/product-snippet |
| Local business | `LocalBusiness` or a subtype | `name`, `address` | `telephone`, `url`, `geo`, `openingHoursSpecification`, `priceRange` | https://developers.google.com/search/docs/appearance/structured-data/local-business |
| App page | `SoftwareApplication` | `name`, `offers.price` (0 if free), and `aggregateRating` or `review` | `applicationCategory`, `operatingSystem` | https://developers.google.com/search/docs/appearance/structured-data/software-app |
| Event page | `Event` | `name`, `startDate`, `location`, `location.address` | `endDate`, `eventStatus`, `image`, `offers`, `organizer`, `performer` | https://developers.google.com/search/docs/appearance/structured-data/event |
| Recipe | `Recipe` | `name`, `image` | `recipeIngredient`, `recipeInstructions`, `totalTime`, `author`, `datePublished` | https://developers.google.com/search/docs/appearance/structured-data/recipe |
| Author or team page | `ProfilePage` | `mainEntity`, its `name` | `sameAs`, `image`, `description` | profile page doc above |
| Any page in a hierarchy | `BreadcrumbList` | `itemListElement` with at least two `ListItem`, each with `position`, `name`, `item` (`item` optional on the last) | none | https://developers.google.com/search/docs/appearance/structured-data/breadcrumb |

Notes: LocalBusiness and Organization star ratings are not eligible when the business controls its own reviews (https://developers.google.com/search/docs/appearance/structured-data/review-snippet). Breadcrumb rich results now show on desktop only. ProfilePage is not for a store home page.

## Retired or limited features
From Google's updates log (https://developers.google.com/search/updates): HowTo rich results were removed in September 2023. FAQ rich results stopped appearing on 2026-05-07 and the docs were removed on 2026-06-15. Course info, Estimated salary, Learning video, Special announcement, Vehicle listing and ClaimReview were phased out in 2025. Practice problem was removed in January 2026, and Dataset is being phased out. Markup for these does no harm if it is accurate, but it earns no Google rich result, so do not add it for that reason and do not report missing fields for it as errors.

## Checklist
- [ ] Every block parses as JSON and uses `https://schema.org` as the context.
- [ ] The home page has `WebSite` with `name` and `url`, plus `Organization` or `Person`.
- [ ] Each page type uses the type that matches its main content.
- [ ] All Google required properties for that type are present.
- [ ] Every marked-up value is visible on the page and accurate.
- [ ] No self-serving review stars on LocalBusiness or Organization markup.
- [ ] Breadcrumb trails have at least two items with correct positions.
- [ ] No markup exists only to chase a retired rich result.

## Example
Home page for a small company:

```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": "https://example.com/#website",
      "name": "Example Studio",
      "alternateName": "Example",
      "url": "https://example.com/",
      "publisher": { "@id": "https://example.com/#org" }
    },
    {
      "@type": "Organization",
      "@id": "https://example.com/#org",
      "name": "Example Studio",
      "url": "https://example.com/",
      "logo": "https://example.com/logo-512.png",
      "sameAs": ["https://www.linkedin.com/company/example-studio", "https://github.com/example-studio"]
    }
  ]
}
</script>
```

Breadcrumb on a guide page:

```json
{
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  "itemListElement": [
    { "@type": "ListItem", "position": 1, "name": "Guides", "item": "https://example.com/guides/" },
    { "@type": "ListItem", "position": 2, "name": "Boot care", "item": "https://example.com/guides/boot-care/" },
    { "@type": "ListItem", "position": 3, "name": "Waterproof leather boots" }
  ]
}
```

## Verify
- Rerun `node scripts/schema.mjs https://example.com/page` and `node scripts/audit.mjs https://example.com --pages 25`; the `schema.*` findings should clear.
- Paste the URL into Google's Rich Results Test (https://search.google.com/test/rich-results) to see which Google features the page is eligible for.
- Paste it into the Schema Markup Validator (https://validator.schema.org/) to check general schema.org validity, including types Google does not use.
- After recrawling, watch the rich result reports in Search Console.

## Limits
- Eligibility is not display. Google decides per query whether to show any rich result.
- The script checks parsing and a basic set of fields; it does not know every Google rule or policy.
- Markup added only by client-side JavaScript may not be seen by every consumer.
- Nobody outside the engines knows how much AI systems use structured data. Accurate markup may help machines read facts correctly; it does not guarantee citations or rankings.
