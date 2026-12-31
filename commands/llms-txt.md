---
description: Check a site's llms.txt and draft a better one from its sitemap, titles and descriptions
argument-hint: <url> [--max N]
allowed-tools: Bash(node *), Read, Edit, Write, Glob, Grep, WebFetch
---

Check and draft llms.txt for $ARGUMENTS. Follow the `llms-txt` skill.

1. Run `node "${CLAUDE_PLUGIN_ROOT}/scripts/llms-txt.mjs" $ARGUMENTS`. It reports problems with any existing /llms.txt and prints a draft built from the sitemap.
2. Improve the draft by hand: a one or two sentence summary in the blockquote that says who the site is for, sections that match how the site is organised, notes after each link that say what the page answers, and no thin, private, duplicate or noindexed pages.
3. Be honest with the user: llms.txt is a proposal (https://llmstxt.org/); no major search engine documents using it, so it is cheap to publish but not a ranking or citation switch.
4. If the site's code is here, find the public or static folder that serves files at the site root and propose adding `llms.txt` there as a diff. Ask before writing. Otherwise give the final file in a code block.
5. After deploy, rerun the script to confirm the live file passes the format check.
