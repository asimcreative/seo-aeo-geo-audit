---
description: Apply the fixes from the last audit report to this codebase, one approved change at a time, then re-check
argument-hint: [path to report.json] [finding id ...]
allowed-tools: Bash(node *), Bash(git diff *), Bash(git status), Read, Edit, Write, Glob, Grep
---

Fix SEO, AEO and GEO findings in the current codebase. Follow the `applying-fixes-in-code` skill.

1. Find the report: use the path in $ARGUMENTS if given, else the newest `./seo-audit/*/report.json`. If there is none, ask the user to run `/seo-aeo-geo-audit:audit <url>` first.
2. List the open findings (severity not info), highest first. If finding ids were given in $ARGUMENTS, keep only those.
3. Work out the stack (static HTML, Next.js, Astro, Nuxt, WordPress theme, Shopify theme, Laravel Blade or other) from the files, and for each finding find where the tag, file or rule is generated. Read the skill named in the finding's `skill` field before changing anything.
4. Propose a plan: for each fix, the file, the change and the expected effect. Mark anything that touches live infrastructure (CDN, firewall, DNS, redirects on the server, Search Console) as "manual, for the owner" and do not attempt it.
5. Ask the user which fixes to apply. Apply only those, as the smallest change that solves the problem, and show `git diff` after each group.
6. Re-check: build the site if there is a build step, then run `node "${CLAUDE_PLUGIN_ROOT}/scripts/audit.mjs" <url> --html <built file for that page>` and compare finding ids with the original report. Say which findings are gone, which remain, and which need a deploy plus a live re-audit to confirm.
7. Do not commit, push or deploy unless the user asks.

Never add content the site owner has not confirmed (prices, reviews, ratings, addresses, credentials). Ask for real values or leave a clear TODO.
