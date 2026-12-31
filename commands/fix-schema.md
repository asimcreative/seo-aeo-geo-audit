---
description: Check a page's JSON-LD structured data and write corrected markup that matches the visible page
argument-hint: <url or file.html>
allowed-tools: Bash(node *), Read, Edit, Write, Glob, Grep, WebFetch
---

Check and fix the structured data for $ARGUMENTS. Follow the `structured-data-by-page-type` skill (and `faq-and-howto` for FAQ markup, `entity-brand-consistency` for Organization or Person).

1. Run `node "${CLAUDE_PLUGIN_ROOT}/scripts/schema.mjs" $ARGUMENTS` and read every block, parse error and missing field.
2. Fetch or read the page and decide its type (home, article, product, local business, software, event, profile, other). List the facts that are visible on the page.
3. Write corrected JSON-LD: one `@graph` with stable `@id`s, only properties whose values are visible on the page or confirmed by the user, no invented ratings, reviews, prices or addresses. Note that Google no longer shows FAQ rich results (since 2026-05-07) or HowTo rich results, so keep FAQPage only when the questions are visible and the owner wants it.
4. If the page's source is in this codebase, find where the head or the JSON-LD is generated and propose the edit as a diff. Ask before applying.
5. Validate: save the new markup into the built page or a test copy and run `node "${CLAUDE_PLUGIN_ROOT}/scripts/schema.mjs" <file>`. Then tell the user to confirm with the Rich Results Test (https://search.google.com/test/rich-results) and the Schema Markup Validator (https://validator.schema.org/) after deploy.
