---
description: Full SEO, AEO and GEO audit of a URL, with a scored report, a ranked fix list and an offer to fix
argument-hint: <url> [--pages N] [--resolve host:ip]
allowed-tools: Bash(node *), Read, Write, Glob, Grep, WebFetch, Agent
---

Audit $ARGUMENTS for classic SEO, answer engines (AEO) and generative engines (GEO). Follow the `full-site-audit` skill from this plugin.

1. If no URL was given, ask for one and stop. Ask the user to confirm they own the site or have permission to test it.
2. Run the mechanical checks:

   `node "${CLAUDE_PLUGIN_ROOT}/scripts/audit.mjs" $ARGUMENTS --out ./seo-audit`

   If the host does not resolve, say so and suggest `--resolve host:ip`.
3. Read `./seo-audit/<host>/report.md` and `report.json`. Confirm every critical and high finding by looking at the evidence before you repeat it.
4. Run the judgment review in parallel with the plugin's subagents, giving each the URL and the path to `report.json`:
   - `seo-aeo-geo-audit:technical-auditor` for crawl, indexing, canonicals, redirects, sitemaps, hreflang, speed and JavaScript rendering
   - `seo-aeo-geo-audit:content-auditor` for titles, headings, content quality, answer blocks, FAQ and structured data fit
   - `seo-aeo-geo-audit:geo-auditor` for AI crawler access, firewall behaviour, llms.txt quality and entity consistency
5. Merge the script findings and the reviews into one list ranked by impact, then effort. Group findings that one template change fixes. Name the skill that explains each fix.
6. Save the merged result as `./seo-audit/<host>/audit-summary.md` using the `audit-reporting` skill: summary in plain words, scores with the honest note on what they mean, the ranked fixes, what was not checked.
7. Show the user the overall score, the five most important fixes and where the files are. Then ask: "Do you want me to fix these in this codebase?" If yes, follow the `/seo-aeo-geo-audit:fix` workflow. Never deploy or change live settings without an explicit yes.

Do not invent rankings, traffic, citations or competitor data. Say clearly what the audit could not check.
