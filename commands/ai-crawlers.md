---
description: Show which AI crawlers a site allows, test for firewall blocks, and draft robots.txt rules for a chosen policy
argument-hint: <url> [--policy open|search-only|closed]
allowed-tools: Bash(node *), Bash(curl *), Read, Edit, Glob, Grep
---

Review AI crawler access for $ARGUMENTS. Follow the `robots-txt-ai-crawlers` skill.

1. Run `node "${CLAUDE_PLUGIN_ROOT}/scripts/ai-crawlers.mjs" $ARGUMENTS` and show the table grouped by kind: search and answer crawlers, user-triggered fetchers, training crawlers, control tokens.
2. Explain the trade-off in plain words: search and answer crawlers decide whether pages can be fetched and cited in AI answers; training crawlers and control tokens decide whether content can be used to train models; user-triggered fetchers may not follow robots.txt at all. Blocking training does not remove a site from normal search.
3. If the user has not chosen a policy, ask: open, search-only (allow answers, refuse training) or closed. Do not choose for them.
4. Draft the rules with `node "${CLAUDE_PLUGIN_ROOT}/scripts/ai-crawlers.mjs" <url> --policy <policy>` and merge them with the site's existing robots.txt so admin, cart and search rules are kept for every named group, and the Sitemap line stays.
5. Check for firewall or CDN blocks: run `node "${CLAUDE_PLUGIN_ROOT}/scripts/audit.mjs" <url> --pages 1` (the AI user-agent response test is skipped in `--quick` mode) and read the `geo.bot-response` finding. A 403 or a challenge page for an allowed crawler means the block is in the CDN or WAF, which the owner must change.
6. If robots.txt is generated in this codebase (a static file, app/robots.ts, a CMS setting), propose the change as a diff and ask before applying. Never edit a live server file directly.
