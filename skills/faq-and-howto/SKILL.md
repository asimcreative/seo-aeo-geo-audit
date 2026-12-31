---
name: faq-and-howto
description: Writes FAQ sections and step-by-step how-to content that answer questions people really ask, explains that Google retired HowTo rich results in 2023 and FAQ rich results in 2026, decides when FAQPage markup is still reasonable, makes markup match visible text, and limits QAPage to real user Q&A. Use when someone says "add an FAQ", "FAQ schema", "FAQ rich results gone", "HowTo schema", "write a how-to guide", "QAPage markup" or "FAQ not showing in Google".
license: MIT
---

# FAQ and how-to content

FAQ sections and step-by-step guides are some of the most useful content a site can have when they answer real questions. This skill writes them well, cleans up markup left over from rich results Google no longer shows, and keeps any remaining markup honest.

In the audit report: `schema.faq-not-visible`, `aeo.faq`.

## When to use
- The audit finds FAQPage markup whose questions or answers are not visible on the page.
- The audit suggests a page would benefit from an FAQ section, or an existing one is thin.
- A site still adds FAQPage or HowTo markup expecting rich results.
- A forum, community or support site needs QAPage markup.
- A guide needs clear numbered steps.

## When not to use
- Shaping ordinary sections with question headings and short answers: use `answer-ready-blocks`.
- Choosing schema for other page types: use `structured-data-by-page-type`.
- The answers are vague or unsourced: improve them with `content-quality-eeat`.

## Steps
1. Run `node scripts/audit.mjs https://example.com --pages 25` and `node scripts/schema.mjs https://example.com/page` for each page with an FAQ. List `schema.faq-not-visible`, `aeo.faq` and any FAQPage or HowTo blocks.
2. Collect real questions from support tickets, sales calls, reviews, site search and Search Console queries. Ask the user for these sources if you cannot reach them. Do not invent questions.
3. Keep FAQs on the page they belong to. A shipping question belongs on the shipping or product page, not on a generic FAQ copied to every page.
4. Write each answer to stand alone: the direct answer in the first sentence, then conditions and a link to the page with full detail. Keep the answer the same wherever it appears on the site.
5. Make the FAQ visible in the HTML. Accordions are fine if the text is in the served HTML and opened by a click, not fetched later by JavaScript.
6. For how-to content, write a short intro saying what the reader will achieve and what they need, then an `<ol>` of steps, each starting with an action verb, with a time or quantity where it helps, and an image per step only where it adds information.
7. Decide on markup. Keep or add FAQPage only under the conditions in "When FAQPage markup is still reasonable" below. Remove HowTo markup or keep it only if another consumer the owner cares about uses it. Use QAPage only for real user-generated Q&A.
8. If markup stays, generate it from the same data that renders the visible FAQ so the text cannot drift. The `name` of each `Question` and the `text` of each `Answer` must match what readers see.
9. Ask the user before removing markup or FAQ sections from a live site, and explain that removing FAQPage will not lose any Google rich result because none is shown anymore.
10. Check the edited page with `node scripts/audit.mjs --html page.html` and `node scripts/schema.mjs page.html`.

## What changed at Google
- Google's updates log (https://developers.google.com/search/updates) records that on 2023-09-14 the HowTo documentation was removed because the rich result is no longer shown on desktop or mobile, and FAQ rich results were limited to well-known, authoritative government and health sites.
- The same log records a deprecation notice that FAQ rich results no longer appear in Google Search from 2026-05-07, and the FAQ documentation was removed on 2026-06-15.
- So neither FAQPage nor HowTo markup earns a Google rich result today. Google's general structured data guidelines (https://developers.google.com/search/docs/appearance/structured-data/sd-policies) still apply to any markup you keep: it must describe content visible on the page.
- QAPage is still documented (https://developers.google.com/search/docs/appearance/structured-data/qapage). It is for a page focused on one question where users can submit answers, such as a forum thread or community support page. Google lists an FAQ written by the site itself with no way for users to answer as an invalid use. Required: `mainEntity` holding a `Question` with `name`, `answerCount`, and an `acceptedAnswer` or `suggestedAnswer` whose `Answer` has `text`.

## When FAQPage markup is still reasonable
FAQPage is a valid schema.org type and other search engines, assistants or tools may read it. Google has not documented any harm from accurate FAQPage markup. Keeping it is reasonable when the FAQ is real, visible, maintained and matches the markup word for word. Remove it when the questions are hidden, invented for keywords, repeated across many pages, or out of date. Do not add new FAQPage markup expecting a Google result.

## Checklist
- [ ] Every FAQ question comes from a real source.
- [ ] Each answer gives the direct answer in its first sentence.
- [ ] FAQ text is visible in the served HTML.
- [ ] Any FAQPage markup matches the visible questions and answers exactly.
- [ ] No identical FAQ block repeated across many pages.
- [ ] HowTo markup has been removed or kept for a stated reason.
- [ ] QAPage is used only where users can submit answers.
- [ ] How-to steps are an ordered list with action-first wording.

## Example
Visible FAQ on a product page:

```html
<section id="faq">
  <h2>Questions about the X2 trail shoe</h2>
  <details>
    <summary>Is the X2 waterproof?</summary>
    <p>Yes. The X2 has a waterproof membrane and keeps feet dry in puddles and shallow streams. Water can still enter over the ankle collar.</p>
  </details>
  <details>
    <summary>Does the X2 run small?</summary>
    <p>The X2 fits true to size for most people. If you are between sizes, order the larger one; returns are free for 30 days.</p>
  </details>
</section>
```

Optional matching FAQPage markup, generated from the same data:

```json
{
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    { "@type": "Question", "name": "Is the X2 waterproof?",
      "acceptedAnswer": { "@type": "Answer", "text": "Yes. The X2 has a waterproof membrane and keeps feet dry in puddles and shallow streams. Water can still enter over the ankle collar." } },
    { "@type": "Question", "name": "Does the X2 run small?",
      "acceptedAnswer": { "@type": "Answer", "text": "The X2 fits true to size for most people. If you are between sizes, order the larger one; returns are free for 30 days." } }
  ]
}
```

QAPage on a community thread where users post answers:

```json
{
  "@context": "https://schema.org",
  "@type": "QAPage",
  "mainEntity": {
    "@type": "Question",
    "name": "Can I resole the X2?",
    "answerCount": 2,
    "acceptedAnswer": { "@type": "Answer", "text": "Yes, a cobbler resoled mine for about $60." }
  }
}
```

## Verify
- Rerun `node scripts/audit.mjs https://example.com --pages 25` and confirm `schema.faq-not-visible` and `aeo.faq` are cleared.
- Run `node scripts/schema.mjs https://example.com/page` and compare each Question and Answer with the visible text.
- Test QAPage pages in Google's Rich Results Test (https://search.google.com/test/rich-results) and any markup in the Schema Markup Validator (https://validator.schema.org/).

## Limits
- Google may change which rich results it shows again; re-check the updates log before advising a client.
- Nobody outside the engines knows whether a given AI system reads FAQPage markup. A visible, well-written FAQ improves the odds of being quoted; markup alone does not.
- The script compares markup text with page text by simple matching; small wording differences may need a human check.
