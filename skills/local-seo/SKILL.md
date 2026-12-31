---
name: local-seo
description: Sets up and fixes local search signals for a business that serves customers in a place, covering Google Business Profile rules, consistent name address and phone, LocalBusiness JSON-LD, useful location pages that are not doorway pages, honest review requests, and local links and citations. Use when someone asks "local SEO", "Google Business Profile", "Google Maps ranking", "NAP consistency", "location pages", "service area business", "get more reviews", or "LocalBusiness schema".
license: MIT
---

# Local SEO

Local results depend on the business profile, the website and what other local sites say about the business. This skill makes those three agree and keeps the work inside Google's published rules.

In the audit report: no finding is local-only, but `schema.none`, `schema.fields`, `geo.entity`, `geo.name-consistency` and `content.thin` on location pages often lead here.

## When to use
- A business with a shop, office or service area wants to appear in map and local results.
- Name, address or phone differ between the site, the profile and directories.
- The site needs LocalBusiness markup or location pages.
- A user asks how to get more reviews, or whether a review tactic is allowed.

## When not to use
- Brand name and Organization markup for a non-local business: use `entity-brand-consistency`.
- Multi-country or multi-language sites: use `hreflang-international`.
- Product, event or article markup: use `structured-data-by-page-type`.

## Google Business Profile rules (from Google's guidelines)
Source: https://support.google.com/business/answer/3038177
- **Name:** use the real-world business name. Taglines, store codes, trademark signs, all-caps words, hours, phone numbers, URLs and location details are not allowed in the name, and can lead to suspension.
- **Address:** a real, precise location. P.O. boxes and remote mailboxes are not acceptable, and a rented mailing address where the business does not operate is not eligible. One profile per location.
- **Service-area businesses:** businesses that serve customers at their location without a storefront should hide the address and set a service area. Google says the area should not extend farther than about 2 hours of driving time from where the business is based.
- **Categories:** use as few as possible, with the most specific primary category for the core business. A category should complete "This business IS a", not "HAS a".
- **Phone and website:** a number under the business's direct control, local where possible, no premium-rate numbers, no links that redirect elsewhere.
- **Ranking:** Google says local results are mainly based on relevance, distance and prominence, and that there is no way to pay for a better local ranking (https://support.google.com/business/answer/7091).

## Steps
1. Collect the facts from the user: exact business name, address or service area, primary phone, hours, primary category, website URL. This is the NAP record every other step copies.
2. Review the Google Business Profile against the rules above. List any violations (keyword-stuffed name, wrong category, visible home address for a service-area business). The user makes the changes in the profile; you cannot and should not log in for them.
3. Match the website to the record. Put the name, address (unless service-area only) and phone as plain text in the footer or contact page, the same characters as the profile. Use a `tel:` link with the international format.
4. Add LocalBusiness JSON-LD on the home page or contact page, or on each location page for multiple locations. Google requires `name` and `address`, and recommends `telephone` with country code, `url`, `geo` with at least 5 decimal places, `openingHoursSpecification` and `priceRange` (https://developers.google.com/search/docs/appearance/structured-data/local-business). Use the most specific subtype, such as `Plumber` or `Dentist`. For a service-area business that hides its address in the profile, ask the user whether the street address may be public; if not, give only locality, region, postal code and country, plus `areaServed`. Do not mark up reviews of your own business: Google says pages where the entity controls reviews about itself are ineligible for star review features (https://developers.google.com/search/docs/appearance/structured-data/review-snippet).
5. Build location pages only where the business really operates. Google's spam policies list "multiple domain names or pages targeted at specific regions or cities that funnel users to one page" as doorway abuse (https://developers.google.com/search/docs/essentials/spam-policies). A location page should carry facts unique to that place: address and hours for that branch, staff there, photos, directions, parking, local services, local reviews. If the only difference between pages is the town name, merge them into one service-area page.
6. Ask for reviews the honest way. Send every customer the same request with the profile's review link. Google's contribution policy bans paid or incentivised reviews and bans discouraging negative reviews or selectively soliciting positive ones, which is review gating (https://support.google.com/contributionpolicy/answer/7400114). Reply to reviews, good and bad, in a calm factual tone.
7. Fix citations. Check the major local directories, maps apps and industry sites the business is listed on (Bing Places, Apple Business Connect, trade associations, chambers of commerce). List mismatches for the user to correct, oldest and most visible first.
8. Earn local links from real relationships: suppliers, local news, sponsorships, events, partner businesses. Never buy links.
9. Show the user the site diff and ask before deploying, and before any change to the live profile.

## Checklist
- [ ] One NAP record agreed with the user.
- [ ] Business Profile name, address, categories and phone follow Google's rules.
- [ ] Service-area business hides its address and keeps a realistic area.
- [ ] Site footer or contact page shows the same NAP as plain text.
- [ ] LocalBusiness JSON-LD with name, address, telephone, url, geo, hours; no self-serving review markup.
- [ ] Each location page has unique, useful facts for that location.
- [ ] Review requests go to every customer, with no incentives and no filtering.
- [ ] Citation mismatches listed for the user.

## Example
Before, near-identical town pages, no markup, and a profile name with keywords:

```text
/plumber-springfield   "Best plumber in Springfield! Call now."
/plumber-shelbyville   "Best plumber in Shelbyville! Call now."
Profile name: "Example Plumbing Co - 24/7 Emergency Plumber Springfield"
```

After, one real profile name, one service-area page that lists the towns, and markup:

```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "Plumber",
  "@id": "https://example.com/#business",
  "name": "Example Plumbing Co",
  "url": "https://example.com/",
  "telephone": "+1-555-010-0199",
  "address": {
    "@type": "PostalAddress",
    "streetAddress": "12 Example Street",
    "addressLocality": "Springfield",
    "addressRegion": "IL",
    "postalCode": "62701",
    "addressCountry": "US"
  },
  "geo": { "@type": "GeoCoordinates", "latitude": 39.78172, "longitude": -89.65014 },
  "areaServed": ["Springfield", "Shelbyville", "Capital City"],
  "openingHoursSpecification": [{
    "@type": "OpeningHoursSpecification",
    "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
    "opens": "08:00",
    "closes": "18:00"
  }],
  "priceRange": "$$"
}
</script>
```

## Verify
- Rerun `node scripts/schema.mjs https://example.com/contact` and confirm no missing required fields.
- Rerun `node scripts/audit.mjs https://example.com --pages 20` and check `content.thin` and `geo.name-consistency` on location pages.
- Test the page in the Rich Results Test (https://search.google.com/test/rich-results).
- Recheck the profile after edits; Google may review changes before they show.

## Limits
- The audit script cannot see Google Business Profile data, map rankings, reviews or directory listings.
- Local rankings depend on distance from the searcher, which the business cannot change. No change here guarantees a map pack position.
- Profile suspensions and reinstatements are decided by Google; follow its process and avoid workarounds.
