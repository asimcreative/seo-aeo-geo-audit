// Page-level checks. Each check adds a finding (something to fix) or a pass.
// Thresholds marked "heuristic" are this tool's rules of thumb, not search
// engine rules; the report says so.

import { parsePage, meta, metasAll, classifyLinks, absolute, parseRobotsDirectives, canonicalFromLinkHeader, isQuestion } from './html.mjs';
import { parseJsonLd, checkEntity, contextOk, faqQuestions, RETIRED } from './schema.mjs';

export const AREAS = {
  crawl: { label: 'Crawl and indexing', weight: 20 },
  onpage: { label: 'Titles, meta and headings', weight: 12 },
  schema: { label: 'Structured data', weight: 10 },
  content: { label: 'Content and E-E-A-T signals', weight: 8 },
  aeo: { label: 'Answer readiness (AEO)', weight: 10 },
  geo: { label: 'AI search readiness (GEO)', weight: 15 },
  perf: { label: 'Speed and page weight', weight: 10 },
  images: { label: 'Images', weight: 5 },
  links: { label: 'Links', weight: 7 },
  intl: { label: 'International (hreflang)', weight: 3 },
};

export const SKILLS = {
  'crawl.status': 'redirects-and-status-codes', 'crawl.redirects': 'redirects-and-status-codes', 'crawl.https': 'redirects-and-status-codes',
  'crawl.noindex': 'technical-crawl-indexing', 'crawl.lang': 'technical-crawl-indexing', 'crawl.host': 'technical-crawl-indexing',
  'crawl.robots-blocked': 'robots-txt-ai-crawlers', 'crawl.robots-file': 'robots-txt-ai-crawlers',
  'crawl.sitemap': 'xml-sitemaps', 'crawl.canonical': 'canonical-tags',
  'onpage.title': 'titles-meta-and-headings', 'onpage.meta-description': 'titles-meta-and-headings', 'onpage.h1': 'titles-meta-and-headings', 'onpage.heading-order': 'titles-meta-and-headings', 'onpage.duplicate-title': 'titles-meta-and-headings', 'onpage.duplicate-description': 'titles-meta-and-headings', 'onpage.viewport': 'titles-meta-and-headings', 'onpage.charset': 'titles-meta-and-headings',
  'onpage.open-graph': 'open-graph-social-previews', 'onpage.twitter-card': 'open-graph-social-previews',
  'schema.none': 'structured-data-by-page-type', 'schema.parse-error': 'structured-data-by-page-type', 'schema.context': 'structured-data-by-page-type', 'schema.fields': 'structured-data-by-page-type', 'schema.breadcrumb': 'structured-data-by-page-type', 'schema.retired': 'structured-data-by-page-type',
  'schema.faq-not-visible': 'faq-and-howto', 'aeo.faq': 'faq-and-howto',
  'content.thin': 'content-quality-eeat', 'content.author': 'content-quality-eeat', 'content.dates': 'content-quality-eeat',
  'aeo.question-headings': 'answer-ready-blocks', 'aeo.answer-blocks': 'answer-ready-blocks', 'aeo.lists-tables': 'answer-ready-blocks', 'aeo.snippet-controls': 'answer-ready-blocks',
  'geo.ai-bots-blocked': 'robots-txt-ai-crawlers', 'geo.training-bots': 'robots-txt-ai-crawlers', 'geo.bot-response': 'robots-txt-ai-crawlers',
  'geo.llms-txt': 'llms-txt', 'geo.entity': 'entity-brand-consistency', 'geo.name-consistency': 'entity-brand-consistency', 'geo.js-dependence': 'javascript-seo',
  'perf.ttfb': 'core-web-vitals', 'perf.html-size': 'core-web-vitals', 'perf.compression': 'core-web-vitals', 'perf.render-blocking': 'core-web-vitals', 'perf.page-weight': 'core-web-vitals', 'perf.image-dimensions': 'core-web-vitals',
  'images.alt': 'image-seo', 'images.formats': 'image-seo', 'images.lazy': 'image-seo',
  'links.broken': 'internal-linking', 'links.empty-anchor': 'internal-linking', 'links.generic-anchor': 'internal-linking', 'links.internal-count': 'internal-linking', 'links.insecure': 'internal-linking', 'links.nofollow-internal': 'internal-linking',
  'intl.hreflang': 'hreflang-international',
};

export class Results {
  constructor(pageUrl = null) {
    this.pageUrl = pageUrl;
    this.findings = [];
    this.passes = [];
  }

  add(id, severity, title, { detail = '', fix = '', evidence } = {}) {
    const area = id.split('.')[0];
    this.findings.push({ id, area, severity, title, detail, fix, skill: SKILLS[id] || null, evidence, pages: this.pageUrl ? [this.pageUrl] : [] });
  }

  pass(id, title) {
    this.passes.push({ id, area: id.split('.')[0], title, pages: this.pageUrl ? [this.pageUrl] : [] });
  }
}

const GENERIC_ANCHORS = new Set(['click here', 'here', 'read more', 'more', 'learn more', 'this link', 'link', 'this', 'go', 'details', 'more info', 'continue']);
const LANG = /^(x-default|[a-z]{2,3}(-[A-Za-z]{4})?(-([A-Za-z]{2}|\d{3}))?)$/i;
const sameUrl = (a, b) => {
  try {
    const x = new URL(a); const y = new URL(b);
    x.hash = ''; y.hash = '';
    return x.href.replace(/\/$/, '') === y.href.replace(/\/$/, '');
  } catch { return false; }
};
export { sameUrl };

/**
 * Runs the checks that need only one page's response.
 *   res: { url (final), status, headers, body, bytes, decodedBytes, ttfbMs }
 *   ctx: { chain, isHome, requestedUrl }
 * Returns { page (summary for the report), results, parsed }
 */
export function checkPage(res, ctx = {}) {
  const url = res.url;
  const r = new Results(url);
  const p = parsePage(res.body || '', url);
  const headers = res.headers || {};
  const chain = ctx.chain || [{ url, status: res.status }];
  const isHome = ctx.isHome ?? new URL(url).pathname === '/';
  const isHttps = url.startsWith('https:');

  // Crawl and indexing
  if (res.status === 200) r.pass('crawl.status', 'Page answers 200 OK');
  else if (res.status === 0) r.add('crawl.status', 'critical', 'Page could not be fetched', { detail: res.error || 'No response.', fix: 'Check DNS, TLS and that the server is up for public requests.' });
  else r.add('crawl.status', res.status >= 400 ? 'critical' : 'high', `Page answers HTTP ${res.status}`, { detail: 'Search engines only index pages that answer 200.', fix: 'Serve the page with 200, or redirect it with a 301 to the right URL.' });

  const hops = chain.length - 1;
  if (hops >= 2) r.add('crawl.redirects', 'medium', `Redirect chain with ${hops} hops`, { detail: chain.map((c) => `${c.status} ${c.url}`).join(' -> '), fix: 'Redirect the first URL straight to the final URL in one hop, and update links to point at the final URL.' });
  const temp = chain.slice(0, -1).filter((c) => c.status === 302 || c.status === 307);
  if (temp.length) r.add('crawl.redirects', 'low', 'Temporary redirect (302 or 307) on the way to the page', { detail: temp.map((c) => `${c.status} ${c.url}`).join(', '), fix: 'If the move is permanent, use 301 or 308 so search engines move signals to the new URL.' });
  if (p.metaRefresh !== null) r.add('crawl.redirects', 'low', 'Meta refresh found', { detail: `content="${p.metaRefresh}"`, fix: 'Use a server-side 301 instead of a meta refresh.' });
  if (hops < 2 && !temp.length && p.metaRefresh === null) r.pass('crawl.redirects', hops ? 'One clean redirect to the final URL' : 'No redirects');

  if (isHttps) r.pass('crawl.https', 'Served over HTTPS');
  else r.add('crawl.https', 'high', 'Page is served over plain HTTP', { fix: 'Serve the site over HTTPS and 301 every http:// URL to its https:// version.' });

  const metaRobots = metasAll(p, 'robots').concat(metasAll(p, 'googlebot'));
  const xRobots = headers['x-robots-tag'] ? [].concat(headers['x-robots-tag']) : [];
  const directives = parseRobotsDirectives([...metaRobots, ...xRobots], ['googlebot']);
  if (directives.noindex) r.add('crawl.noindex', 'critical', 'Page tells search engines not to index it (noindex)', { detail: `meta robots: ${metaRobots.join(' | ') || 'none'}; X-Robots-Tag: ${xRobots.join(' | ') || 'none'}`, fix: 'Remove noindex if this page should appear in search. Check CMS "discourage search engines" settings and staging flags left on after launch.' });
  else r.pass('crawl.noindex', 'Indexable (no noindex in meta robots or X-Robots-Tag)');

  if (p.lang) r.pass('crawl.lang', `html lang="${p.lang}"`);
  else r.add('crawl.lang', 'low', 'No lang attribute on <html>', { fix: 'Add lang, for example <html lang="en">. It helps screen readers and translation tools.' });

  // Canonical
  const headerCanonical = canonicalFromLinkHeader(headers.link);
  const canon = [...new Set(p.canonicals.map((c) => c.href).concat(headerCanonical ? [headerCanonical] : []))];
  const canonAbs = canon.map((c) => absolute(c, url)).filter(Boolean);
  if (!canon.length) r.add('crawl.canonical', 'medium', 'No canonical URL', { fix: `Add <link rel="canonical" href="${url}"> in the <head> (an absolute URL to the preferred version of this page).` });
  else if (new Set(canonAbs).size > 1) r.add('crawl.canonical', 'high', 'More than one different canonical URL', { detail: canon.join(', '), fix: 'Keep exactly one rel=canonical. Two conflicting ones are usually ignored.' });
  else {
    const c = canonAbs[0];
    const bodyCanon = p.canonicals.find((x) => !x.inHead);
    if (!/^https?:\/\//i.test(canon[0])) r.add('crawl.canonical', 'low', 'Canonical URL is relative', { detail: canon[0], fix: 'Use an absolute URL with protocol and host.' });
    if (bodyCanon) r.add('crawl.canonical', 'medium', 'rel=canonical is outside the <head>', { fix: 'Move the canonical link into the <head>; Google ignores it in the body.' });
    if (c && new URL(c).hostname !== new URL(url).hostname) r.add('crawl.canonical', 'high', 'Canonical points to another host', { detail: c, fix: 'Point the canonical at this site unless the page really is a copy of the other site\'s page.' });
    else if (c && !sameUrl(c, url)) r.add('crawl.canonical', isHome ? 'high' : 'medium', 'Canonical points to a different URL', { detail: `canonical ${c}, page ${url}`, fix: 'This page asks to be treated as a duplicate of the canonical URL. If this page should rank itself, make the canonical self-referencing.' });
    else if (c && isHttps && c.startsWith('http:')) r.add('crawl.canonical', 'medium', 'Canonical uses http:// on an https page', { fix: 'Use the https:// URL in the canonical.' });
    else if (/^https?:\/\//i.test(canon[0]) && !bodyCanon) r.pass('crawl.canonical', 'Self-referencing absolute canonical');
  }

  // Titles, meta and headings
  const title = p.titles[0] || '';
  if (!p.titles.length || !title) r.add('onpage.title', 'high', 'No <title>', { fix: 'Add a unique, descriptive <title> in the <head>.' });
  else {
    if (p.titles.length > 1) r.add('onpage.title', 'medium', `${p.titles.length} <title> elements`, { fix: 'Keep one <title> in the <head>; SVG titles do not count.' });
    if (title.length < 30) r.add('onpage.title', 'low', `Title is short (${title.length} characters)`, { detail: title, fix: 'Say what the page is and who it is for; roughly 30 to 60 characters is a common range (heuristic, Google truncates by pixel width).' });
    else if (title.length > 60) r.add('onpage.title', 'low', `Title may be cut off in results (${title.length} characters)`, { detail: title, fix: 'Put the important words first and trim toward 60 characters (heuristic).' });
    else r.pass('onpage.title', `Title length ${title.length} characters`);
    const parts = title.split(/\s+[|\-:\u2013\u2014\u00b7]\s+/).map((s) => s.trim().toLowerCase()).filter(Boolean);
    const repeated = parts.find((s, i) => parts.indexOf(s) !== i);
    if (repeated) r.add('onpage.title', 'low', 'The title repeats a segment', { detail: title, fix: `"${repeated}" appears twice, usually because both the page and the site template add the brand. Remove one.` });
  }
  const desc = meta(p, 'description');
  if (desc === null || desc === '') r.add('onpage.meta-description', 'medium', 'No meta description', { fix: 'Add <meta name="description" content="..."> that summarises the page in one or two sentences. Search engines may use it as the snippet.' });
  else if (desc.length < 70) r.add('onpage.meta-description', 'low', `Meta description is short (${desc.length} characters)`, { detail: desc, fix: 'Aim for about 70 to 160 characters that answer "why click this?" (heuristic).' });
  else if (desc.length > 160) r.add('onpage.meta-description', 'low', `Meta description may be cut off (${desc.length} characters)`, { detail: desc.slice(0, 200), fix: 'Lead with the key point and trim toward 160 characters (heuristic).' });
  else r.pass('onpage.meta-description', `Meta description length ${desc.length} characters`);

  const h1s = p.headings.filter((h) => h.level === 1);
  if (!h1s.length) r.add('onpage.h1', 'medium', 'No H1 heading', { fix: 'Add one H1 that states the page topic in plain words.' });
  else if (h1s.length > 1) r.add('onpage.h1', 'low', `${h1s.length} H1 headings`, { detail: h1s.map((h) => h.text).slice(0, 4).join(' | '), fix: 'Use one H1 for the main topic and H2 for sections. Several H1s are allowed in HTML but blur the main topic.' });
  else if (!h1s[0].text) r.add('onpage.h1', 'medium', 'The H1 has no text', { fix: 'Put real text in the H1 (an image inside needs alt text).' });
  else r.pass('onpage.h1', 'One H1 with text');
  const skips = [];
  for (let i = 1; i < p.headings.length; i++) if (p.headings[i].level - p.headings[i - 1].level > 1) skips.push(`H${p.headings[i - 1].level} -> H${p.headings[i].level} ("${p.headings[i].text.slice(0, 40)}")`);
  if (skips.length) r.add('onpage.heading-order', 'low', `Heading levels skip (${skips.length}x)`, { detail: skips.slice(0, 3).join('; '), fix: 'Go one level at a time (H2 then H3) so the outline reads as a table of contents.' });
  else if (p.headings.length) r.pass('onpage.heading-order', 'Heading levels do not skip');

  if (meta(p, 'viewport')) r.pass('onpage.viewport', 'Viewport meta present');
  else r.add('onpage.viewport', 'high', 'No viewport meta tag', { fix: 'Add <meta name="viewport" content="width=device-width, initial-scale=1"> so the page works on phones.' });
  if (p.metas.some((m) => m.key === 'charset') || /charset=/i.test(String(headers['content-type'] || ''))) r.pass('onpage.charset', 'Character set declared');
  else r.add('onpage.charset', 'low', 'No character set declared', { fix: 'Add <meta charset="utf-8"> as the first element in the <head>.' });

  const og = ['og:title', 'og:description', 'og:image', 'og:url'].filter((k) => !meta(p, k));
  if (og.length) r.add('onpage.open-graph', 'low', `Open Graph tags missing: ${og.join(', ')}`, { fix: 'Add the missing og: tags so shared links show a proper title, description and image.' });
  else r.pass('onpage.open-graph', 'Open Graph title, description, image and url present');
  const ogImage = meta(p, 'og:image');
  if (ogImage && !/^https?:\/\//.test(ogImage)) r.add('onpage.open-graph', 'low', 'og:image is not an absolute URL', { detail: ogImage, fix: 'Use a full https:// URL for og:image; many preview tools do not resolve relative paths.' });
  if (meta(p, 'twitter:card')) r.pass('onpage.twitter-card', `twitter:card="${meta(p, 'twitter:card')}"`);
  else r.add('onpage.twitter-card', 'low', 'No twitter:card meta tag', { fix: 'Add <meta name="twitter:card" content="summary_large_image"> for a large preview on X.' });

  // Structured data
  const ld = parseJsonLd(p.jsonld);
  const types = [...new Set(ld.items.map((i) => i.types).flat())];
  if (!p.jsonld.length && !p.microdata && !p.rdfa) r.add('schema.none', isHome ? 'medium' : 'low', 'No structured data found', { fix: isHome ? 'Add JSON-LD for the site: Organization (or Person) and WebSite with name and url.' : 'Add JSON-LD that matches the page type (Article, Product, LocalBusiness, BreadcrumbList).' });
  else if (!p.jsonld.length) r.pass('schema.none', `Structured data as ${p.microdata ? 'microdata' : 'RDFa'} (not checked in detail)`);
  else r.pass('schema.none', `${p.jsonld.length} JSON-LD block(s): ${types.join(', ') || 'no @type'}`);
  for (const b of ld.blocks.filter((x) => !x.ok)) r.add('schema.parse-error', 'high', `JSON-LD block ${b.index + 1} does not parse`, { detail: b.error, fix: 'Fix the JSON syntax (trailing commas, unescaped quotes, HTML inside the script). Search engines skip a block that does not parse.' });
  if (ld.blocks.length && ld.blocks.every((b) => b.ok)) r.pass('schema.parse-error', 'All JSON-LD blocks parse');
  const badContext = ld.blocks.filter((b) => b.ok && !contextOk(b.context));
  if (badContext.length) r.add('schema.context', 'medium', `${badContext.length} JSON-LD block(s) without a schema.org @context`, { fix: 'Start each block with "@context": "https://schema.org".' });
  const fieldProblems = [];
  const recProblems = [];
  for (const item of ld.items) {
    const c = checkEntity(item);
    if (!c) continue;
    if (c.missingRequired.length) fieldProblems.push(`${c.type}: ${c.missingRequired.join(', ')}`);
    if (c.missingRecommended.length) recProblems.push(`${c.type}: ${c.missingRecommended.join(', ')}`);
  }
  if (fieldProblems.length) r.add('schema.fields', 'medium', 'Structured data is missing required fields', { detail: [...new Set(fieldProblems)].join('; '), fix: 'Add the missing properties with values that are visible on the page, or remove markup for things the page does not show. Required here means required for that rich result in Google\'s docs.' });
  if (recProblems.length) r.add('schema.fields', 'low', 'Structured data is missing recommended fields', { detail: [...new Set(recProblems)].join('; '), fix: 'Add recommended properties where the page has the information.' });
  if (ld.items.length && !fieldProblems.length && !recProblems.length) r.pass('schema.fields', 'Checked types have their required and recommended fields');
  const retired = types.filter((t) => RETIRED[t]);
  for (const t of retired) r.add(t === 'FAQPage' ? 'aeo.faq' : 'schema.retired', 'info', `${t} markup no longer earns a Google rich result`, { detail: RETIRED[t], fix: 'Keep it only if the content is visible and other consumers use it; do not expect a rich result in Google.' });
  if (!isHome && new URL(url).pathname.split('/').filter(Boolean).length >= 2 && ld.blocks.length && !types.includes('BreadcrumbList')) r.add('schema.breadcrumb', 'low', 'No BreadcrumbList on a deeper page', { fix: 'Add visible breadcrumbs and matching BreadcrumbList JSON-LD (Google shows breadcrumb rich results on desktop).' });
  const faqs = faqQuestions(ld.items);
  const lowerText = p.text.toLowerCase();
  const hidden = faqs.filter((q) => !lowerText.includes(q.toLowerCase().slice(0, 60)));
  if (hidden.length) r.add('schema.faq-not-visible', 'medium', `${hidden.length} FAQ question(s) in markup not found in the page text`, { detail: hidden.slice(0, 3).join(' | '), fix: 'Structured data must describe visible content. Show the questions on the page or remove them from the markup.' });

  // Content
  const isArticle = meta(p, 'og:type') === 'article' || types.some((t) => ['Article', 'NewsArticle', 'BlogPosting', 'TechArticle'].includes(t));
  if (p.words < 150) r.add('content.thin', 'medium', `Very little text in the HTML (${p.words} words)`, { detail: 'Word count is not a ranking factor, but a page needs enough text to answer the question it targets, and AI answers can only quote text they can read.', fix: 'Add the facts, steps and answers a visitor needs. If the text is built by JavaScript, see geo.js-dependence.' });
  else if (p.words < 300 && !isHome) r.add('content.thin', 'low', `Short page (${p.words} words)`, { detail: 'Heuristic. Short is fine when the page fully answers its question.', fix: 'Check the page answers the main question and the obvious follow-ups.' });
  else r.pass('content.thin', `${p.words} words of text in the HTML`);
  const authorSignal = meta(p, 'author') || meta(p, 'article:author') || ld.items.some((i) => i.node.author) || p.anchors.some((a) => /\brel=?["']?author/.test(a.rel) || a.rel.includes('author'));
  const dateSignal = meta(p, 'article:published_time') || meta(p, 'article:modified_time') || ld.items.some((i) => i.node.datePublished || i.node.dateModified) || p.timeElements > 0;
  if (isArticle) {
    if (!authorSignal) r.add('content.author', 'medium', 'Article has no machine-readable author', { fix: 'Show a byline linked to an author page, and add author (Person with name and url) to the Article JSON-LD.' });
    else r.pass('content.author', 'Author signal found');
    if (!dateSignal) r.add('content.dates', 'low', 'Article has no published or updated date', { fix: 'Show the date on the page and add datePublished and dateModified to the Article JSON-LD.' });
    else r.pass('content.dates', 'Date signal found');
  }

  // Answer readiness
  const qHeads = p.headings.filter((h) => h.level >= 2 && isQuestion(h.text));
  const answered = qHeads.filter((h) => h.answer && h.answer.split(/\s+/).length <= 70 && h.answer.split(/\s+/).length >= 8);
  if (!qHeads.length) r.add('aeo.question-headings', 'low', 'No question-style headings', { detail: 'Answer features match questions. Pages that phrase sections the way people ask are easier to quote.', fix: 'Where it fits the page, phrase some H2 or H3 headings as the real questions visitors ask, and answer each directly below.' });
  else r.pass('aeo.question-headings', `${qHeads.length} question-style heading(s)`);
  if (qHeads.length && answered.length < Math.ceil(qHeads.length / 2)) r.add('aeo.answer-blocks', 'medium', `${qHeads.length - answered.length} of ${qHeads.length} question headings lack a short direct answer below them`, { detail: qHeads.filter((h) => !answered.includes(h)).slice(0, 3).map((h) => h.text).join(' | '), fix: 'Start the paragraph under each question with a one or two sentence answer (about 8 to 70 words, heuristic), then expand.' });
  else if (qHeads.length) r.pass('aeo.answer-blocks', `${answered.length} question heading(s) followed by a short answer paragraph`);
  if (p.words >= 300 && !p.lists && !p.tables) r.add('aeo.lists-tables', 'low', 'No lists or tables on a text page', { fix: 'Use numbered steps for processes and tables for comparisons; these formats are easy to extract as answers.' });
  else if (p.lists || p.tables) r.pass('aeo.lists-tables', `${p.lists} list(s), ${p.tables} table(s)`);
  if (directives.nosnippet || directives.maxSnippet === 0) r.add('aeo.snippet-controls', 'high', 'nosnippet or max-snippet:0 blocks text snippets', { detail: directives.raw.join(', '), fix: 'Remove nosnippet / max-snippet:0 unless you mean to stop search engines quoting this page in snippets and AI answers.' });
  else if (directives.maxSnippet !== null && directives.maxSnippet > 0 && directives.maxSnippet < 50) r.add('aeo.snippet-controls', 'medium', `max-snippet:${directives.maxSnippet} limits snippets to a few characters`, { fix: 'Raise or remove max-snippet so a full answer sentence can be shown.' });
  else r.pass('aeo.snippet-controls', 'No snippet restrictions in robots directives');
  if (p.dataNosnippet) r.add('aeo.snippet-controls', 'info', `${p.dataNosnippet} element(s) marked data-nosnippet`, { fix: 'Check that the marked text is not the answer you want quoted.' });

  // GEO page-level: entity and JS dependence
  if (isHome) {
    const isEntity = (i) => i.types.some((t) => ['Organization', 'Person', 'LocalBusiness', 'Corporation', 'OnlineBusiness', 'OnlineStore', 'ProfessionalService'].includes(t)) || checkEntity(i)?.key === 'LocalBusiness';
    const top = ld.items.find((i) => isEntity(i) && [null, '@graph', 'mainEntity', 'about'].includes(i.parentKey));
    const nestedOwner = ld.items.find((i) => isEntity(i) && ['author', 'publisher', 'creator', 'copyrightHolder', 'maintainer'].includes(i.parentKey));
    const entity = top || nestedOwner;
    if (!entity) r.add('geo.entity', 'medium', 'Home page does not say who is behind the site in structured data', { fix: 'Add Organization (or Person) JSON-LD with name, url, logo and sameAs links to your real profiles. It gives search and AI systems one clear entity to attach facts to.' });
    else if (!top) r.add('geo.entity', 'low', `The site owner appears only as the page's ${entity.parentKey} (${entity.types[0]})`, { detail: `name: ${entity.node.name || 'missing'}; sameAs: ${entity.node.sameAs ? 'present' : 'missing'}`, fix: 'Also publish a standalone Organization or Person entity (with an @id you reuse as author and publisher), including url, logo or image, and sameAs links to profiles you control.' });
    else {
      const missing = ['name', 'url', 'sameAs'].filter((k) => !entity.node[k]);
      if (entity.types.includes('Organization') && !entity.node.logo) missing.push('logo');
      if (missing.length) r.add('geo.entity', 'low', `${entity.types[0]} entity is missing ${missing.join(', ')}`, { fix: 'Fill these in; sameAs should list profiles you control (LinkedIn, GitHub, social accounts, Wikipedia or Wikidata if they exist).' });
      else r.pass('geo.entity', `${entity.types[0]} entity with name, url and sameAs`);
    }
    const names = [];
    const site = meta(p, 'og:site_name');
    if (site) names.push(['og:site_name', site]);
    const ws = ld.items.find((i) => i.types.includes('WebSite'));
    if (ws?.node.name) names.push(['WebSite.name', String(ws.node.name)]);
    const org = entity?.node.name ? [`${entity.types[0]}.name`, String(entity.node.name)] : null;
    if (org) names.push(org);
    const norm = (s) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');
    if (names.length >= 2) {
      const distinct = [...new Set(names.map(([, v]) => norm(v)))];
      const related = distinct.every((d) => distinct.every((e) => d.includes(e) || e.includes(d)));
      if (!related) r.add('geo.name-consistency', 'low', 'The site name is written differently in different places', { detail: names.map(([k, v]) => `${k}: "${v}"`).join('; '), fix: 'Pick one name and use it in og:site_name, WebSite.name, the Organization or Person name and the title suffix.' });
      else r.pass('geo.name-consistency', 'Site name is consistent across og:site_name and structured data');
    }
  }
  const scriptCount = p.scripts.filter((s) => s.type !== 'application/ld+json').length;
  if (scriptCount > 0 && (p.words < 20 || (p.words < 50 && p.rootIds.length))) r.add('geo.js-dependence', 'high', `Only ${p.words} words in the raw HTML; content seems to need JavaScript`, { detail: p.rootIds.length ? `App root element(s): #${p.rootIds.join(', #')}` : `${scriptCount} script(s) on the page`, fix: 'Render the main content on the server (SSR or static generation). Google can render JavaScript, but many AI crawlers are reported to read raw HTML only.' });
  else if (p.words >= 50) r.pass('geo.js-dependence', 'Main text is present in the raw HTML');

  // Speed and page weight (hints, not Core Web Vitals)
  if (typeof res.ttfbMs === 'number') {
    const samples = res.ttfbSamples ? ` Samples: ${res.ttfbSamples.join(' ms, ')} ms (the lower one is used).` : '';
    if (res.ttfbMs > 1800) r.add('perf.ttfb', 'medium', `Slow server response: ${res.ttfbMs} ms to first byte`, { detail: `Measured from where this script ran, including network distance; web.dev rates over 1.8 s as poor.${samples}`, fix: 'Cache HTML at the edge or server, reduce server work per request, and check hosting region. web.dev rates TTFB of 0.8 s or less as good.' });
    else if (res.ttfbMs > 800) r.add('perf.ttfb', 'low', `Server response ${res.ttfbMs} ms to first byte`, { detail: `Measured from where this script ran, including network distance.${samples}`, fix: 'Aim for 0.8 s or less (web.dev guidance): add page caching or a CDN.' });
    else r.pass('perf.ttfb', `${res.ttfbMs} ms to first byte (one sample)`);
  }
  const kb = Math.round((res.decodedBytes ?? Buffer.byteLength(res.body || '')) / 1024);
  if (kb > 1024) r.add('perf.html-size', 'medium', `Large HTML document: ${kb} KB`, { fix: 'Move inline data, SVG sprites and big inline scripts out of the HTML; paginate very long lists. (Heuristic threshold.)' });
  else if (kb > 500) r.add('perf.html-size', 'low', `HTML document is ${kb} KB`, { fix: 'Check for large inline JSON or SVG. (Heuristic threshold.)' });
  else r.pass('perf.html-size', `HTML is ${kb} KB`);
  const enc = String(headers['content-encoding'] || '');
  if (kb >= 2 && !/(gzip|br|deflate|zstd)/i.test(enc) && res.bytes !== undefined) r.add('perf.compression', 'medium', 'HTML is sent without compression', { fix: 'Turn on Brotli or gzip for text responses on the server or CDN.' });
  else if (enc) r.pass('perf.compression', `HTML compressed (${enc})`);
  const blocking = p.scripts.filter((s) => s.inHead && s.src && !s.async && !s.defer && !s.nomodule && s.type !== 'module' && !/json|template/.test(s.type));
  if (blocking.length) r.add('perf.render-blocking', blocking.length > 2 ? 'medium' : 'low', `${blocking.length} render-blocking script(s) in the <head>`, { detail: blocking.slice(0, 4).map((s) => s.src).join(', '), fix: 'Add defer (or async for independent scripts), or move them to the end of the body.' });
  else r.pass('perf.render-blocking', 'No render-blocking external scripts in the <head>');
  const noDims = p.images.filter((i) => !(i.width && i.height) && !/\.svg(\?|$)/i.test(i.src));
  if (noDims.length) r.add('perf.image-dimensions', noDims.length > 3 ? 'medium' : 'low', `${noDims.length} image(s) without width and height`, { detail: noDims.slice(0, 3).map((i) => i.src).join(', '), fix: 'Set width and height attributes (or CSS aspect-ratio) so the layout does not shift as images load (CLS).' });
  else if (p.images.length) r.pass('perf.image-dimensions', 'Images declare width and height');

  // Images
  const content = p.images.filter((i) => i.role !== 'presentation');
  const noAlt = content.filter((i) => i.alt === null);
  const emptyAlt = content.filter((i) => i.alt !== null && i.alt.trim() === '');
  if (noAlt.length) r.add('images.alt', noAlt.length > 2 ? 'medium' : 'low', `${noAlt.length} of ${content.length} images have no alt attribute`, { detail: noAlt.slice(0, 4).map((i) => i.src).join(', '), fix: 'Add alt text that says what the image shows; use alt="" for purely decorative images.' });
  else if (content.length) r.pass('images.alt', `All ${content.length} images have an alt attribute (${emptyAlt.length} empty, treated as decorative)`);
  const srcs = p.images.map((i) => `${i.src} ${i.srcset}`).concat(p.sources.map((s) => `${s.type} ${s.srcset}`)).join(' ').toLowerCase();
  const raster = p.images.filter((i) => /\.(jpe?g|png|gif)(\?|$)/i.test(i.src));
  if (raster.length >= 3 && !/(webp|avif)/.test(srcs) && !/(_next\/image|\/cdn-cgi\/image|format=|fm=|auto=format)/.test(srcs)) r.add('images.formats', 'low', `${raster.length} JPEG/PNG/GIF images and no WebP or AVIF`, { fix: 'Serve WebP or AVIF (with <picture> fallbacks if needed); they are usually much smaller.' });
  else if (p.images.length) r.pass('images.formats', 'Modern formats or an image CDN in use, or few raster images');
  if (p.images.length > 5 && !p.images.some((i) => i.loading === 'lazy')) r.add('images.lazy', 'low', `${p.images.length} images and none use loading="lazy"`, { fix: 'Add loading="lazy" to images below the fold. Do not lazy-load the main (LCP) image.' });
  if (p.images[0]?.loading === 'lazy' && p.images.length > 0) r.add('images.lazy', 'low', 'The first image on the page is lazy-loaded', { detail: p.images[0].src, fix: 'If this is the main visible image, remove loading="lazy" and consider fetchpriority="high" (it may be the LCP element).' });

  // Links
  const { internal, external } = classifyLinks(p, url);
  if (internal.length < 3) r.add('links.internal-count', isHome ? 'medium' : 'low', `Only ${internal.length} internal link(s) in the HTML`, { fix: 'Link to your key pages with normal <a href> links in the navigation and the text. Links added only by JavaScript click handlers are not crawled.' });
  else r.pass('links.internal-count', `${internal.length} internal and ${external.length} external links`);
  const empty = p.anchors.filter((a) => a.href && !/^(#|javascript:)/i.test(a.href) && !a.text && !a.aria && !a.imgAlt);
  if (empty.length) r.add('links.empty-anchor', empty.length > 3 ? 'medium' : 'low', `${empty.length} link(s) with no text or label`, { detail: empty.slice(0, 4).map((a) => a.href).join(', '), fix: 'Give icon links an aria-label or alt text on the image inside, so the link says where it goes.' });
  const generic = p.anchors.filter((a) => GENERIC_ANCHORS.has(a.text.toLowerCase().replace(/[^a-z ]/g, '').trim()));
  if (generic.length) r.add('links.generic-anchor', 'low', `${generic.length} link(s) with generic text like "read more"`, { detail: [...new Set(generic.map((a) => a.text))].slice(0, 4).join(', '), fix: 'Use anchor text that names the target ("pricing for teams", not "click here").' });
  if (!empty.length && !generic.length && p.anchors.length) r.pass('links.empty-anchor', 'Links have descriptive text');
  const insecure = isHttps ? p.anchors.filter((a) => /^http:\/\//i.test(a.href)) : [];
  if (insecure.length) r.add('links.insecure', 'low', `${insecure.length} link(s) to http:// URLs`, { detail: insecure.slice(0, 3).map((a) => a.href).join(', '), fix: 'Link to https:// versions where they exist.' });
  const nofollowInternal = internal.filter((a) => /\bnofollow\b/.test(a.rel));
  if (nofollowInternal.length) r.add('links.nofollow-internal', 'low', `${nofollowInternal.length} internal link(s) marked nofollow`, { fix: 'Remove rel="nofollow" from links to your own pages; it stops crawlers following them.' });

  // International
  if (p.hreflang.length) {
    const problems = [];
    const bad = p.hreflang.filter((h) => !LANG.test(h.lang));
    if (bad.length) problems.push(`invalid codes: ${bad.map((h) => h.lang).join(', ')}`);
    const rel = p.hreflang.filter((h) => !/^https?:\/\//i.test(h.href));
    if (rel.length) problems.push(`${rel.length} relative URL(s)`);
    if (!p.hreflang.some((h) => sameUrl(absolute(h.href, url) || '', url))) problems.push('no self-referencing entry for this page');
    if (problems.length) r.add('intl.hreflang', 'medium', 'hreflang problems', { detail: problems.join('; '), fix: 'Each language version lists every version including itself, with absolute URLs and ISO 639-1 language (plus optional ISO 3166-1 region) codes.' });
    else r.pass('intl.hreflang', `${p.hreflang.length} hreflang entries, self-referencing, valid codes`);
    if (!p.hreflang.some((h) => h.lang.toLowerCase() === 'x-default')) r.add('intl.hreflang', 'info', 'No x-default hreflang', { fix: 'Optional: add hreflang="x-default" for the page shown to visitors whose language has no version.' });
  }

  const summary = {
    url,
    requestedUrl: ctx.requestedUrl || url,
    status: res.status,
    redirects: hops,
    ttfbMs: res.ttfbMs ?? null,
    htmlKB: kb,
    title,
    titleLength: title.length,
    description: desc,
    descriptionLength: desc ? desc.length : 0,
    h1: h1s.map((h) => h.text),
    words: p.words,
    canonical: canonAbs[0] || null,
    lang: p.lang,
    jsonldTypes: types,
    images: p.images.length,
    imagesMissingAlt: noAlt.length,
    internalLinks: internal.length,
    externalLinks: external.length,
    hreflang: p.hreflang.length,
    questionHeadings: qHeads.length,
  };
  return { page: summary, results: r, parsed: p, internal, ld };
}
