# Contributing

Thank you for helping. The most useful contributions are corrections with a source: a crawler token that changed, a rich result type that was retired, a check that fires on a page it should not (attach the HTML), or a rule that a skill states wrongly.

## Ground rules

- Every rule, threshold or crawler name needs an official source: the search engine's or crawler owner's documentation, web.dev, schema.org, sitemaps.org, llmstxt.org or an RFC. Link it in the pull request.
- Never add invented statistics, case studies, rankings or results. Say "improves the odds" rather than promising rankings or citations.
- Keep the scripts free of dependencies and API keys, and keep them working on Node 18.
- Tests must not touch the network. Add an HTML or text fixture under `test/fixtures/` and use the fake fetcher in `test/helpers.mjs`.
- Write original text. Do not copy other SEO plugins, skills, blogs or books.

## Add or change a skill

1. Write `skills/<name>/SKILL.md`. The front matter has exactly `name` (the folder name), `description` (what it does, then "Use when ..." with the phrases people type) and `license: MIT`, each on one line.
2. Use the sections `When to use`, `When not to use`, `Steps`, `Checklist`, `Example`, `Verify` and `Limits`, in that order. Extra sections can go between Steps and Example.
3. Keep one line per paragraph, no em dashes, and name the finding ids the skill covers.
4. Run `node scripts/build-docs.mjs` to refresh README.md, index.html and llms.txt, then `npm test`.

## Add or change a check

1. Add the check in `scripts/lib/checks.mjs` (one page) or `scripts/lib/audit-core.mjs` (site files, several pages).
2. Give it an id `area.name`, map the id to a skill in `SKILLS`, and write the fix as an action someone can take.
3. Mark rules of thumb as heuristics in the finding text.
4. Add a test with a fixture that triggers it and one that does not.

## Update the AI crawler list

Edit `scripts/lib/bots.mjs`. Each entry needs the token, the owner, the kind (`training`, `search`, `user` or `control`), a one-line purpose in the owner's words and the URL of the owner's documentation. Update the date in the file header.

Contributions are released under the MIT license.
