#!/usr/bin/env node
// SEO, AEO and GEO audit for a URL. Node 18+, no dependencies, no API keys.
//
//   node scripts/audit.mjs https://example.com
//   node scripts/audit.mjs example.com --pages 10 --out ./seo-audit
//   node scripts/audit.mjs https://example.com --quick
//   node scripts/audit.mjs https://example.com/page --html dist/page/index.html
//   node scripts/audit.mjs https://example.com --resolve example.com:203.0.113.5
//
// Writes <out>/<host>/report.json and report.md, and prints a short summary.

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { createFetcher } from './lib/http.mjs';
import { runAudit, normalizeUrl } from './lib/audit-core.mjs';
import { renderMarkdown } from './lib/report.mjs';
import { parseArgs, parseResolve } from './lib/cli.mjs';

const HELP = `Usage: node scripts/audit.mjs <url> [options]

Options:
  --pages N         Audit up to N pages (start page plus pages from the sitemap or links). Default 5.
  --quick           Start page only, no link sample, page weight or bot-response test.
  --out DIR         Folder for report.json and report.md. Default ./seo-audit
  --html FILE       Audit a local HTML file as if it were served at <url> (no network).
  --url URL         The page URL, instead of the first argument. With --html and no URL,
                    the page's own canonical URL is used.
  --resolve H:IP    Send requests for host H to IP (like curl --resolve). Repeatable.
  --links N         How many internal links to test for errors. Default 20.
  --no-bot-check    Skip sending AI crawler user agents to compare responses.
  --json            Print the JSON report to stdout instead of a summary.
  --stdout          Print the Markdown report to stdout and write no files.
  --help            Show this help.`;

let args;
try {
  args = parseArgs(process.argv.slice(2), {
    pages: { type: 'number', default: 5 }, quick: { type: 'boolean' }, out: { type: 'string', default: './seo-audit' },
    html: { type: 'string' }, url: { type: 'string' }, resolve: { type: 'string', multiple: true }, links: { type: 'number', default: 20 },
    'bot-check': { type: 'boolean', default: true }, json: { type: 'boolean' }, stdout: { type: 'boolean' }, help: { type: 'boolean' },
  });
} catch (err) {
  console.error(`${err.message}\n\n${HELP}`);
  process.exit(2);
}
if (args.help || !(args.url || args._[0] || args.html)) {
  console.log(HELP);
  process.exit(args.help ? 0 : 2);
}

const html = args.html ? readFileSync(args.html, 'utf8') : undefined;
// With --html and no URL, audit the file as if served at its own canonical URL.
const canonical = html && /<link[^>]+rel=["']?canonical["']?[^>]*href=["']([^"']+)["']/i.exec(html)?.[1];
const url = normalizeUrl(args.url || args._[0] || (canonical && /^https?:\/\//.test(canonical) ? canonical : 'https://local.invalid/'));
const fetcher = html ? null : createFetcher({ resolve: parseResolve(args.resolve) });
const report = await runAudit(url, { fetcher, html, pages: args.pages, quick: args.quick, botCheck: args['bot-check'], linkSample: args.links });
const md = renderMarkdown(report);

if (args.stdout) {
  process.stdout.write(md);
} else if (args.json) {
  process.stdout.write(JSON.stringify(report, null, 2));
} else {
  const dir = resolve(args.out, new URL(report.pages[0]?.url || url).host);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'report.json'), JSON.stringify(report, null, 2) + '\n');
  writeFileSync(join(dir, 'report.md'), md);
  const open = report.findings.filter((f) => f.severity !== 'info');
  console.log(`Overall ${report.overall}/100 for ${url} (${report.pages.length} page(s), ${open.length} finding(s))`);
  for (const a of Object.values(report.areas)) if (a.score !== null) console.log(`  ${a.label.padEnd(30)} ${String(a.score).padStart(3)}`);
  console.log('Top fixes:');
  for (const f of open.slice(0, 5)) console.log(`  [${f.severity}] ${f.title} (${f.id})`);
  console.log(`Wrote ${join(dir, 'report.md')} and report.json`);
}
