// Runs a full audit: the start page, site files (robots.txt, sitemaps,
// llms.txt), a few more pages, a sample of internal links and an estimate of
// page weight. Everything goes through `fetcher`, so tests can run offline.

import { fetchFollow, mapLimit, looksLikeHtml, VERSION } from './http.mjs';
import { checkPage, Results, AREAS, sameUrl } from './checks.mjs';
import { RobotsTxt } from './robots.mjs';
import { botAccess, BOTS, RESPONSE_TEST_BOTS, testUserAgent } from './bots.mjs';
import { parseSitemap, maybeGunzip } from './sitemap.mjs';
import { checkLlmsTxt } from './llmstxt.mjs';
import { absolute, parsePage } from './html.mjs';

export const SEVERITY = { critical: 35, high: 18, medium: 8, low: 3, info: 0 };
const RANK = { critical: 0, high: 1, medium: 2, low: 3, info: 4 };

export function normalizeUrl(input) {
  let s = String(input || '').trim();
  if (!s) throw new Error('no URL given');
  if (!/^https?:\/\//i.test(s)) s = `https://${s}`;
  const u = new URL(s);
  if (!u.pathname) u.pathname = '/';
  return u.href;
}

const stripHash = (u) => { const x = new URL(u); x.hash = ''; return x.href; };

export const LIMITS = [
  'Real rankings, impressions and clicks (use Google Search Console and Bing Webmaster Tools).',
  'Field Core Web Vitals (LCP, INP, CLS from real users). The speed checks here are one lab sample and HTML hints; use PageSpeed Insights or the Chrome UX Report for field data.',
  'Content that JavaScript adds after load. The script reads the HTML the server sends, which is also what many AI crawlers are reported to read.',
  'Whether any AI system actually cites the site. Track that with dated manual checks and referral traffic in analytics.',
  'Backlinks, search volume, competitors and search intent.',
  'Whether structured data is eligible for a rich result in a given search. Confirm with the Rich Results Test.',
  'How a firewall or CDN treats real crawlers. The bot-response test sends the crawler token from this machine\'s IP; real crawlers come from their own verified IPs.',
];

/** Merges findings or passes from many pages. */
function merge(list, key) {
  const map = new Map();
  for (const f of list) {
    const k = key(f);
    const prev = map.get(k);
    if (prev) { for (const p of f.pages) if (!prev.pages.includes(p)) prev.pages.push(p); }
    else map.set(k, { ...f, pages: [...f.pages] });
  }
  return [...map.values()];
}

export function score(findings, passes, totalPages) {
  const areas = {};
  for (const [id, a] of Object.entries(AREAS)) areas[id] = { label: a.label, weight: a.weight, score: null, findings: 0, passes: 0 };
  for (const p of passes) if (areas[p.area]) areas[p.area].passes++;
  for (const f of findings) {
    const a = areas[f.area];
    if (!a) continue;
    a.findings += f.severity === 'info' ? 0 : 1;
    const factor = f.site || !totalPages ? 1 : 0.5 + 0.5 * (f.pages.length / totalPages);
    a.penalty = (a.penalty || 0) + SEVERITY[f.severity] * factor;
  }
  let sum = 0;
  let weights = 0;
  for (const a of Object.values(areas)) {
    if (!a.passes && a.penalty === undefined) continue;
    a.score = Math.max(0, Math.round(100 - (a.penalty || 0)));
    delete a.penalty;
    sum += a.score * a.weight;
    weights += a.weight;
  }
  for (const a of Object.values(areas)) delete a.penalty;
  let overall = weights ? Math.round(sum / weights) : null;
  // A page that cannot be fetched, indexed or crawled gains nothing from the rest.
  const blocker = findings.some((f) => f.area === 'crawl' && f.severity === 'critical');
  if (blocker && overall !== null) overall = Math.min(overall, 40);
  return { areas, overall, capped: blocker };
}

export function prioritise(findings) {
  return [...findings].sort((a, b) => RANK[a.severity] - RANK[b.severity] || (AREAS[b.area]?.weight || 0) - (AREAS[a.area]?.weight || 0) || b.pages.length - a.pages.length);
}

async function getText(fetcher, url) {
  const { chain, final, error } = await fetchFollow(fetcher, url);
  return { ...final, finalUrl: chain.at(-1)?.url || url, chain, error: error || final.error };
}

function isChallenge(res) {
  if (String(res.headers?.['cf-mitigated'] || '').includes('challenge')) return true;
  return /<title>\s*(just a moment|attention required|access denied|security check)/i.test(res.body || '');
}

/**
 * options: { fetcher, pages = 5, quick = false, botCheck = true, linkSample = 20, weightSample = 40, html, now }
 */
export async function runAudit(input, options = {}) {
  const { fetcher, quick = false, html } = options;
  const pagesWanted = quick ? 1 : Math.max(1, Number(options.pages ?? 5));
  const botCheck = !quick && options.botCheck !== false && !html;
  const linkSample = quick ? 0 : options.linkSample ?? 20;
  const weightSample = quick ? 0 : options.weightSample ?? 40;
  const startUrl = normalizeUrl(input);
  const offline = !fetcher;
  const site = new Results(null);
  const report = {
    tool: 'seo-aeo-geo-audit',
    version: VERSION,
    auditedAt: (options.now || new Date()).toISOString(),
    input: startUrl,
    mode: html ? 'local-html' : quick ? 'quick' : 'full',
    pages: [],
    site: {},
  };

  // 1. Start page
  let first;
  let chain;
  if (html) {
    first = { url: startUrl, status: 200, headers: {}, body: html, decodedBytes: Buffer.byteLength(html) };
    chain = [{ url: startUrl, status: 200 }];
  } else {
    const got = await fetchFollow(fetcher, startUrl);
    chain = got.chain;
    first = { ...got.final, url: chain.at(-1).url };
    if (first.ttfbMs > 800) {
      // One slow sample is often a cold cache. Take a second one and keep the lower.
      const again = await fetcher.request(first.url);
      if (again.status === first.status && typeof again.ttfbMs === 'number') {
        first.ttfbSamples = [first.ttfbMs, again.ttfbMs];
        first.ttfbMs = Math.min(first.ttfbMs, again.ttfbMs);
      }
    }
    if (got.error) site.add('crawl.redirects', 'critical', `Redirects fail: ${got.error}`, { detail: chain.map((c) => `${c.status} ${c.url}`).join(' -> '), fix: 'Fix the redirect rules so the URL resolves in one hop.' });
  }
  const finalUrl = first.url;
  const origin = new URL(finalUrl).origin;
  const checked = [checkPage(first, { chain, isHome: new URL(finalUrl).pathname === '/', requestedUrl: startUrl })];

  let robots = null;
  let sitemapUrls = [];
  if (!offline) {
    // 2. robots.txt
    const rob = await getText(fetcher, `${origin}/robots.txt`);
    report.site.robots = { url: `${origin}/robots.txt`, status: rob.status, error: rob.error || null };
    if (rob.status === 200 && !looksLikeHtml(rob)) {
      robots = new RobotsTxt(rob.body);
      report.site.robots.sitemaps = robots.sitemaps;
      report.site.robots.groups = robots.groups.length;
      if (robots.unknown.length) site.add('crawl.robots-file', 'low', `${robots.unknown.length} robots.txt line(s) that crawlers will not understand`, { detail: robots.unknown.slice(0, 3).map((u) => `line ${u.line}: ${u.text}`).join('; '), fix: 'Fix the syntax: each line is "Field: value", and Allow/Disallow lines follow a User-agent line.' });
      else site.pass('crawl.robots-file', 'robots.txt found and parses cleanly');
    } else if (rob.status === 200) {
      site.add('crawl.robots-file', 'medium', 'robots.txt returns an HTML page', { detail: 'Crawlers read it as a robots.txt with no valid rules.', fix: 'Serve a plain-text robots.txt at the site root (often a missing static file behind an app fallback route).' });
      robots = new RobotsTxt('');
    } else if (rob.status >= 400 && rob.status < 500) {
      site.add('crawl.robots-file', 'low', `No robots.txt (HTTP ${rob.status})`, { detail: 'Crawlers treat a missing file as "everything allowed".', fix: 'Add a robots.txt with your sitemap location and any AI crawler policy you want.' });
      robots = new RobotsTxt('');
    } else {
      site.add('crawl.robots-file', 'high', `robots.txt unreachable (${rob.status || rob.error})`, { detail: 'Google treats server errors on robots.txt as a reason to slow or stop crawling.', fix: 'Make /robots.txt answer 200 (or 404 if you have none) quickly and reliably.' });
    }

    // 3. Sitemaps
    const candidates = robots?.sitemaps?.length ? robots.sitemaps.slice(0, 3) : [`${origin}/sitemap.xml`, `${origin}/sitemap_index.xml`];
    const sm = { tried: [], urls: 0, problems: [] };
    for (const smUrl of candidates) {
      const res = await getText(fetcher, smUrl);
      const entry = { url: smUrl, status: res.status };
      sm.tried.push(entry);
      if (res.status !== 200) continue;
      const parsed = parseSitemap(maybeGunzip(res));
      entry.kind = parsed.kind;
      entry.locs = parsed.locs.length;
      sm.problems.push(...parsed.problems.map((p) => `${smUrl}: ${p}`));
      if (parsed.kind === 'index') {
        for (const child of parsed.locs.slice(0, 3)) {
          const cr = await getText(fetcher, child);
          const cp = cr.status === 200 ? parseSitemap(maybeGunzip(cr)) : { locs: [], problems: [`HTTP ${cr.status}`] };
          sm.tried.push({ url: child, status: cr.status, kind: cp.kind, locs: cp.locs.length });
          sm.problems.push(...cp.problems.map((p) => `${child}: ${p}`));
          sitemapUrls.push(...cp.locs);
        }
      } else sitemapUrls.push(...parsed.locs);
      if (sitemapUrls.length) break;
    }
    sitemapUrls = [...new Set(sitemapUrls)].slice(0, 50000);
    sm.urls = sitemapUrls.length;
    report.site.sitemap = sm;
    const listedInRobots = Boolean(robots?.sitemaps?.length);
    if (!sitemapUrls.length) site.add('crawl.sitemap', 'medium', 'No working XML sitemap found', { detail: sm.tried.map((t) => `${t.url} (${t.status})`).join(', ') + (sm.problems.length ? `; ${sm.problems.slice(0, 2).join('; ')}` : ''), fix: 'Publish /sitemap.xml listing every page you want indexed, and add "Sitemap: <url>" to robots.txt.' });
    else {
      site.pass('crawl.sitemap', `Sitemap lists ${sitemapUrls.length} URL(s)`);
      if (sm.problems.length) site.add('crawl.sitemap', 'low', 'Sitemap format problems', { detail: sm.problems.slice(0, 3).join('; '), fix: 'Fix the listed problems so every crawler can read the file.' });
      if (!listedInRobots) site.add('crawl.sitemap', 'low', 'robots.txt does not point to the sitemap', { fix: `Add "Sitemap: ${sm.tried.find((t) => t.locs)?.url || `${origin}/sitemap.xml`}" to robots.txt.` });
      const host = new URL(finalUrl).hostname;
      const offHost = sitemapUrls.filter((u) => { try { return new URL(u).hostname !== host; } catch { return true; } });
      if (offHost.length) site.add('crawl.sitemap', 'medium', `${offHost.length} sitemap URL(s) on a different host or protocol than the site`, { detail: offHost.slice(0, 3).join(', '), fix: `List only canonical URLs on ${new URL(finalUrl).origin}.` });
      if (!sitemapUrls.some((u) => sameUrl(u, finalUrl))) site.add('crawl.sitemap', 'low', 'The audited page is not in the sitemap', { detail: finalUrl, fix: 'Add every indexable canonical URL to the sitemap, including the home page.' });
    }

    // 4. llms.txt
    const llms = await getText(fetcher, `${origin}/llms.txt`);
    report.site.llmsTxt = { url: `${origin}/llms.txt`, status: llms.status };
    if (llms.status === 200) {
      const c = checkLlmsTxt(llms.body);
      report.site.llmsTxt.check = { ok: c.ok, h1: c.h1, sections: c.sections.length, links: c.links, problems: c.problems };
      if (c.ok) site.pass('geo.llms-txt', `llms.txt found: ${c.sections.length} section(s), ${c.links} link(s)`);
      else site.add('geo.llms-txt', 'low', looksLikeHtml(llms) ? 'llms.txt returns an HTML page' : c.h1 && c.links === 0 ? 'llms.txt has no markdown link lists' : 'llms.txt does not follow the llmstxt.org format', { detail: c.problems.join(' '), fix: 'Serve a markdown file at /llms.txt: "# Name", a "> summary" line, then "## Section" headings with "- [Page](url): note" lists. Run scripts/llms-txt.mjs to draft one.' });
    } else site.add('geo.llms-txt', 'low', `No llms.txt (HTTP ${llms.status || llms.error})`, { detail: 'llms.txt is a proposal (llmstxt.org). No major search engine documents using it, so it is optional and cheap.', fix: 'Optional: run scripts/llms-txt.mjs to draft one from your sitemap, edit it, and publish it at /llms.txt.' });

    // 5. HTTP to HTTPS, and host consolidation
    if (finalUrl.startsWith('https:') && !quick) {
      const httpHome = await fetchFollow(fetcher, `http://${new URL(finalUrl).host}/`);
      const last = httpHome.chain.at(-1);
      if (httpHome.final.status === 200 && last.url.startsWith('http:')) site.add('crawl.https', 'medium', 'The http:// version answers 200 instead of redirecting', { detail: last.url, fix: 'Redirect every http:// URL to https:// with a 301, and consider HSTS.' });
      else if (last.url.startsWith('https:')) site.pass('crawl.https', 'http:// redirects to https://');
      const h = new URL(finalUrl).hostname;
      const altHost = h.startsWith('www.') ? h.slice(4) : `www.${h}`;
      const alt = await fetchFollow(fetcher, `https://${altHost}/`);
      const altLast = alt.chain.at(-1);
      report.site.alternateHost = { host: altHost, status: alt.final.status, finalUrl: altLast.url, error: alt.final.error || null };
      if (alt.final.status === 200 && new URL(altLast.url).hostname === altHost) site.add('crawl.host', 'medium', `Both ${h} and ${altHost} answer 200`, { detail: 'Two hosts with the same content split signals.', fix: `301-redirect ${altHost} to ${h} (or the reverse), and keep canonicals on one host.` });
      else if (alt.final.status === 200) site.pass('crawl.host', `${altHost} redirects to ${new URL(altLast.url).hostname}`);
    }
  }

  // 6. More pages
  if (!offline && pagesWanted > 1) {
    const host = new URL(finalUrl).hostname;
    const pool = [];
    const seen = new Set([stripHash(finalUrl), stripHash(startUrl)]);
    const push = (u) => {
      try {
        const x = stripHash(u);
        if (new URL(x).hostname !== host || seen.has(x) || /\.(pdf|jpe?g|png|gif|webp|avif|svg|zip|xml|txt|mp4|mp3)(\?|$)/i.test(x)) return;
        seen.add(x);
        pool.push(x);
      } catch { /* skip */ }
    };
    if (sitemapUrls.length) {
      const step = Math.max(1, Math.floor(sitemapUrls.length / (pagesWanted * 2)));
      for (let i = 0; i < sitemapUrls.length && pool.length < pagesWanted * 2; i += step) push(sitemapUrls[i]);
    }
    for (const l of checked[0].internal) push(l.abs);
    const extra = pool.slice(0, pagesWanted - 1);
    const results = await mapLimit(extra, 4, async (u) => {
      const got = await fetchFollow(fetcher, u);
      return checkPage({ ...got.final, url: got.chain.at(-1).url }, { chain: got.chain, isHome: false, requestedUrl: u });
    });
    checked.push(...results);
  }

  // 7. robots.txt rules per page, and AI crawler access
  if (robots) {
    for (const c of checked) {
      for (const token of ['Googlebot', 'Bingbot']) {
        const r = robots.check(c.page.url, token);
        if (!r.allowed) c.results.add('crawl.robots-blocked', token === 'Googlebot' ? 'critical' : 'high', `robots.txt blocks ${token} from this page`, { detail: r.rule, fix: `Remove or narrow the rule if this page should be in ${token === 'Googlebot' ? 'Google' : 'Bing'}.` });
      }
      if (robots.check(c.page.url, 'Googlebot').allowed && robots.check(c.page.url, 'Bingbot').allowed) c.results.pass('crawl.robots-blocked', 'robots.txt allows Googlebot and Bingbot');
    }
    const rows = botAccess(robots, finalUrl);
    report.site.aiBots = rows;
    const blockedSearch = rows.filter((b) => !b.allowed && (b.kind === 'search' || b.kind === 'user') && !['Googlebot', 'Bingbot'].includes(b.token));
    if (blockedSearch.length) site.add('geo.ai-bots-blocked', 'high', `robots.txt blocks ${blockedSearch.length} AI search or answer crawler(s)`, { detail: blockedSearch.map((b) => `${b.token} (${b.owner})${b.rule ? ` by "${b.rule}"` : ''}`).join(', '), fix: 'If you want to be found and cited in AI answers, allow these tokens. If blocking is intended, ignore this finding.' });
    else site.pass('geo.ai-bots-blocked', 'AI search and answer crawlers are allowed for the start page');
    const training = rows.filter((b) => b.kind === 'training' || b.kind === 'control');
    const tBlocked = training.filter((b) => !b.allowed).map((b) => b.token);
    site.add('geo.training-bots', 'info', tBlocked.length ? `Training opt-outs in robots.txt: ${tBlocked.join(', ')}` : 'No AI training opt-outs in robots.txt', { detail: 'Allowing or blocking training crawlers is a business choice; it does not affect normal search results.', fix: 'Decide on a policy and run scripts/ai-crawlers.mjs --policy search-only (or open, closed) to draft the rules.' });
  }

  // 8. Do AI user agents get the same response?
  if (botCheck && !offline) {
    const base = first.status;
    const rows = await mapLimit(RESPONSE_TEST_BOTS, 2, async (token) => {
      const res = await fetcher.request(finalUrl, { ua: testUserAgent(token) });
      return { token, status: res.status, challenge: isChallenge(res), error: res.error || null };
    });
    report.site.botResponse = { normalStatus: base, rows };
    const bad = rows.filter((r) => (r.status !== base && base === 200) || r.challenge);
    if (bad.length) site.add('geo.bot-response', 'high', `The server answers AI crawler user agents differently (${bad.map((b) => `${b.token}: ${b.status}${b.challenge ? ' challenge' : ''}`).join(', ')})`, { detail: 'A firewall, CDN bot setting or security plugin may be blocking AI crawlers even though robots.txt allows them. This test sends the token from this machine, so verify in your CDN logs.', fix: 'Check bot rules in your CDN or WAF (for example AI crawler blocking toggles) and allow the crawlers you want.' });
    else site.pass('geo.bot-response', `AI crawler user agents get the same ${base} response`);
  }

  // 9. Sample internal links for broken ones
  if (!offline && linkSample > 0) {
    const auditedSet = new Set(checked.map((c) => stripHash(c.page.url)));
    const links = [...new Set(checked.flatMap((c) => c.internal.map((l) => stripHash(l.abs))))].filter((u) => !auditedSet.has(u)).slice(0, linkSample);
    const statuses = await mapLimit(links, 4, async (u) => {
      let res = await fetchFollow(fetcher, u, { method: 'HEAD' });
      if ([403, 405, 501, 0].includes(res.final.status)) res = await fetchFollow(fetcher, u);
      return { url: u, status: res.final.status };
    });
    const broken = statuses.filter((s) => s.status >= 400 || s.status === 0);
    report.site.linkSample = { checked: statuses.length, broken };
    if (broken.length) site.add('links.broken', 'high', `${broken.length} of ${statuses.length} sampled internal links are broken`, { detail: broken.slice(0, 6).map((b) => `${b.status || 'error'} ${b.url}`).join(', '), fix: 'Fix or remove the links, or 301-redirect the old URLs to the right pages.' });
    else if (statuses.length) site.pass('links.broken', `${statuses.length} sampled internal links all work`);
  }

  // 10. Estimated page weight of the start page
  if (!offline && weightSample > 0 && first.status === 200) {
    const p = checked[0].parsed;
    const base = p.base ? absolute(p.base, finalUrl) || finalUrl : finalUrl;
    const refs = [...p.scripts.map((s) => s.src), ...p.stylesheets.map((s) => s.href), ...p.images.map((i) => i.src), ...p.preloads.filter((x) => /preload/i.test(x.rel)).map((x) => x.href)]
      .filter((h) => h && !h.startsWith('data:')).map((h) => absolute(h, base)).filter((u) => u && /^https?:/.test(u));
    const unique = [...new Set(refs)];
    const sample = unique.slice(0, weightSample);
    const sizes = await mapLimit(sample, 6, async (u) => {
      const res = await fetcher.request(u, { maxBytes: 6 * 1024 * 1024 });
      return { url: u, status: res.status, bytes: res.bytes || 0 };
    });
    const total = (first.bytes || 0) + sizes.reduce((s, x) => s + x.bytes, 0);
    const mb = total / (1024 * 1024);
    report.site.pageWeight = { bytes: total, resourcesFound: unique.length, resourcesMeasured: sample.length, note: 'HTML plus scripts, stylesheets, images and preloads named in the HTML, as transferred. Excludes files loaded later by scripts or CSS (fonts, background images, lazy content).' };
    const fix = 'Compress and resize images, serve WebP or AVIF, remove unused JavaScript and CSS, and lazy-load below-the-fold media.';
    if (mb > 6) site.add('perf.page-weight', 'high', `Heavy page: about ${mb.toFixed(1)} MB transferred (estimate)`, { detail: report.site.pageWeight.note, fix });
    else if (mb > 3) site.add('perf.page-weight', 'medium', `Page weight about ${mb.toFixed(1)} MB (estimate)`, { detail: report.site.pageWeight.note, fix });
    else site.pass('perf.page-weight', `Page weight about ${(total / 1024).toFixed(0)} KB from ${sample.length} measured resources (estimate)`);
  }

  // 11. hreflang return links (start page)
  if (!offline && !quick) {
    const p = checked[0].parsed;
    const alternates = p.hreflang.map((h) => absolute(h.href, finalUrl)).filter((u) => u && !sameUrl(u, finalUrl) && /^https?:/.test(u)).slice(0, 5);
    const missing = [];
    for (const alt of [...new Set(alternates)]) {
      const got = await fetchFollow(fetcher, alt);
      const ap = parsePage(got.final.body || '', got.chain.at(-1).url);
      if (!ap.hreflang.some((h) => sameUrl(absolute(h.href, alt) || '', finalUrl))) missing.push(alt);
    }
    if (missing.length) site.add('intl.hreflang', 'medium', `${missing.length} hreflang alternate(s) do not link back`, { detail: missing.join(', '), fix: 'Every version must list all the others, including this page. Without return links the hreflang pair is ignored.' });
  }

  // 12. Duplicates across pages
  if (checked.length > 1) {
    for (const [field, id, label] of [['title', 'onpage.duplicate-title', 'title'], ['description', 'onpage.duplicate-description', 'meta description']]) {
      const groups = new Map();
      for (const c of checked) {
        const v = (c.page[field] || '').trim().toLowerCase();
        if (!v || c.page.status !== 200) continue;
        groups.set(v, [...(groups.get(v) || []), c.page.url]);
      }
      const dups = [...groups.values()].filter((g) => g.length > 1);
      if (dups.length) { site.add(id, 'medium', `${dups.reduce((s, g) => s + g.length, 0)} pages share the same ${label}`, { detail: dups.map((g) => g.join(' = ')).join('; '), fix: `Write a unique ${label} for each page that says what that page is about.` }); site.findings.at(-1).pages = dups.flat(); }
      else site.pass(id, `Every audited page has its own ${label}`);
    }
  }

  // 13. Merge, score, prioritise
  for (const f of site.findings) f.site = f.site ?? true;
  const allFindings = [...site.findings, ...checked.flatMap((c) => c.results.findings)];
  const allPasses = [...site.passes, ...checked.flatMap((c) => c.results.passes)];
  const findings = prioritise(merge(allFindings, (f) => `${f.id}|${f.severity}|${f.title.replace(/\d+/g, '#')}`));
  const passes = merge(allPasses, (p) => p.id + (p.pages.length ? '' : '|site'));
  const failedIds = new Set(findings.filter((f) => f.severity !== 'info').map((f) => f.id));
  const cleanPasses = passes.filter((p) => !failedIds.has(p.id) || p.pages.length === 0);
  const { areas, overall, capped } = score(findings, cleanPasses, checked.length);
  report.capped = capped;

  report.pages = checked.map((c) => ({ ...c.page, findings: c.results.findings.filter((f) => f.severity !== 'info').length }));
  report.overall = overall;
  report.areas = areas;
  report.findings = findings;
  report.passes = cleanPasses;
  report.limits = [...LIMITS];
  if (offline) report.limits.unshift('Local HTML mode: robots.txt, sitemaps, llms.txt, redirects, links and response tests were skipped.');
  report.scoring = 'Each area starts at 100 and loses points per finding: critical 35, high 18, medium 8, low 3, info 0. A page-level finding counts in full when it affects every audited page and half when it affects one. The overall score is the weighted average of the areas that were checked, capped at 40 while a critical crawl or indexing problem (an error status, noindex, a robots.txt block or a redirect failure) remains. It summarises this script\'s checks; it does not predict rankings or AI citations.';
  return report;
}

export { BOTS };
