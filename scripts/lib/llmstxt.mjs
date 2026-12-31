// llms.txt checks, following the proposal at https://llmstxt.org/ (read 2026-12-31).
// The H1 is the only required part. A blockquote summary and H2 sections with
// markdown link lists are what make the file useful. No major search engine
// documents using llms.txt, so the audit treats it as optional and low priority.

export function checkLlmsTxt(text) {
  const out = { ok: false, problems: [], h1: null, summary: null, sections: [], links: 0, bytes: 0 };
  const body = String(text ?? '').replace(/^\uFEFF/, '');
  out.bytes = Buffer.byteLength(body);
  if (/^\s*(<!doctype html|<html[\s>])/i.test(body)) {
    out.problems.push('The server returned an HTML page, not a text file (often a single-page app fallback or a soft 404).');
    return out;
  }
  const lines = body.split(/\r?\n/);
  const first = lines.findIndex((l) => l.trim() !== '');
  if (first === -1) { out.problems.push('The file is empty.'); return out; }
  const h1 = /^#\s+(.+)/.exec(lines[first].trim());
  if (!h1) out.problems.push('The first line is not an H1 ("# Site name"). The H1 is the one required part.');
  else out.h1 = h1[1].trim();
  const quote = lines.slice(first + 1).find((l) => l.trim() !== '');
  if (quote && /^>\s?/.test(quote.trim())) out.summary = quote.trim().replace(/^>\s?/, '');
  else out.problems.push('No blockquote summary ("> one or two sentences") right after the H1.');
  let current = null;
  for (const line of lines) {
    const h2 = /^##\s+(.+)/.exec(line.trim());
    if (h2) { current = { name: h2[1].trim(), links: 0 }; out.sections.push(current); continue; }
    const links = [...line.matchAll(/\[([^\]]+)\]\(([^)\s]+)\)/g)];
    out.links += links.length;
    if (current && /^\s*[-*]\s+\[/.test(line)) current.links++;
  }
  if (!out.sections.length) out.problems.push('No H2 sections with link lists ("## Docs" then "- [Page](url): note").');
  if (out.links === 0) out.problems.push('No markdown links to pages.');
  const empty = out.sections.filter((s) => s.links === 0).map((s) => s.name);
  if (empty.length && out.sections.length) out.problems.push(`Sections without a link list: ${empty.join(', ')}.`);
  out.ok = Boolean(out.h1) && out.problems.length === 0;
  return out;
}

/** Drafts an llms.txt from site facts and a list of { url, title, description } pages. */
export function draftLlmsTxt({ name, summary, pages, sections }) {
  const lines = [`# ${name || 'Site name'}`, '', `> ${summary || 'One or two plain sentences on what this site is and who it is for.'}`, ''];
  lines.push('<!-- Drafted by seo-aeo-geo-audit. Check every line: remove private or thin pages, fix titles, add notes a reader needs. -->', '');
  const groups = sections || { Pages: pages };
  for (const [section, list] of Object.entries(groups)) {
    if (!list?.length) continue;
    lines.push(`## ${section}`, '');
    for (const p of list) lines.push(`- [${(p.title || p.url).replace(/[[\]]/g, '')}](${p.url})${p.description ? `: ${p.description}` : ''}`);
    lines.push('');
  }
  return lines.join('\n').replace(/\n{3,}/g, '\n\n').trimEnd() + '\n';
}
