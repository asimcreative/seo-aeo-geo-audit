import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { fixture, fakeFetcher } from './helpers.mjs';
import { checkPage, SKILLS, AREAS } from '../scripts/lib/checks.mjs';
import { runAudit, score, normalizeUrl } from '../scripts/lib/audit-core.mjs';
import { renderMarkdown } from '../scripts/lib/report.mjs';
import { existsSync } from 'node:fs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const ids = (results) => results.findings.map((f) => f.id);
const res = (url, body, extra = {}) => ({ url, status: 200, headers: { 'content-type': 'text/html' }, body, decodedBytes: Buffer.byteLength(body), ttfbMs: 50, ...extra });

test('a well-built page has no high or critical findings', () => {
  const { results } = checkPage(res('https://bakery.example.com/', fixture('good.html'), { headers: { 'content-type': 'text/html', 'content-encoding': 'br' } }));
  const serious = results.findings.filter((f) => ['critical', 'high', 'medium'].includes(f.severity));
  assert.deepEqual(serious.map((f) => `${f.id}: ${f.title}`), []);
  assert.ok(results.passes.some((p) => p.id === 'aeo.answer-blocks'));
  assert.ok(results.passes.some((p) => p.id === 'geo.entity'));
});

test('a broken page produces the expected findings', () => {
  const { results } = checkPage(res('https://shop.example.com/products/widget', fixture('bad.html')));
  const found = new Set(ids(results));
  for (const id of ['crawl.noindex', 'crawl.canonical', 'crawl.lang', 'onpage.title', 'onpage.meta-description', 'onpage.h1', 'onpage.heading-order', 'onpage.viewport', 'schema.parse-error', 'schema.context', 'schema.fields', 'schema.faq-not-visible', 'aeo.snippet-controls', 'images.alt', 'links.empty-anchor', 'links.generic-anchor', 'links.insecure', 'perf.render-blocking', 'perf.image-dimensions', 'content.thin']) {
    assert.ok(found.has(id), `expected ${id}`);
  }
  const canon = results.findings.find((f) => f.id === 'crawl.canonical');
  assert.equal(canon.severity, 'high');
  assert.equal(canon.title, 'Canonical points to another host');
});

test('an empty app shell is flagged for JavaScript dependence', () => {
  const { results } = checkPage(res('https://app.example.com/', fixture('spa.html')));
  const f = results.findings.find((x) => x.id === 'geo.js-dependence');
  assert.ok(f);
  assert.equal(f.severity, 'high');
  assert.match(f.detail, /#root/);
});

test('hreflang problems are found on the page', () => {
  const { results } = checkPage(res('https://www.example.com/en/pricing', fixture('hreflang.html')));
  const f = results.findings.find((x) => x.id === 'intl.hreflang' && x.severity === 'medium');
  assert.ok(f);
  assert.match(f.detail, /invalid codes: english/);
  assert.match(f.detail, /relative/);
});

test('every finding id maps to a skill folder that exists', () => {
  for (const [id, skill] of Object.entries(SKILLS)) {
    assert.ok(AREAS[id.split('.')[0]], `area for ${id}`);
    assert.ok(existsSync(join(root, 'skills', skill, 'SKILL.md')), `skills/${skill} for ${id}`);
  }
});

test('scores: penalties by severity, page share and area weight', () => {
  const findings = [
    { id: 'crawl.noindex', area: 'crawl', severity: 'critical', pages: ['a', 'b'], site: false },
    { id: 'images.alt', area: 'images', severity: 'low', pages: ['a'], site: false },
  ];
  const { areas, overall } = score(findings, [{ id: 'links.broken', area: 'links', pages: [] }], 2);
  assert.equal(areas.crawl.score, 65);
  assert.equal(areas.images.score, 98); // 100 - 3 * 0.75, rounded
  assert.equal(areas.links.score, 100);
  assert.equal(areas.schema.score, null);
  assert.equal(overall, 40, 'a critical crawl finding caps the overall score');
  assert.equal(score(findings.slice(1), [], 2).overall, 98);
});

function siteRoutes() {
  const home = fixture('good.html');
  return {
    'https://bakery.example.com/': (o) => (o.ua && /OAI-SearchBot/.test(o.ua) ? { status: 403, body: '<html><head><title>Access denied</title></head></html>' } : { body: home, headers: { 'content-encoding': 'br' } }),
    'http://bakery.example.com/': { status: 301, headers: { location: 'https://bakery.example.com/' } },
    'https://www.bakery.example.com/': { status: 301, headers: { location: 'https://bakery.example.com/' } },
    'https://bakery.example.com/robots.txt': { body: fixture('robots.txt'), headers: { 'content-type': 'text/plain' } },
    'https://bakery.example.com/sitemap.xml': { body: fixture('sitemap.xml'), headers: { 'content-type': 'application/xml' } },
    'https://bakery.example.com/llms.txt': { body: fixture('llms.txt'), headers: { 'content-type': 'text/plain' } },
    'https://bakery.example.com/breads/': { body: fixture('good.html').replace('<link rel="canonical" href="https://bakery.example.com/">', '<link rel="canonical" href="https://bakery.example.com/breads/">') },
    'https://bakery.example.com/delivery/': { body: fixture('good.html').replace('<link rel="canonical" href="https://bakery.example.com/">', '<link rel="canonical" href="https://bakery.example.com/delivery/">') },
    'https://bakery.example.com/about/': { status: 301, headers: { location: 'https://bakery.example.com/about-us/' } },
    'https://bakery.example.com/about-us/': { body: fixture('good.html').replace('<link rel="canonical" href="https://bakery.example.com/">', '<link rel="canonical" href="https://bakery.example.com/about-us/">') },
    'https://bakery.example.com/breads/sourdough/': { status: 200, body: '<html></html>' },
    'https://bakery.example.com/contact/': { status: 404, body: 'gone' },
    'https://bakery.example.com/app.js': { body: 'x'.repeat(2048) },
    'https://bakery.example.com/img/sourdough.webp': { body: 'x'.repeat(4096) },
    'https://bakery.example.com/img/rye.webp': { body: 'x'.repeat(1024) },
  };
}

test('full audit against a fake site: site files, AI bots, links, duplicates, report', async () => {
  const fetcher = fakeFetcher(siteRoutes());
  const r = await runAudit('bakery.example.com', { fetcher, pages: 4, now: new Date('2026-12-31T00:00:00Z') });
  assert.equal(r.input, 'https://bakery.example.com/');
  assert.equal(r.pages.length, 4);
  assert.equal(r.site.sitemap.urls, 4);
  assert.equal(r.site.llmsTxt.check.ok, true);
  const f = (id) => r.findings.filter((x) => x.id === id);
  assert.match(f('geo.ai-bots-blocked')[0].detail, /PerplexityBot/);
  assert.doesNotMatch(f('geo.ai-bots-blocked')[0].detail, /OAI-SearchBot/, 'OAI-SearchBot is only blocked from /private/');
  assert.match(f('geo.training-bots')[0].title, /GPTBot/);
  assert.match(f('geo.bot-response')[0].title, /OAI-SearchBot: 403/);
  assert.match(f('links.broken')[0].detail, /404 https:\/\/bakery\.example\.com\/contact\//);
  assert.ok(f('crawl.sitemap').some((x) => /W3C datetime/.test(x.detail)));
  assert.ok(f('crawl.robots-file').some((x) => /line\(s\)/.test(x.title)));
  assert.ok(f('onpage.duplicate-title').length === 1, 'same title on every page');
  assert.ok(r.passes.some((p) => p.id === 'crawl.https' && /redirects to https/.test(p.title)));
  assert.ok(r.passes.some((p) => p.id === 'crawl.host'));
  assert.ok(r.site.pageWeight.bytes > 7000);
  assert.ok(r.overall > 0 && r.overall <= 100);
  assert.equal(fetcher.calls.filter((c) => /^https?:\/\/(?!bakery\.example\.com|www\.bakery\.example\.com)/.test(c.url)).length, 0, 'never leaves the fake site');

  const md = renderMarkdown(r);
  for (const heading of ['# SEO, AEO and GEO audit: bakery.example.com', '## Scores by area', '## Fix these first', '## AI crawler access', '## Site files', '## Details by area', '## Pages audited', '## What this audit cannot check']) assert.ok(md.includes(heading), heading);
  assert.match(md, /\| PerplexityBot \| Perplexity \| search \| \*\*blocked\*\* \| `Disallow: \/` \|/);
  assert.ok(!md.includes('\u2014'), 'no em dashes in the report');
});

test('quick mode only fetches the page and site files', async () => {
  const fetcher = fakeFetcher(siteRoutes());
  const r = await runAudit('https://bakery.example.com/', { fetcher, quick: true });
  assert.equal(r.mode, 'quick');
  assert.equal(r.pages.length, 1);
  assert.equal(r.site.linkSample, undefined);
  assert.equal(r.site.botResponse, undefined);
  assert.ok(fetcher.calls.length <= 5, `made ${fetcher.calls.length} requests`);
});

test('redirect chains and errors on the start URL are reported', async () => {
  const fetcher = fakeFetcher({
    'https://old.example.com/': { status: 302, headers: { location: 'https://old.example.com/home' } },
    'https://old.example.com/home': { status: 301, headers: { location: 'https://new.example.com/' } },
    'https://new.example.com/': { body: fixture('good.html') },
  });
  const r = await runAudit('https://old.example.com/', { fetcher, quick: true });
  const red = r.findings.filter((x) => x.id === 'crawl.redirects').map((x) => x.title);
  assert.ok(red.some((t) => /2 hops/.test(t)));
  assert.ok(red.some((t) => /Temporary redirect/.test(t)));
  const loop = await runAudit('https://loop.example.com/', { fetcher: fakeFetcher({ 'https://loop.example.com/': { status: 301, headers: { location: '/' } } }), quick: true });
  assert.ok(loop.findings.some((x) => x.severity === 'critical' && /redirect loop/.test(x.title)));
});

test('local HTML mode makes no requests and says what it skipped', async () => {
  const r = await runAudit('https://bakery.example.com/', { html: fixture('good.html') });
  assert.equal(r.mode, 'local-html');
  assert.match(r.limits[0], /Local HTML mode/);
  assert.equal(normalizeUrl('example.com/a'), 'https://example.com/a');
});

test('the audit CLI runs offline on a fixture', () => {
  const out = spawnSync(process.execPath, [join(root, 'scripts', 'audit.mjs'), 'https://shop.example.com/products/widget', '--html', join(root, 'test', 'fixtures', 'bad.html'), '--stdout'], { encoding: 'utf8' });
  assert.equal(out.status, 0, out.stderr);
  assert.match(out.stdout, /CRITICAL|HIGH/);
  const help = spawnSync(process.execPath, [join(root, 'scripts', 'audit.mjs'), '--help'], { encoding: 'utf8' });
  assert.equal(help.status, 0);
  assert.match(help.stdout, /--pages N/);
  const policy = spawnSync(process.execPath, [join(root, 'scripts', 'ai-crawlers.mjs'), '--policy', 'search-only'], { encoding: 'utf8' });
  assert.equal(policy.status, 0, policy.stderr);
  assert.match(policy.stdout, /User-agent: GPTBot/);
  const schema = spawnSync(process.execPath, [join(root, 'scripts', 'schema.mjs'), join(root, 'test', 'fixtures', 'bad.html')], { encoding: 'utf8' });
  assert.equal(schema.status, 0, schema.stderr);
  assert.match(schema.stdout, /DOES NOT PARSE/);
});
