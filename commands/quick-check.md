---
description: Fast one-page SEO, AEO and GEO check of a URL with the top fixes
argument-hint: <url>
allowed-tools: Bash(node *), Read
---

Run a quick check of $ARGUMENTS:

`node "${CLAUDE_PLUGIN_ROOT}/scripts/audit.mjs" $ARGUMENTS --quick --out ./seo-audit`

Then read `./seo-audit/<host>/report.md` and reply in under 15 lines:

- The overall score and the area scores, with one sentence on what the score means (a summary of this script's checks, not a ranking prediction).
- The top five fixes, each with its finding id and the skill to read.
- One line on AI crawler access (which search or answer crawlers robots.txt blocks, if any) and whether llms.txt exists.
- A pointer to `/seo-aeo-geo-audit:audit` for the multi-page audit with link checks, page weight and the AI user-agent response test.

If no URL was given, ask for one.
