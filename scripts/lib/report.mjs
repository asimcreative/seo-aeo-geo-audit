// Renders an audit result as Markdown: scores, a prioritised fix list, AI
// crawler access, details per area and what the audit cannot check.

import { AREAS } from './checks.mjs';

const esc = (s) => String(s ?? '').replace(/\|/g, '\\|').replace(/\r?\n/g, ' ');
const cut = (s, n = 220) => { const t = String(s ?? ''); return t.length > n ? `${t.slice(0, n - 3)}...` : t; };
const ICON = { critical: 'CRITICAL', high: 'HIGH', medium: 'MEDIUM', low: 'LOW', info: 'INFO' };

function bar(score) {
  if (score === null || score === undefined) return 'not checked';
  const full = Math.round(score / 10);
  return `${'#'.repeat(full)}${'.'.repeat(10 - full)} ${score}`;
}

function pagesLine(f, total) {
  if (!f.pages?.length || f.site) return '';
  if (total <= 1) return '';
  return f.pages.length === total ? ` (all ${total} pages)` : ` (${f.pages.length} of ${total} pages)`;
}

export function renderMarkdown(r, { top = 15 } = {}) {
  const host = new URL(r.input).host;
  const total = r.pages.length;
  const L = [];
  L.push(`# SEO, AEO and GEO audit: ${host}`, '');
  L.push(`Audited ${r.input} on ${r.auditedAt.slice(0, 10)} with seo-aeo-geo-audit ${r.version} (${r.mode} mode, ${total} page${total === 1 ? '' : 's'}).`, '');
  L.push(`**Overall score: ${r.overall ?? 'n/a'} / 100.** The score summarises this script's checks. It is not a ranking prediction and not a measure of AI citations.${r.capped ? ' It is capped at 40 because a critical crawl or indexing problem stops the page being found at all; fix that first.' : ''}`, '');

  L.push('## Scores by area', '', '| Area | Score | Open findings |', '| --- | --- | --- |');
  for (const [id, a] of Object.entries(r.areas)) L.push(`| ${a.label} | \`${bar(a.score)}\` | ${a.score === null ? '-' : a.findings} |`);
  L.push('');

  const actionable = r.findings.filter((f) => f.severity !== 'info');
  L.push('## Fix these first', '');
  if (!actionable.length) L.push('No problems found by these checks. Read "What this audit cannot check" before calling the site done.', '');
  actionable.slice(0, top).forEach((f, i) => {
    L.push(`${i + 1}. **${ICON[f.severity]}: ${f.title}**${pagesLine(f, total)}. ${f.fix}${f.skill ? ` Skill: \`${f.skill}\`.` : ''} \`${f.id}\``);
  });
  if (actionable.length > top) L.push('', `${actionable.length - top} more finding(s) are listed under "Details by area".`);
  L.push('');

  if (r.site.aiBots) {
    L.push('## AI crawler access', '', `What robots.txt allows for ${r.pages[0]?.url || r.input}. "Kind" is what the crawler owner says the token is for.`, '');
    L.push('| Crawler token | Owner | Kind | robots.txt | Rule |', '| --- | --- | --- | --- | --- |');
    for (const b of r.site.aiBots) L.push(`| ${b.token} | ${b.owner} | ${b.kind} | ${b.allowed ? 'allowed' : '**blocked**'} | ${b.rule ? `\`${esc(b.rule)}\`` : b.named ? 'named, no matching rule' : 'default (*) group'} |`);
    L.push('');
    if (r.site.botResponse) {
      L.push(`Server response to AI crawler user agents (sent from this machine, so a CDN may treat real crawlers differently): normal request ${r.site.botResponse.normalStatus}; ${r.site.botResponse.rows.map((x) => `${x.token} ${x.status || x.error}${x.challenge ? ' (challenge page)' : ''}`).join(', ')}.`, '');
    }
  }

  L.push('## Site files', '');
  const s = r.site;
  if (s.robots) L.push(`- robots.txt: HTTP ${s.robots.status || s.robots.error}${s.robots.groups !== undefined ? `, ${s.robots.groups} group(s), ${s.robots.sitemaps?.length || 0} Sitemap line(s)` : ''}.`);
  if (s.sitemap) L.push(`- Sitemap: ${s.sitemap.urls} URL(s) found; tried ${s.sitemap.tried.map((t) => `${t.url} (${t.status})`).join(', ')}.`);
  if (s.llmsTxt) L.push(`- llms.txt: HTTP ${s.llmsTxt.status}${s.llmsTxt.check ? `, ${s.llmsTxt.check.ok ? 'follows the llmstxt.org format' : 'format problems'} (${s.llmsTxt.check.sections} section(s), ${s.llmsTxt.check.links} link(s))` : ''}.`);
  if (s.alternateHost) L.push(`- ${s.alternateHost.host}: ${s.alternateHost.error ? `not reachable (${s.alternateHost.error})` : `HTTP ${s.alternateHost.status}, ends at ${s.alternateHost.finalUrl}`}.`);
  if (s.linkSample) L.push(`- Internal link sample: ${s.linkSample.checked} checked, ${s.linkSample.broken.length} broken.`);
  if (s.pageWeight) L.push(`- Estimated page weight: ${(s.pageWeight.bytes / 1024).toFixed(0)} KB from ${s.pageWeight.resourcesMeasured} of ${s.pageWeight.resourcesFound} resources named in the HTML. ${s.pageWeight.note}`);
  if (!s.robots) L.push('- Site files were not fetched in this mode.');
  L.push('');

  L.push('## Details by area', '');
  for (const [id, a] of Object.entries(AREAS)) {
    const fs = r.findings.filter((f) => f.area === id);
    const ps = r.passes.filter((p) => p.area === id);
    if (!fs.length && !ps.length) continue;
    L.push(`### ${a.label}: ${r.areas[id].score ?? 'n/a'}`, '');
    for (const f of fs) {
      L.push(`- **${ICON[f.severity]}** ${f.title}${pagesLine(f, total)}. \`${f.id}\``);
      if (f.detail) L.push(`  - Found: ${cut(f.detail, 400)}`);
      if (f.fix) L.push(`  - Fix: ${f.fix}`);
      if (f.pages?.length && total > 1 && !f.site && f.pages.length < total) L.push(`  - Pages: ${f.pages.slice(0, 5).join(', ')}${f.pages.length > 5 ? ', ...' : ''}`);
    }
    for (const p of ps) L.push(`- PASS: ${p.title}${p.pages.length > 1 ? ` (${p.pages.length} pages)` : ''}`);
    L.push('');
  }

  L.push('## Pages audited', '', '| URL | Status | Title chars | Description chars | Words | JSON-LD types | Findings |', '| --- | --- | --- | --- | --- | --- | --- |');
  for (const p of r.pages) L.push(`| ${esc(p.url)} | ${p.status} | ${p.titleLength} | ${p.descriptionLength} | ${p.words} | ${esc(p.jsonldTypes.join(', ') || '-')} | ${p.findings} |`);
  L.push('');

  L.push('## What this audit cannot check', '');
  for (const l of r.limits) L.push(`- ${l}`);
  L.push('', `How the score works: ${r.scoring}`, '');
  return L.join('\n');
}
