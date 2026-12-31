#!/usr/bin/env node
// Checks /llms.txt and drafts one from the sitemap (or the home page links),
// using each page's title and meta description.
//
//   node scripts/llms-txt.mjs https://example.com
//   node scripts/llms-txt.mjs https://example.com --max 40 --write public/llms.txt

import { writeFileSync } from 'node:fs';
import { createFetcher, fetchFollow, mapLimit } from './lib/http.mjs';
import { parsePage, meta, classifyLinks } from './lib/html.mjs';
import { RobotsTxt } from './lib/robots.mjs';
import { parseSitemap, maybeGunzip } from './lib/sitemap.mjs';
import { checkLlmsTxt, draftLlmsTxt } from './lib/llmstxt.mjs';
import { normalizeUrl } from './lib/audit-core.mjs';
import { parseArgs, parseResolve } from './lib/cli.mjs';

const HELP = 'Usage: node scripts/llms-txt.mjs <url> [--max N] [--write FILE] [--resolve H:IP]\n  --max N       Pages to include in the draft (default 30)\n  --write FILE  Save the draft to FILE instead of printing it';
const args = parseArgs(process.argv.slice(2), { max: { type: 'number', default: 30 }, write: { type: 'string' }, resolve: { type: 'string', multiple: true }, help: { type: 'boolean' } });
if (args.help || !args._[0]) { console.log(HELP); process.exit(args.help ? 0 : 2); }

const fetcher = createFetcher({ resolve: parseResolve(args.resolve) });
const start = normalizeUrl(args._[0]);
const home = await fetchFollow(fetcher, start);
const homeUrl = home.chain.at(-1).url;
const origin = new URL(homeUrl).origin;
const log = (s) => console.error(s);

const existing = await fetchFollow(fetcher, `${origin}/llms.txt`);
if (existing.final.status === 200) {
  const c = checkLlmsTxt(existing.final.body);
  log(`Existing ${origin}/llms.txt: ${c.ok ? 'follows the llmstxt.org format' : 'has problems'} (${c.sections.length} section(s), ${c.links} link(s)).`);
  for (const p of c.problems) log(`  - ${p}`);
} else log(`No llms.txt at ${origin}/llms.txt (HTTP ${existing.final.status || existing.final.error}). Drafting one.`);

// Collect page URLs: sitemap first, then home page links.
const robotsRes = await fetchFollow(fetcher, `${origin}/robots.txt`);
const robots = new RobotsTxt(robotsRes.final.status === 200 ? robotsRes.final.body : '');
let urls = [];
for (const sm of robots.sitemaps.length ? robots.sitemaps : [`${origin}/sitemap.xml`]) {
  const res = await fetchFollow(fetcher, sm);
  if (res.final.status !== 200) continue;
  const parsed = parseSitemap(maybeGunzip(res.final));
  if (parsed.kind === 'index') {
    for (const child of parsed.locs.slice(0, 5)) {
      const c = await fetchFollow(fetcher, child);
      if (c.final.status === 200) urls.push(...parseSitemap(maybeGunzip(c.final)).locs);
    }
  } else urls.push(...parsed.locs);
}
const homePage = parsePage(home.final.body || '', homeUrl);
if (!urls.length) urls = classifyLinks(homePage, homeUrl).internal.map((l) => l.abs.split('#')[0]);
urls = [...new Set(urls)].filter((u) => { try { return new URL(u).origin === origin && robots.isAllowed(u, '*'); } catch { return false; } });
const chosen = urls.filter((u) => u.replace(/\/$/, '') !== homeUrl.replace(/\/$/, '')).slice(0, args.max);
log(`Reading ${chosen.length} page(s) for titles and descriptions...`);

const pages = (await mapLimit(chosen, 4, async (u) => {
  const r = await fetchFollow(fetcher, u);
  if (r.final.status !== 200) return null;
  const p = parsePage(r.final.body || '', u);
  const noindex = p.metas.some((m) => m.key === 'robots' && /noindex/i.test(m.content));
  if (noindex) return null;
  const raw = meta(p, 'og:title') || p.titles[0] || u;
  // Drop a trailing site name after the last "|", or after a dash with spaces on both sides; keep hyphenated words.
  const m = raw.match(/^(.*\S)\s*\|\s*[^|]*$/) || raw.match(/^(.*\S)\s+[-–—]\s+.*$/);
  const title = (m ? m[1] : raw).trim() || p.titles[0];
  return { url: u, title, description: meta(p, 'description') || '' };
})).filter(Boolean);

// Group by first path segment.
const sections = {};
for (const p of pages) {
  // Top-level pages go under "Pages"; deeper pages are grouped by their first folder (/blog/..., /services/...).
  const segs = new URL(p.url).pathname.split('/').filter(Boolean);
  const name = segs.length > 1 ? segs[0].replace(/[-_]/g, ' ').replace(/^./, (c) => c.toUpperCase()).replace(/\b(faq|seo|api|ai)\b/gi, (w) => w.toUpperCase()) : 'Pages';
  (sections[name] ||= []).push(p);
}
const siteName = meta(homePage, 'og:site_name') || (homePage.titles[0] || new URL(homeUrl).hostname).split(/\s[|\-–:]\s/)[0].trim();
const draft = draftLlmsTxt({ name: siteName, summary: meta(homePage, 'description'), sections: Object.keys(sections).length ? sections : { Pages: [] } });
const c = checkLlmsTxt(draft);
if (args.write) { writeFileSync(args.write, draft); log(`Wrote ${args.write}`); } else process.stdout.write(draft);
log(c.ok ? 'The draft follows the llmstxt.org format. Edit the summary and notes before publishing.' : `Draft problems: ${c.problems.join(' ')}`);
