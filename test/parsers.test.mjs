import test from 'node:test';
import assert from 'node:assert/strict';
import { fixture } from './helpers.mjs';
import { parsePage, meta, classifyLinks, parseRobotsDirectives, canonicalFromLinkHeader, isQuestion } from '../scripts/lib/html.mjs';
import { RobotsTxt } from '../scripts/lib/robots.mjs';
import { botAccess, policyBlock, BOTS } from '../scripts/lib/bots.mjs';
import { parseJsonLd, checkEntity, contextOk, faqQuestions } from '../scripts/lib/schema.mjs';
import { checkLlmsTxt, draftLlmsTxt } from '../scripts/lib/llmstxt.mjs';
import { parseSitemap } from '../scripts/lib/sitemap.mjs';
import { parseArgs, parseResolve } from '../scripts/lib/cli.mjs';

test('parsePage reads head tags, headings, answers, links and images', () => {
  const p = parsePage(fixture('good.html'), 'https://bakery.example.com/');
  assert.equal(p.lang, 'en');
  assert.deepEqual(p.titles, ['Fresh Bread Delivery in Springfield | Example Bakery']);
  assert.match(meta(p, 'description'), /^Example Bakery bakes/);
  assert.equal(meta(p, 'og:site_name'), 'Example Bakery');
  assert.equal(p.canonicals[0].href, 'https://bakery.example.com/');
  assert.equal(p.headings.filter((h) => h.level === 1).length, 1);
  const q = p.headings.find((h) => h.text === 'How do I order bread for delivery?');
  assert.match(q.answer, /^Order on this site/);
  assert.equal(p.images.length, 2);
  assert.equal(p.images[1].alt, '');
  assert.equal(p.jsonld.length, 1);
  assert.equal(p.lists, 1);
  assert.equal(p.tables, 1);
  const { internal, external } = classifyLinks(p, 'https://bakery.example.com/');
  assert.ok(internal.length >= 6);
  assert.equal(external.length, 1);
  assert.ok(p.words > 250);
  assert.ok(!p.text.includes('@context'), 'script content is not page text');
});

test('parsePage handles broken markup and counts what is missing', () => {
  const p = parsePage(fixture('bad.html'), 'https://shop.example.com/');
  assert.equal(p.titles.length, 2);
  assert.equal(p.lang, null);
  assert.equal(p.images.filter((i) => i.alt === null).length, 3);
  assert.equal(p.scripts.filter((s) => s.inHead && s.src).length, 3);
  const empty = p.anchors.find((a) => a.href === '/x');
  assert.equal(empty.text, '');
  assert.equal(empty.imgAlt, '');
});

test('parsePage spots an empty app shell', () => {
  const p = parsePage(fixture('spa.html'), 'https://app.example.com/');
  assert.deepEqual(p.rootIds, ['root']);
  assert.equal(p.words, 0, 'noscript text is not counted');
});

test('robots directives, Link header canonical and question headings', () => {
  const d = parseRobotsDirectives(['index, max-snippet:20', 'googlebot: noindex', 'bingbot: nosnippet'], ['googlebot']);
  assert.equal(d.noindex, true);
  assert.equal(d.nosnippet, false);
  assert.equal(d.maxSnippet, 20);
  assert.equal(canonicalFromLinkHeader('<https://example.com/a.pdf>; rel="canonical"'), 'https://example.com/a.pdf');
  assert.equal(isQuestion('How do I reset my password?'), true);
  assert.equal(isQuestion('What is a sitemap'), true);
  assert.equal(isQuestion('How it works'), false);
  assert.equal(isQuestion('Who it is for'), false);
});

test('robots.txt: groups, longest match, wildcards and AI bots', () => {
  const r = new RobotsTxt(fixture('robots.txt'));
  assert.equal(r.isAllowed('https://bakery.example.com/admin/x', 'Googlebot'), false);
  assert.equal(r.isAllowed('https://bakery.example.com/admin/public/y', 'Googlebot'), true, 'longer Allow wins');
  assert.equal(r.isAllowed('https://bakery.example.com/menu.pdf', 'Googlebot'), false);
  assert.equal(r.isAllowed('https://bakery.example.com/menu.pdf?x=1', 'Googlebot'), true, '$ anchors the end');
  assert.equal(r.isAllowed('https://bakery.example.com/', 'GPTBot'), false);
  assert.equal(r.isAllowed('https://bakery.example.com/', 'ccbot'), false, 'tokens are case-insensitive');
  assert.equal(r.isAllowed('https://bakery.example.com/admin/x', 'OAI-SearchBot'), true, 'a named group replaces the * group');
  assert.equal(r.isAllowed('https://bakery.example.com/private/a', 'OAI-SearchBot'), false);
  assert.deepEqual(r.sitemaps, ['https://bakery.example.com/sitemap.xml']);
  assert.equal(r.unknown.length, 1, 'the line without a colon is reported');
  const rows = botAccess(r, 'https://bakery.example.com/');
  assert.equal(rows.find((b) => b.token === 'PerplexityBot').allowed, false);
  assert.equal(rows.find((b) => b.token === 'ClaudeBot').allowed, true);
  assert.equal(rows.find((b) => b.token === 'GPTBot').named, true);
});

test('bot list has unique tokens, a kind and an owner doc for each', () => {
  const tokens = BOTS.map((b) => b.token.toLowerCase());
  assert.equal(new Set(tokens).size, tokens.length);
  for (const b of BOTS) {
    assert.ok(['search', 'user', 'training', 'control'].includes(b.kind), b.token);
    assert.match(b.docs, /^https:\/\//, b.token);
  }
});

test('policy blocks put the right bots in the right group', () => {
  const s = policyBlock('search-only');
  const [allow, block] = s.split('# Opt out of model training.');
  assert.match(allow, /User-agent: OAI-SearchBot/);
  assert.match(allow, /Allow: \//);
  assert.match(block, /User-agent: GPTBot/);
  assert.match(block, /User-agent: Google-Extended/);
  assert.doesNotMatch(s, /User-agent: Googlebot\n/);
  const robots = new RobotsTxt(s);
  assert.equal(robots.isAllowed('https://x.example/', 'GPTBot'), false);
  assert.equal(robots.isAllowed('https://x.example/', 'Claude-SearchBot'), true);
  assert.equal(new RobotsTxt(policyBlock('closed')).isAllowed('https://x.example/', 'PerplexityBot'), false);
  assert.throws(() => policyBlock('nope'));
});

test('JSON-LD: parse errors, @graph, field checks, references and FAQ questions', () => {
  const good = parseJsonLd(parsePage(fixture('good.html'), 'https://bakery.example.com/').jsonld);
  assert.ok(good.blocks.every((b) => b.ok));
  assert.ok(contextOk(good.blocks[0].context));
  const org = good.items.find((i) => i.types.includes('Organization'));
  assert.deepEqual(checkEntity(org).missingRecommended, []);
  const refs = parseJsonLd([JSON.stringify({ '@context': 'https://schema.org', '@type': 'WebPage', isPartOf: { '@type': 'WebSite', '@id': 'https://bakery.example.com/#website' } })]);
  assert.equal(checkEntity(refs.items.find((i) => i.types.includes('WebSite'))), null, 'an @id reference is not checked');

  const bad = parseJsonLd(parsePage(fixture('bad.html'), 'https://shop.example.com/').jsonld);
  assert.equal(bad.blocks[0].ok, false);
  assert.equal(contextOk(bad.blocks[2].context), false);
  const product = bad.items.find((i) => i.node.name === 'Gadget');
  assert.deepEqual(checkEntity(product).missingRequired, ['offers or review or aggregateRating']);
  assert.deepEqual(faqQuestions(bad.items), ['Is this question hidden from visitors?']);

  const offers = parseJsonLd([JSON.stringify({ '@context': 'https://schema.org', '@type': 'Product', name: 'Mug', offers: { '@type': 'Offer', price: '12.00' } })]);
  const offer = offers.items.find((i) => i.types.includes('Offer'));
  assert.deepEqual(checkEntity(offer).missingRequired, ['priceCurrency']);
});

test('llms.txt check and draft', () => {
  const ok = checkLlmsTxt(fixture('llms.txt'));
  assert.equal(ok.ok, true);
  assert.equal(ok.h1, 'Example Bakery');
  assert.equal(ok.sections.length, 2);
  assert.equal(ok.links, 3);
  const bad = checkLlmsTxt(fixture('llms-bad.txt'));
  assert.equal(bad.ok, false);
  assert.ok(bad.problems.some((p) => /H1/.test(p)));
  assert.ok(bad.problems.some((p) => /No markdown links/.test(p)));
  assert.equal(checkLlmsTxt('<!DOCTYPE html><html></html>').ok, false);
  const draft = draftLlmsTxt({ name: 'Acme', summary: 'Acme makes anvils.', sections: { Products: [{ url: 'https://acme.example/anvils', title: 'Anvils', description: 'Every anvil we sell' }] } });
  assert.equal(checkLlmsTxt(draft).ok, true);
  assert.match(draft, /- \[Anvils\]\(https:\/\/acme\.example\/anvils\): Every anvil we sell/);
});

test('sitemaps: urlset, index, lastmod format, HTML fallback', () => {
  const s = parseSitemap(fixture('sitemap.xml'));
  assert.equal(s.kind, 'urlset');
  assert.equal(s.locs.length, 4);
  assert.equal(s.badLastmods, 1);
  const idx = parseSitemap(fixture('sitemap-index.xml'));
  assert.equal(idx.kind, 'index');
  assert.equal(idx.locs.length, 2);
  assert.ok(parseSitemap('<!doctype html><html><body>app</body></html>').problems[0].includes('HTML'));
  assert.equal(parseSitemap('https://a.example/\nhttps://a.example/b\n').kind, 'text');
});

test('command-line argument parsing', () => {
  const a = parseArgs(['https://x.example', '--pages', '3', '--quick', '--no-bot-check', '--resolve', 'x.example:203.0.113.9'], {
    pages: { type: 'number', default: 5 }, quick: { type: 'boolean' }, 'bot-check': { type: 'boolean', default: true }, resolve: { type: 'string', multiple: true },
  });
  assert.equal(a.pages, 3);
  assert.equal(a.quick, true);
  assert.equal(a['bot-check'], false);
  assert.deepEqual(parseResolve(a.resolve), { 'x.example': '203.0.113.9' });
  assert.deepEqual(parseResolve(['aymeetech.example:443:198.51.100.1']), { 'aymeetech.example': '198.51.100.1' });
  assert.throws(() => parseArgs(['--nope'], {}));
});
