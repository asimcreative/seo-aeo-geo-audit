# Agent notes

This repo is an SEO, AEO and GEO audit toolkit. When a user asks to audit a website, follow `skills/full-site-audit/SKILL.md`. Each folder in `skills/` is one Agent Skill with its own `SKILL.md`.

The scripts in `scripts/` run with Node.js 18 or newer and need no install step and no API keys. Run them from the repo root, for example `node scripts/audit.mjs https://example.com`. Reports go to `./seo-audit/<host>/report.md` and `report.json`.

Before changing a live site, robots.txt, redirects, DNS or CDN settings, ask the user. Run `npm test` after editing anything in this repo; it must pass.
