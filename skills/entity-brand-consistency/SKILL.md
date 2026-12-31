---
name: entity-brand-consistency
description: Makes the organization or person behind a site unambiguous to search engines and AI systems, with one consistent name, Organization or Person JSON-LD with sameAs links, a real About page, matching site name signals and consistent contact details across the web. Use when someone asks "Google shows the wrong site name", "add Organization schema", "claim my knowledge panel", "brand name inconsistent", "sameAs links", or the audit flags geo.entity or geo.name-consistency.
license: MIT
---

# Entity and brand consistency

Search engines and AI assistants describe a business or person more accurately when every signal names the same entity in the same way. This skill finds the conflicts and fixes them at the source.

In the audit report: `geo.entity`, `geo.name-consistency`.

## When to use
- The audit reports `geo.entity` (no Organization or Person markup, or it lacks name, url, logo or sameAs) or `geo.name-consistency` (title suffix, og:site_name, JSON-LD name and visible brand disagree).
- Google shows an odd site name next to results, or the wrong logo.
- A brand was renamed, merged or moved domain, and old facts still appear online.
- A person (consultant, author, creator) wants their own site recognised as their official home.

## When not to use
- Address, hours, Google Business Profile and local citations: use `local-seo`.
- Product, article or event markup: use `structured-data-by-page-type`.
- Author bylines and expertise signals on articles: use `content-quality-eeat`.
- Social share titles and images: use `open-graph-social-previews`.

## Steps
1. Pick the canonical name. Ask the user for the exact public brand name (spelling, spacing, capitalisation, whether "Ltd" or "Inc" is part of it) and the legal name if different. Write both down; every later step uses them.
2. Inventory the signals on the home page and two inner pages: `<title>` brand suffix, `og:site_name`, visible logo alt text, footer name, JSON-LD `name` in every block, and the WebSite `name`. Run `node scripts/schema.mjs https://example.com` to list the JSON-LD blocks and missing fields.
3. Set the site name. Google generates site names automatically from the home page and prefers `WebSite` structured data on the home page with `name`, `url` and optional `alternateName` (https://developers.google.com/search/docs/appearance/site-names). Make the WebSite `name`, `og:site_name` and the title suffix the same string.
4. Add or fix the entity markup. Google's Organization guide (https://developers.google.com/search/docs/appearance/structured-data/organization) says there are no required properties and recommends placing it on the home page or a single page that describes the organization, such as About. Include `name`, `url`, `logo` (at least 112x112px, crawlable), `sameAs`, and where they apply `legalName`, `address`, `telephone` with country code, `email`, `foundingDate`. For a person, use `Person` with `name`, `url`, `image`, `jobTitle`, `worksFor` and `sameAs`. Use the most specific type that fits, for example `LocalBusiness` subtypes for local businesses.
5. Build the sameAs list from real profiles only: official social accounts, the Google Business Profile URL if it exists, Crunchbase, a Wikipedia or Wikidata entry if one already exists, app store developer pages, GitHub organisation. Open each one and confirm it is controlled by the entity and uses the same name. Never add a profile you cannot confirm.
6. Give each node a stable `@id` (for example `https://example.com/#organization`) and reference it from WebSite `publisher` and from Article `publisher` so all pages point to one entity.
7. Write or fix the About page: who the entity is, what it does, where it operates, when it started, who runs it, how to contact it. Facts on the page must match the markup. The About page is also the page people and assistants quote.
8. Check consistency off-site. Compare name, address, phone, founding year and description on the main profiles in the sameAs list. Make a short list of mismatches for the user; editing third-party profiles needs their logins, so the user does that part.
9. Knowledge Panel. If Google already shows a panel, the entity can claim it: search for the entity, choose "Claim this knowledge panel", and sign in to one of the official sites or profiles Google lists, such as Search Console, YouTube, X (Twitter) or Facebook (https://support.google.com/knowledgepanel/answer/7534902). Corrections go through Feedback on the panel with links to pages that verify the fact. Nobody can create a panel on request; Google decides when one appears.
10. Show the user the diff for templates and markup, and ask before deploying. Changing a brand name in templates touches every page.

## Where the fix usually lives
| Signal | Typical location |
| --- | --- |
| Title brand suffix | Layout template or SEO plugin title pattern; Next.js `metadata.title.template` in the root layout |
| og:site_name | Layout head, SEO plugin social settings, Next.js `metadata.openGraph.siteName` |
| WebSite and Organization JSON-LD | Home page template, SEO plugin "site represents" setting, or a JSON-LD component in the root layout |
| Logo | Site settings or theme customiser; the markup must point to a stable absolute URL |

## Checklist
- [ ] One canonical brand name agreed with the user and written down.
- [ ] Title suffix, og:site_name, WebSite `name` and Organization `name` use that exact string.
- [ ] WebSite markup is on the home page with `url` set to the canonical home page.
- [ ] Organization or Person markup has name, url, logo or image, and sameAs.
- [ ] Every sameAs URL opens, belongs to the entity and shows the same name.
- [ ] Nodes share one `@id` and are referenced from WebSite and Article `publisher`.
- [ ] About page states the same facts as the markup.
- [ ] Off-site mismatches listed for the user to fix.
- [ ] User approved the deploy.

## Example
Before, three different names on one home page:

```html
<title>Home | ExampleCo Web</title>
<meta property="og:site_name" content="Example Company">
<script type="application/ld+json">{"@context":"https://schema.org","@type":"Organization","name":"EXAMPLE"}</script>
```

After, one name and one connected entity:

```html
<title>Web design for small shops | Example Co</title>
<meta property="og:site_name" content="Example Co">
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "https://example.com/#organization",
      "name": "Example Co",
      "legalName": "Example Co Ltd",
      "url": "https://example.com/",
      "logo": "https://example.com/images/logo-512.png",
      "telephone": "+44-20-7946-0000",
      "sameAs": [
        "https://www.linkedin.com/company/example-co",
        "https://github.com/example-co"
      ]
    },
    {
      "@type": "WebSite",
      "@id": "https://example.com/#website",
      "name": "Example Co",
      "url": "https://example.com/",
      "publisher": { "@id": "https://example.com/#organization" }
    }
  ]
}
</script>
```

## Verify
- Rerun `node scripts/audit.mjs https://example.com` and confirm `geo.entity` and `geo.name-consistency` are gone.
- Run `node scripts/schema.mjs https://example.com` and confirm no parse errors or missing fields for Organization and WebSite.
- Test the home page in the Rich Results Test (https://search.google.com/test/rich-results) and the Schema Markup Validator (https://validator.schema.org/).
- After Google recrawls the home page, check the site name and logo shown in results. This can take weeks.

## Limits
- Google generates site names and knowledge panels automatically and says it cannot manually change an automatically selected site name. Markup improves the odds of the preferred name; it does not force it.
- The script checks only the pages it fetched; it cannot see third-party profiles or what AI assistants say about the entity.
- Fixing conflicting facts on other websites depends on those sites, and old copies can persist in AI answers for a long time.
