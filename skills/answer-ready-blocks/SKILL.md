---
name: answer-ready-blocks
description: Reshapes page sections so a search engine or AI answer tool can lift a clear, correct answer, using question headings, a direct answer in the first sentence or two, lists, tables and definitions, and sets snippet controls (nosnippet, max-snippet, data-nosnippet) where the owner wants limits. Use when someone says "get a featured snippet", "show in People Also Ask", "AEO", "answer engine optimization", "get cited in AI Overviews", "make content AI friendly" or "stop Google showing this text".
license: MIT
---

# Answer-ready blocks

Featured snippets, "People Also Ask" and AI generated answers all quote short passages that answer a question cleanly. This skill rewrites sections so the answer is easy to find and quote, while keeping enough depth that the page is still worth a click, and shows how to limit what may be quoted.

In the audit report: `aeo.question-headings`, `aeo.answer-blocks`, `aeo.lists-tables`, `aeo.snippet-controls`.

## When to use
- The audit finds no question-style headings, long sections with no short answer near the top, or steps and comparisons written as paragraphs.
- The audit finds `nosnippet` or a very low `max-snippet` that may be blocking snippets by accident.
- An owner asks how to appear in featured snippets or AI answers, or how to keep some text out of them.

## When not to use
- Writing a dedicated FAQ section or step-by-step guide, or deciding on FAQPage markup: use `faq-and-howto`.
- The content is weak or unsourced: fix that first with `content-quality-eeat`.
- Pages are blocked from AI crawlers in robots.txt: use `robots-txt-ai-crawlers`.
- Titles and meta descriptions: use `titles-meta-and-headings`.

## Steps
1. Run `node scripts/audit.mjs https://example.com --pages 25` and list the `aeo.*` findings by URL.
2. Find the real questions the page answers. Use the owner's support tickets, sales questions, site search logs and Search Console queries. Do not invent questions nobody asks.
3. Turn section headings into the question or the plain topic people search for: "How long does shipping take?" or "Shipping times". Keep one question per heading.
4. Put a direct answer in the first one or two sentences under the heading. It should make sense on its own, without "as mentioned above". Name the subject in the sentence instead of using "it".
5. Follow the short answer with the detail that makes the page worth visiting: conditions, exceptions, examples, numbers, how you know.
6. Use the right format for the answer. Steps go in an ordered list. Options or specs go in a table with a header row. A definition goes in one sentence of the form "X is a Y that Z". Keep lists as real `<ol>` and `<ul>`, and tables as real `<table>` with `<th>`, not images or styled `div`s.
7. Keep facts consistent across the site. If the shipping page says three days and the FAQ says five, a quoting system may pick either.
8. Review snippet controls. Remove accidental `nosnippet` or `max-snippet:0`, often left from a staging template. If the owner wants limits, apply them narrowly: `data-nosnippet` on a `div`, `span` or `section` for text that should never be quoted (for example pricing for logged-in partners), or a page-level `max-snippet` value.
9. Explain the trade-off before adding `nosnippet`: Google says it also stops the content being used as direct input for AI Overviews and AI Mode. Ask the user before changing robots meta tags on a live site.
10. Check the edited page with `node scripts/audit.mjs --html page.html` before deploying.

## What the sources say
- Google's featured snippet page (https://developers.google.com/search/docs/appearance/featured-snippets) says you cannot request a featured snippet; Google's systems decide whether a page answers the query well. Featured snippets can also appear in the "People Also Ask" group. It does not say any markup improves the chances.
- Google's AI features page (https://developers.google.com/search/docs/appearance/ai-features) says AI Overviews and AI Mode use Google's core ranking systems to retrieve pages from the Search index. To be eligible a page must be indexed and eligible to show with a snippet. It says no special optimization, llms.txt or schema is needed, there is no ideal page length, and content should not be rewritten just for AI systems.
- Google's robots meta page (https://developers.google.com/search/docs/crawling-indexing/robots-meta-tag) documents `nosnippet` (no text snippet, and the content is not used as direct input for AI Overviews and AI Mode), `max-snippet:N` (at most N characters; `0` means no snippet, `-1` means no limit) and the `data-nosnippet` attribute, which works on `span`, `div` and `section` elements and must not be added or removed by JavaScript after load.
- The featured snippet page adds that `nosnippet` wins if both it and `data-nosnippet` are present, and that a lower `max-snippet` may reduce featured snippets but is not a guarantee.
- How other AI answer tools choose passages is not published. The steps in this skill are ordinary clear writing that also helps human readers; they improve the odds of being quoted, nothing more.

## Checklist
- [ ] Each main section heading states a question or a clear topic.
- [ ] The first one or two sentences under each heading answer it directly and stand alone.
- [ ] Detail, evidence and examples follow the short answer.
- [ ] Steps use `<ol>`, options and specs use `<table>` with `<th>`.
- [ ] Key terms have a one-sentence definition.
- [ ] Facts match across pages.
- [ ] No accidental `nosnippet` or `max-snippet:0`.
- [ ] Any `data-nosnippet` is on `div`, `span` or `section` and present in the served HTML.

## Example
Before:

```html
<h2>Our Process</h2>
<p>At Example Roofing we pride ourselves on quality, and many customers ask us about timing, which really depends on lots of things, but generally speaking, after we have looked at it, it can be a few days...</p>
```

After:

```html
<h2>How long does a roof replacement take?</h2>
<p>A roof replacement on a typical three-bedroom house takes Example Roofing two to three working days, plus one day for the final inspection.</p>
<p>Steep roofs, a second layer of old shingles, or rain can add a day each. We confirm the schedule in writing after the site survey.</p>
<h3>Typical timeline</h3>
<ol>
  <li>Site survey and quote: within 5 working days of your call.</li>
  <li>Materials ordered: 1 to 2 weeks.</li>
  <li>Strip and replace: 2 to 3 days.</li>
  <li>Inspection and clean-up: 1 day.</li>
</ol>
<div data-nosnippet>
  <p>Trade partner rates: see the partner portal.</p>
</div>
```

Page-level limit, if the owner wants shorter snippets everywhere on a page:

```html
<meta name="robots" content="max-snippet:160">
```

## Verify
- Rerun `node scripts/audit.mjs https://example.com --pages 25` and confirm the `aeo.*` findings are cleared.
- Read each heading and its first two sentences alone; they should answer the question with no other context.
- Check the served HTML (not the inspector) for `data-nosnippet` and robots meta values.
- Watch Search Console queries and clicks for the edited pages over the following weeks.

## Limits
- No one outside the engines knows exactly how featured snippets, People Also Ask or AI answers select passages. These changes improve the odds of being quoted; they guarantee nothing.
- The script detects question headings, short opening answers, lists and tables by simple patterns; it cannot judge whether the answer is correct.
- Being quoted can reduce clicks for simple facts. Keep the page's depth so readers have a reason to visit.
- The script cannot see what any AI system cites.
