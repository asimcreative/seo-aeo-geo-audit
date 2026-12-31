---
name: content-quality-eeat
description: Reviews page content against Google's helpful, reliable, people-first guidance and the E-E-A-T idea from its rater guidelines, then improves it with real authorship, honest dates, cited sources and added substance instead of padding, and flags thin, duplicate or mass-produced pages. Use when someone says "improve content quality", "E-E-A-T", "thin content", "add author bio", "helpful content update", "my AI articles dropped" or "is my content good enough to rank".
license: MIT
---

# Content quality and E-E-A-T

Search engines and AI answer tools both try to surface pages that are accurate and worth reading. This skill checks a page the way Google asks site owners to check themselves, and improves it by adding what readers need, not by adding words.

In the audit report: `content.thin`, `content.author`, `content.dates`.

## When to use
- The audit flags a page as thin, with no visible author, or with no publish or update date.
- Traffic fell after a core update and the owner wants an honest content review.
- A site publishes many similar pages (city pages, product variants, AI drafts) and needs a check against spam policies.
- A health, money, legal or safety page needs stronger evidence of who wrote it and why it can be trusted.

## When not to use
- Restructuring a page so a direct answer sits under a question heading: use `answer-ready-blocks`.
- Writing FAQ or step-by-step sections: use `faq-and-howto`.
- Author markup and Article JSON-LD details: use `structured-data-by-page-type`.
- Duplicate content caused by duplicate URLs: use `canonical-tags`.
- Making the brand and author names consistent across the web: use `entity-brand-consistency`.

## Steps
1. Run `node scripts/audit.mjs https://example.com --pages 25` and list the `content.*` findings by URL.
2. For each flagged page, write down in one sentence who the page is for and what question or task it serves. If you cannot, the page may need merging or removing rather than editing.
3. Score the page against Google's self-assessment questions. Note what is missing: original data, first-hand experience, photos, steps tested, a comparison, a clear answer, a source for each claim.
4. Add a visible byline linked to an author page. The author page should say who the person is, what they have done that is relevant, and how to contact or verify them. Never invent an author or credentials. For company-written pages, name the team and an accountable editor.
5. Add or correct dates. Show "Published" and, if the content changed in substance, "Updated" with what changed. Do not bump dates for cosmetic edits.
6. Cite sources for facts, figures and claims, with links to the primary source. For YMYL topics, say who reviewed the page and when.
7. Improve thin pages by adding substance a reader would miss: worked examples, original photos or screenshots, specific numbers from your own records, limits and trade-offs, a decision table. Remove filler intros, repeated keywords and generic advice that every competing page already has.
8. For near-duplicate pages (the same text with a city or product name swapped), either make each one genuinely different with local or product specific facts, or merge them into one page and redirect the rest. Ask the user before deleting or redirecting live pages.
9. For pages produced at scale, including AI drafts, check each against the scaled content abuse definition. Keep only pages a person has checked, corrected and enriched; noindex or remove the rest after the user agrees.
10. Test the edited HTML with `node scripts/audit.mjs --html page.html` before publishing.

## What the sources say
- Google's people-first content guide (https://developers.google.com/search/docs/fundamentals/creating-helpful-content) gives self-assessment questions: does the content offer original information, research or analysis; is it written or reviewed by an expert or enthusiast who knows the topic well; would you bookmark or recommend it; would it satisfy someone who arrived directly.
- The same page explains E-E-A-T: experience, expertise, authoritativeness and trustworthiness, with trust the most important. It says raters use it to evaluate results, that their ratings do not directly affect rankings, and that Google gives more weight to it for "Your Money or Your Life" (YMYL) topics that affect health, finances, safety or society. It links the Search Quality Rater Guidelines (https://services.google.com/fh/files/misc/hsw-sqrg.pdf) for self-assessment.
- It asks site owners to think about Who (clear bylines where readers expect them, no invented authors), How (explain how the content was made, including automation where readers would want to know) and Why (made mainly to help people, not mainly to attract search visits).
- It says Google has no preferred word count, and warns against changing dates to look fresh when the content has not substantially changed.
- Google's spam policies (https://developers.google.com/search/docs/essentials/spam-policies) define scaled content abuse as generating many pages mainly to manipulate rankings rather than help users, whether by generative AI, scraping, synonym swapping, translation or stitching content together. The same page covers doorway pages and thin affiliate pages.
- Google's date guide (https://developers.google.com/search/docs/appearance/publication-dates) asks for a visible, labelled date ("Published", "Updated") that matches `datePublished` and `dateModified` in structured data.

## Checklist
- [ ] The page has a clear purpose and audience.
- [ ] A real, named author or accountable team is shown, linked to an author or about page.
- [ ] Published and updated dates are visible, labelled and match the structured data.
- [ ] Facts and figures link to primary sources.
- [ ] The page includes something original: experience, data, images, tests or analysis.
- [ ] No filler written to reach a word count.
- [ ] No near-duplicate pages that only swap a place or product name.
- [ ] YMYL pages show reviewer and review date.
- [ ] Mass-produced pages were reviewed by a person or removed.

## Example
Before, a thin page in a set of 40 near-identical city pages:

```html
<h1>Best Plumber in Springfield</h1>
<p>Looking for the best plumber in Springfield? Our Springfield plumbers are the best plumbers in Springfield. Call now!</p>
```

After, one page with real local substance, written and signed by a person:

```html
<h1>Plumbing repairs in Springfield</h1>
<p class="byline">By <a href="/team/dana-lee">Dana Lee</a>, licensed master plumber. Published 3 March 2026, updated 12 November 2026 (added winter pipe advice).</p>
<p>We cover Springfield and the three towns around it from our depot on Main Street. Same-day visits are available for leaks and blocked drains booked before noon.</p>
<h2>Common problems we see in Springfield homes</h2>
<p>Many houses built before 1960 here still have galvanised supply pipes. Signs they need replacing are brown water after the tap has been off and low pressure upstairs...</p>
<h2>Prices</h2>
<table>
  <tr><th>Job</th><th>Typical price</th></tr>
  <tr><td>Call-out and first hour</td><td>$95</td></tr>
  <tr><td>Replace kitchen tap</td><td>$140 plus parts</td></tr>
</table>
<p>Water hardness figures are from the <a href="https://water.example.gov/springfield-report">city water quality report</a>.</p>
```

The other 39 city pages are either rewritten the same way with each town's own facts, or merged into one service area page.

## Verify
- Rerun `node scripts/audit.mjs https://example.com --pages 25` and confirm `content.thin`, `content.author` and `content.dates` are cleared or explained.
- Reread the page with Google's self-assessment questions and confirm each "no" now has a fix.
- Check that the visible dates and the `datePublished` and `dateModified` values match with `node scripts/schema.mjs https://example.com/page`.
- Over the following weeks, compare clicks and impressions for the edited pages in Search Console, keeping in mind that many other factors move them.

## Limits
- The script can count words, find bylines and read dates; it cannot judge accuracy, originality or expertise. That needs a person who knows the subject.
- E-E-A-T is a framework raters use, not a score the script or anyone outside Google can measure.
- Better content improves the odds of ranking and of being cited by AI answers. It does not guarantee either, and recovery after an update can take a long time.
