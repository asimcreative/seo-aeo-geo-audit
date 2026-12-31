#!/usr/bin/env node
// Rebuilds the skill lists in README.md, index.html and llms.txt, and sitemap.xml,
// from skills/*/SKILL.md. Usage: node scripts/build-docs.mjs [--check]
import { readFileSync, readdirSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://asimcreative.github.io/seo-aeo-geo-audit/';
const REPO = 'https://github.com/asimcreative/seo-aeo-geo-audit';
const check = process.argv.includes('--check');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function loadSkills() {
  return readdirSync(join(root, 'skills')).filter((d) => existsSync(join(root, 'skills', d, 'SKILL.md'))).sort().map((name) => {
    const text = readFileSync(join(root, 'skills', name, 'SKILL.md'), 'utf8');
    const description = /^description:\s*(.+)$/m.exec(text)[1].trim();
    const title = /^# (.+)$/m.exec(text.replace(/^---[\s\S]*?\n---/, ''))[1].trim();
    const summary = description.split(/\s+Use (?:when|for|before|after|if|this)\b/)[0].trim();
    return { name, title, description, summary };
  });
}

function replaceBlock(text, start, end, inner) {
  const a = text.indexOf(start);
  const b = text.indexOf(end);
  if (a === -1 || b === -1) throw new Error(`markers ${start} ... ${end} not found`);
  return `${text.slice(0, a + start.length)}\n${inner}\n${text.slice(b)}`;
}

const skills = loadSkills();
const outputs = {};

const readme = readFileSync(join(root, 'README.md'), 'utf8');
const rows = ['| Skill | What it covers |', '| --- | --- |', ...skills.map((s) => `| [${s.name}](skills/${s.name}/SKILL.md) | ${s.summary.replace(/\|/g, '\\|')} |`)].join('\n');
outputs['README.md'] = replaceBlock(readme, '<!-- skills:start -->', '<!-- skills:end -->', rows).replace(/All \d+ skills/g, `All ${skills.length} skills`).replace(/skills-\d+-/g, `skills-${skills.length}-`).replace(/Skills: \d+/g, `Skills: ${skills.length}`);

const html = readFileSync(join(root, 'index.html'), 'utf8');
const cards = skills.map((s) => `<article class="card" data-text="${esc(`${s.name} ${s.title} ${s.description}`.toLowerCase())}"><h3><a href="${REPO}/blob/main/skills/${s.name}/SKILL.md">${esc(s.title)}</a></h3><div class="name">${s.name}</div><p>${esc(s.summary)}</p></article>`).join('\n');
outputs['index.html'] = replaceBlock(html, '<!-- skills:start -->', '<!-- skills:end -->', cards).replace(/All \d+ skills/g, `All ${skills.length} skills`).replace(/\b\d+ skills\b/g, `${skills.length} skills`);

const llms = readFileSync(join(root, 'llms.txt'), 'utf8');
const list = skills.map((s) => `- [${s.title}](${REPO}/blob/main/skills/${s.name}/SKILL.md): ${s.summary}`).join('\n');
outputs['llms.txt'] = replaceBlock(llms, '## Skills', '## Optional reading', `\n${list}\n`);

outputs['sitemap.xml'] = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${SITE}</loc></url>\n</urlset>\n`;

let stale = 0;
for (const [file, content] of Object.entries(outputs)) {
  const path = join(root, file);
  const current = existsSync(path) ? readFileSync(path, 'utf8') : '';
  if (current === content) continue;
  if (check) { console.error(`${file} is out of date; run node scripts/build-docs.mjs`); stale++; }
  else { writeFileSync(path, content); console.log(`updated ${file}`); }
}
if (check && stale) process.exit(1);
if (check) console.log(`build-docs: ${skills.length} skills, docs up to date`);
