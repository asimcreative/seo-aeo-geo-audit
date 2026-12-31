#!/usr/bin/env node
// Shows which AI crawlers a site's robots.txt allows for a URL, and drafts a
// robots.txt block for a policy.
//
//   node scripts/ai-crawlers.mjs https://example.com
//   node scripts/ai-crawlers.mjs https://example.com/blog/post --policy search-only
//   node scripts/ai-crawlers.mjs --policy closed            (draft only, no URL)
//   node scripts/ai-crawlers.mjs https://example.com --robots ./public/robots.txt

import { readFileSync } from 'node:fs';
import { createFetcher, fetchFollow, looksLikeHtml } from './lib/http.mjs';
import { RobotsTxt } from './lib/robots.mjs';
import { botAccess, policyBlock } from './lib/bots.mjs';
import { normalizeUrl } from './lib/audit-core.mjs';
import { parseArgs, parseResolve } from './lib/cli.mjs';

const HELP = `Usage: node scripts/ai-crawlers.mjs [url] [--policy open|search-only|closed] [--robots FILE] [--resolve H:IP] [--json]

  url        Page to check. robots.txt is read from its origin (or from --robots FILE).
  --policy   Also print a robots.txt block for this policy:
               open         allow every crawler
               search-only  allow search and answer crawlers, opt out of training
               closed       block AI crawlers (search, answer and training)`;

const args = parseArgs(process.argv.slice(2), { policy: { type: 'string' }, robots: { type: 'string' }, resolve: { type: 'string', multiple: true }, json: { type: 'boolean' }, help: { type: 'boolean' } });
if (args.help || (!args._[0] && !args.policy)) { console.log(HELP); process.exit(args.help ? 0 : 2); }

let rows = null;
if (args._[0]) {
  const url = normalizeUrl(args._[0]);
  let text = '';
  let source;
  if (args.robots) { text = readFileSync(args.robots, 'utf8'); source = args.robots; }
  else {
    const fetcher = createFetcher({ resolve: parseResolve(args.resolve) });
    const robotsUrl = `${new URL(url).origin}/robots.txt`;
    const { final } = await fetchFollow(fetcher, robotsUrl);
    source = `${robotsUrl} (HTTP ${final.status || final.error})`;
    if (final.status === 200 && !looksLikeHtml(final)) text = final.body;
    else if (final.status === 200) source += ', returned HTML, treated as empty';
  }
  rows = botAccess(new RobotsTxt(text), url);
  if (args.json) { console.log(JSON.stringify({ url, source, rows }, null, 2)); process.exit(0); }
  console.log(`AI crawler access for ${url}\nrobots.txt: ${source}\n`);
  const w = Math.max(...rows.map((r) => r.token.length));
  for (const kind of ['search', 'user', 'training', 'control']) {
    const list = rows.filter((r) => r.kind === kind);
    console.log({ search: 'Search and answer crawlers', user: 'User-triggered fetchers (may not follow robots.txt)', training: 'Training crawlers', control: 'Control tokens (do not crawl)' }[kind]);
    for (const r of list) console.log(`  ${r.allowed ? 'allowed' : 'BLOCKED'}  ${r.token.padEnd(w)}  ${r.owner}: ${r.purpose}${r.rule ? `  [${r.rule}]` : ''}`);
    console.log('');
  }
}
if (args.policy) {
  console.log(`Draft robots.txt block for policy "${args.policy}". Add it above or below your existing groups, keep your User-agent: * rules and Sitemap line, and review before publishing:\n`);
  console.log(policyBlock(args.policy));
}
