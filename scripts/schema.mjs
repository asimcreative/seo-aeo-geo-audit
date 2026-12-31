#!/usr/bin/env node
// Lists every JSON-LD block on a page (URL or local HTML file), parse errors,
// and required or recommended fields that are missing per type.
//
//   node scripts/schema.mjs https://example.com/product/1
//   node scripts/schema.mjs dist/index.html
//   node scripts/schema.mjs https://example.com --json

import { existsSync, readFileSync } from 'node:fs';
import { createFetcher, fetchFollow } from './lib/http.mjs';
import { parsePage } from './lib/html.mjs';
import { parseJsonLd, checkEntity, contextOk, RETIRED } from './lib/schema.mjs';
import { parseArgs, parseResolve } from './lib/cli.mjs';

const args = parseArgs(process.argv.slice(2), { json: { type: 'boolean' }, resolve: { type: 'string', multiple: true }, help: { type: 'boolean' } });
if (args.help || !args._[0]) { console.log('Usage: node scripts/schema.mjs <url|file.html> [--json] [--resolve H:IP]'); process.exit(args.help ? 0 : 2); }

const target = args._[0];
let html;
let url = 'https://example.invalid/';
if (existsSync(target)) html = readFileSync(target, 'utf8');
else {
  url = /^https?:\/\//.test(target) ? target : `https://${target}`;
  const r = await fetchFollow(createFetcher({ resolve: parseResolve(args.resolve) }), url);
  if (r.final.status !== 200) { console.error(`HTTP ${r.final.status || r.final.error} for ${url}`); process.exit(1); }
  html = r.final.body;
}
const page = parsePage(html, url);
const { blocks, items } = parseJsonLd(page.jsonld);
const out = {
  target,
  blocks: blocks.map((b) => ({ block: b.index + 1, ok: b.ok, error: b.error || null, schemaOrgContext: b.ok ? contextOk(b.context) : null })),
  entities: items.map((i) => ({ block: i.block + 1, types: i.types, under: i.parentKey, check: checkEntity(i), retired: i.types.filter((t) => RETIRED[t]).map((t) => RETIRED[t]) })),
  microdataItems: page.microdata,
  rdfaItems: page.rdfa,
};
if (args.json) { console.log(JSON.stringify(out, null, 2)); process.exit(0); }

console.log(`${target}: ${blocks.length} JSON-LD block(s), ${page.microdata} microdata item(s), ${page.rdfa} RDFa item(s)\n`);
for (const b of out.blocks) console.log(`Block ${b.block}: ${b.ok ? `parses${b.schemaOrgContext ? '' : ', but no schema.org @context'}` : `DOES NOT PARSE: ${b.error}`}`);
console.log('');
for (const e of out.entities) {
  const c = e.check;
  const where = e.under ? ` (inside "${e.under}")` : '';
  if (!c) { console.log(`- ${e.types.join(', ')}${where}: no field rules in this tool`); continue; }
  const parts = [];
  if (c.missingRequired.length) parts.push(`missing required: ${c.missingRequired.join(', ')}`);
  if (c.missingRecommended.length) parts.push(`missing recommended: ${c.missingRecommended.join(', ')}`);
  console.log(`- ${c.type}${where}: ${parts.length ? parts.join('; ') : 'required and recommended fields present'}`);
  for (const r of e.retired) console.log(`    note: ${r}`);
}
if (!items.length) console.log('No JSON-LD entities found.');
console.log('\nThis is a first check. Confirm with https://search.google.com/test/rich-results and https://validator.schema.org/.');
