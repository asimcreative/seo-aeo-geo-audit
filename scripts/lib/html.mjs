// Reads what an SEO audit needs from raw HTML without a DOM or a browser.
// The tag scanner is adapted from the author's sitemap-generator-cli (MIT).
// It sees the HTML the server sends, not what JavaScript builds later.

const NAMED = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', ndash: '-', mdash: '-', hellip: '...', rsquo: "'", lsquo: "'", ldquo: '"', rdquo: '"', copy: '(c)', reg: '(r)' };

export function decodeEntities(text) {
  return String(text).replace(/&(#x[0-9a-f]+|#[0-9]+|[a-z]+);/gi, (match, e) => {
    if (e[0] === '#') {
      const code = e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
      return Number.isFinite(code) && code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : match;
    }
    return NAMED[e.toLowerCase()] ?? match;
  });
}

const RAW_TEXT = new Set(['script', 'style', 'textarea', 'title', 'noscript', 'template', 'xmp', 'iframe', 'noembed', 'noframes']);
const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);

/** Tokenizes HTML into { type: 'start'|'end'|'text', name, attrs, text } events. */
export function tokenize(html, onToken) {
  const src = String(html || '');
  const lower = src.toLowerCase();
  const n = src.length;
  let i = 0;
  while (i < n) {
    const lt = src.indexOf('<', i);
    if (lt === -1) { onToken({ type: 'text', text: src.slice(i) }); break; }
    if (lt > i) onToken({ type: 'text', text: src.slice(i, lt) });
    if (src.startsWith('<!--', lt)) {
      const end = src.indexOf('-->', lt + 4);
      i = end === -1 ? n : end + 3;
      continue;
    }
    if (src[lt + 1] === '!' || src[lt + 1] === '?') {
      const end = src.indexOf('>', lt);
      i = end === -1 ? n : end + 1;
      continue;
    }
    if (src[lt + 1] === '/') {
      const end = src.indexOf('>', lt);
      const name = lower.slice(lt + 2, end === -1 ? n : end).trim().split(/\s/)[0];
      if (name) onToken({ type: 'end', name });
      i = end === -1 ? n : end + 1;
      continue;
    }
    let j = lt + 1;
    if (!/[A-Za-z]/.test(src[j] || '')) { onToken({ type: 'text', text: '<' }); i = j; continue; }
    let nameEnd = j;
    while (nameEnd < n && !/[\s/>]/.test(src[nameEnd])) nameEnd++;
    const name = lower.slice(j, nameEnd);
    j = nameEnd;
    const attrs = {};
    let selfClosing = false;
    while (j < n) {
      while (j < n && /\s/.test(src[j])) j++;
      if (src[j] === '/') { selfClosing = true; j++; continue; }
      if (j >= n || src[j] === '>') break;
      const start = j;
      while (j < n && !/[\s/>=]/.test(src[j])) j++;
      const attrName = lower.slice(start, j);
      while (j < n && /\s/.test(src[j])) j++;
      let value = '';
      if (src[j] === '=') {
        j++;
        while (j < n && /\s/.test(src[j])) j++;
        const q = src[j];
        if (q === '"' || q === "'") {
          const close = src.indexOf(q, j + 1);
          const end = close === -1 ? n : close;
          value = src.slice(j + 1, end);
          j = end + 1;
        } else {
          const s = j;
          while (j < n && !/[\s>]/.test(src[j])) j++;
          value = src.slice(s, j);
        }
      }
      if (attrName && !(attrName in attrs)) attrs[attrName] = decodeEntities(value);
    }
    i = j + 1;
    onToken({ type: 'start', name, attrs, selfClosing: selfClosing || VOID.has(name) });
    if (RAW_TEXT.has(name)) {
      const close = lower.indexOf(`</${name}`, i);
      const end = close === -1 ? n : close;
      onToken({ type: 'text', text: src.slice(i, end), raw: name });
      if (close !== -1) {
        const gt = src.indexOf('>', close);
        onToken({ type: 'end', name });
        i = gt === -1 ? n : gt + 1;
      } else i = n;
    }
  }
}

const clean = (s) => decodeEntities(String(s)).replace(/\s+/g, ' ').trim();
const BLOCK = new Set(['p', 'div', 'li', 'td', 'th', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'section', 'article', 'br', 'tr', 'dd', 'dt', 'blockquote', 'pre', 'figcaption', 'header', 'footer', 'nav', 'main', 'aside', 'ul', 'ol', 'table', 'form', 'label', 'button', 'option']);

/** Parses robots directives from a meta content or X-Robots-Tag value. */
export function parseRobotsDirectives(value, agents = ['googlebot']) {
  const out = { noindex: false, nofollow: false, nosnippet: false, maxSnippet: null, raw: [] };
  if (!value) return out;
  const wanted = new Set(agents.map((a) => a.toLowerCase()));
  for (const header of [].concat(value)) {
    let applies = true;
    for (const rawPart of String(header).split(',')) {
      let part = rawPart.trim().toLowerCase();
      if (!part) continue;
      const pref = /^([a-z0-9_-]+)\s*:\s*(.+)$/.exec(part);
      if (pref && !['max-snippet', 'max-image-preview', 'max-video-preview', 'unavailable_after'].includes(pref[1])) {
        applies = wanted.has(pref[1]);
        part = pref[2].trim();
      }
      if (!applies) continue;
      out.raw.push(part);
      if (part === 'noindex' || part === 'none') out.noindex = true;
      if (part === 'nofollow' || part === 'none') out.nofollow = true;
      if (part === 'nosnippet') out.nosnippet = true;
      const ms = /^max-snippet\s*:\s*(-?\d+)/.exec(part);
      if (ms) out.maxSnippet = Number(ms[1]);
    }
  }
  return out;
}

/** Finds rel="canonical" in an HTTP Link header. */
export function canonicalFromLinkHeader(header) {
  if (!header) return null;
  for (const part of String(header).split(/,(?=\s*<)/)) {
    const m = /<([^>]*)>(.*)/.exec(part.trim());
    if (m && /;\s*rel\s*=\s*"?(?:[^";]*\s)?canonical(?:\s[^";]*)?"?/i.test(m[2])) return m[1].trim();
  }
  return null;
}

// A heading counts as a question when it ends in "?" or reads like one ("How do I", "What is").
// "How it works" or "Who it is for" are labels, not questions.
const QUESTION = /^(how (to|do|does|did|can|could|should|much|many|long|often|is|are)|what (is|are|was|were|does|do|did|can|should|happens|makes)|why\b|when (is|are|do|does|did|should|can|will)|where (is|are|do|does|can|should)|who (is|are|was|can|should|needs)|which\b|(can|could|does|do|did|is|are|was|should|will|would|may|has|have) (i|you|we|it|the|a|an|my|your|this|they)\b)/i;
export const isQuestion = (text) => /\?\s*$/.test(text) || QUESTION.test(text);

/**
 * Extracts page facts from HTML. Returns a plain object; see the fields below.
 */
export function parsePage(html, pageUrl) {
  const page = {
    url: pageUrl,
    lang: null,
    titles: [],
    metas: [],
    canonicals: [],
    hreflang: [],
    headings: [],
    images: [],
    anchors: [],
    scripts: [],
    stylesheets: [],
    jsonld: [],
    microdata: 0,
    rdfa: 0,
    lists: 0,
    tables: 0,
    paragraphs: 0,
    dataNosnippet: 0,
    hasArticleTag: false,
    timeElements: 0,
    sources: [],
    preloads: [],
    rootIds: [],
    metaRefresh: null,
    base: null,
    textChars: 0,
    words: 0,
    text: '',
  };
  const stack = [];
  let inHead = true;
  let bodySeen = false;
  let heading = null; // { level, text }
  let anchor = null;
  let para = null; // capture of the first <p> after a heading
  let pendingHeading = null;
  const textParts = [];
  let ignoreDepth = 0; // inside svg, select etc. that should not count as text

  tokenize(html, (t) => {
    if (t.type === 'start') {
      const { name, attrs } = t;
      if (name === 'html' && attrs.lang) page.lang = attrs.lang;
      if (name === 'body') { inHead = false; bodySeen = true; }
      if (!bodySeen && !['html', 'head', 'meta', 'title', 'link', 'script', 'style', 'base', 'noscript', 'template'].includes(name)) inHead = false;
      if ('itemscope' in attrs) page.microdata++;
      if ('typeof' in attrs || 'vocab' in attrs) page.rdfa++;
      if ('data-nosnippet' in attrs) page.dataNosnippet++;
      if (attrs.id && /^(root|app|__next|__nuxt|svelte|___gatsby|q-app)$/.test(attrs.id)) page.rootIds.push(attrs.id);
      if (name === 'svg') ignoreDepth++;
      if (BLOCK.has(name)) textParts.push(' ');
      switch (name) {
        case 'meta': {
          const key = (attrs.name || attrs.property || attrs['http-equiv'] || (attrs.charset ? 'charset' : '') || attrs.itemprop || '').toLowerCase();
          page.metas.push({ key, content: attrs.content ?? attrs.charset ?? '', inHead });
          if (key === 'refresh') page.metaRefresh = attrs.content || '';
          break;
        }
        case 'link': {
          const rel = String(attrs.rel || '').toLowerCase().split(/\s+/);
          if (rel.includes('canonical')) page.canonicals.push({ href: (attrs.href || '').trim(), inHead });
          if (rel.includes('alternate') && attrs.hreflang) page.hreflang.push({ lang: attrs.hreflang.trim(), href: (attrs.href || '').trim() });
          if (rel.includes('stylesheet')) page.stylesheets.push({ href: attrs.href || '', inHead, media: attrs.media || '' });
          if (rel.includes('preload') || rel.includes('preconnect')) page.preloads.push({ rel: attrs.rel, href: attrs.href || '', as: attrs.as || '' });
          break;
        }
        case 'base': if (!page.base && attrs.href) page.base = attrs.href; break;
        case 'script':
          page.scripts.push({ src: attrs.src || '', type: (attrs.type || '').toLowerCase(), async: 'async' in attrs, defer: 'defer' in attrs, nomodule: 'nomodule' in attrs, inHead });
          break;
        case 'img':
          page.images.push({ src: attrs.src || attrs['data-src'] || '', srcset: attrs.srcset || '', alt: 'alt' in attrs ? attrs.alt : null, width: attrs.width || null, height: attrs.height || null, loading: (attrs.loading || '').toLowerCase(), inPicture: stack.includes('picture'), role: attrs.role || '' });
          if (anchor) anchor.imgAlt = (anchor.imgAlt || '') + (attrs.alt || '');
          break;
        case 'source': if (attrs.type || attrs.srcset) page.sources.push({ type: (attrs.type || '').toLowerCase(), srcset: attrs.srcset || '' }); break;
        case 'a': if (attrs.href !== undefined) anchor = { href: attrs.href.trim(), rel: (attrs.rel || '').toLowerCase(), text: '', aria: attrs['aria-label'] || attrs.title || '', imgAlt: '' }; break;
        case 'ul': case 'ol': page.lists++; break;
        case 'table': page.tables++; break;
        case 'article': page.hasArticleTag = true; break;
        case 'time': if (attrs.datetime) page.timeElements++; break;
        case 'p':
          page.paragraphs++;
          if (pendingHeading && !para) para = { heading: pendingHeading, text: '' };
          break;
        default:
          if (/^h[1-6]$/.test(name)) { heading = { level: Number(name[1]), text: '' }; pendingHeading = null; }
      }
      if (!t.selfClosing) stack.push(name);
      return;
    }
    if (t.type === 'end') {
      const { name } = t;
      const idx = stack.lastIndexOf(name);
      if (idx !== -1) stack.length = idx;
      if (name === 'head') inHead = false;
      if (name === 'svg' && ignoreDepth) ignoreDepth--;
      if (BLOCK.has(name)) textParts.push(' ');
      if (name === 'a' && anchor) { anchor.text = clean(anchor.text); page.anchors.push(anchor); anchor = null; }
      if (/^h[1-6]$/.test(name) && heading) {
        heading.text = clean(heading.text);
        page.headings.push(heading);
        pendingHeading = heading;
        heading = null;
      }
      if (name === 'p' && para) {
        para.heading.answer = clean(para.text);
        para = null;
        pendingHeading = null;
      }
      return;
    }
    // text
    if (t.raw) {
      if (t.raw === 'title' && !stack.includes('svg')) page.titles.push(clean(t.text));
      if (t.raw === 'script') {
        const s = page.scripts.at(-1);
        if (s && s.type === 'application/ld+json') page.jsonld.push(t.text);
      }
      return;
    }
    if (inHead || ignoreDepth) return;
    textParts.push(t.text);
    if (heading) heading.text += t.text;
    if (anchor) anchor.text += t.text;
    if (para) para.text += t.text;
  });

  page.text = clean(textParts.join(''));
  page.textChars = page.text.length;
  page.words = page.text ? page.text.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length : 0;
  return page;
}

/** Returns the first meta content for a key (name, property or http-equiv). */
export function meta(page, key) {
  const m = page.metas.find((x) => x.key === key.toLowerCase());
  return m ? clean(m.content) : null;
}

export function metasAll(page, key) {
  return page.metas.filter((x) => x.key === key.toLowerCase()).map((x) => x.content);
}

export function absolute(href, base) {
  try { return new URL(href, base).href; } catch { return null; }
}

/** Splits page anchors into internal and external links (http and https only). */
export function classifyLinks(page, pageUrl) {
  const base = page.base ? absolute(page.base, pageUrl) || pageUrl : pageUrl;
  const host = new URL(pageUrl).hostname.replace(/^www\./, '');
  const internal = [];
  const external = [];
  for (const a of page.anchors) {
    if (!a.href || /^(#|javascript:|mailto:|tel:|sms:|data:)/i.test(a.href)) continue;
    const abs = absolute(a.href, base);
    if (!abs || !/^https?:/.test(abs)) continue;
    const h = new URL(abs).hostname.replace(/^www\./, '');
    (h === host ? internal : external).push({ ...a, abs });
  }
  return { internal, external };
}
