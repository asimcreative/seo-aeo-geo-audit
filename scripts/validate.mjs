#!/usr/bin/env node
// Validates the plugin: manifests, every SKILL.md, commands, agents, script
// references, README, site files and writing rules. Exits 1 on any problem.
// Usage: node scripts/validate.mjs

import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkLlmsTxt } from './lib/llmstxt.mjs';
import { parseSitemap } from './lib/sitemap.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const errors = [];
const fail = (where, msg) => errors.push(`${where}: ${msg}`);
const read = (p) => readFileSync(join(root, p), 'utf8');
const KEBAB = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const FILLER = /\b(leverage|utili[sz]e|seamless(ly)?|delve|cutting-edge|game-?changer|best-in-class|supercharge|elevate your|unlock the|in today's|it'?s important to note|world-class|revolutioni[sz]e)\b/i;
const PRIVATE = /(AppData|C:\\Users|\/c\/Users|scratchpad|laragon)/i;
const AUTHORSHIP = /\b(generated|written|created|authored) (by|with) (an? )?(ai|claude|chatgpt|gpt|copilot|gemini|llm)\b|co-authored-by/i;

function json(path) {
  try { return JSON.parse(read(path)); } catch (e) { fail(path, `invalid JSON: ${e.message}`); return null; }
}

/** Minimal frontmatter reader: "key: value" lines between --- fences. */
export function frontmatter(text) {
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(text);
  if (!m) return { error: 'no frontmatter block' };
  const meta = {};
  for (const line of m[1].split(/\r?\n/)) {
    if (!line.trim()) continue;
    const i = line.indexOf(':');
    if (i < 1 || /^\s/.test(line)) return { error: `frontmatter line is not "key: value": ${line}` };
    const key = line.slice(0, i).trim();
    if (key in meta) return { error: `duplicate key ${key}` };
    meta[key] = line.slice(i + 1).trim().replace(/^(["'])(.*)\1$/, '$2');
  }
  return { meta, body: m[2] };
}

function writingRules(where, text, { markdown = true } = {}) {
  if (text.includes('\r')) fail(where, 'uses CRLF line endings');
  if (text.includes('\u2014')) fail(where, 'uses an em dash');
  const filler = FILLER.exec(text);
  if (filler) fail(where, `filler wording "${filler[0]}"`);
  if (PRIVATE.test(text)) fail(where, 'contains a local path');
  if (AUTHORSHIP.test(text)) fail(where, 'mentions AI authorship');
  if (!markdown) return;
  // One line per paragraph: two consecutive prose lines outside code blocks mean a hard wrap.
  let inCode = false;
  let prev = null;
  const fmEnd = text.startsWith('---\n') ? text.indexOf('\n---', 4) + 4 : 0;
  const offset = text.slice(0, fmEnd).split('\n').length - 1;
  text.slice(fmEnd).split('\n').forEach((line, j) => {
    const i = j + offset;
    if (/^\s*(```|~~~)/.test(line)) { inCode = !inCode; prev = null; return; }
    if (inCode) return;
    const prose = line.trim() !== '' && !/^\s*([-*+] |\d+\. |#|\||>|<|---|- \[|\s{2,})/.test(line) && !/^\s/.test(line);
    if (prose && prev) fail(where, `line ${i + 1} continues the previous paragraph (hard wrap); keep one line per paragraph`);
    prev = prose ? line : null;
  });
}

// 1. Manifests
const plugin = json('.claude-plugin/plugin.json');
const market = json('.claude-plugin/marketplace.json');
const PLUGIN_KEYS = ['$schema', 'name', 'displayName', 'version', 'description', 'author', 'homepage', 'repository', 'license', 'keywords', 'metadata', 'icon', 'documentationUrl', 'supportUrl', 'privacyPolicyUrl', 'termsOfServiceUrl', 'defaultEnabled', 'dependencies', 'network', 'userConfig', 'channels', 'skills', 'commands', 'agents', 'hooks', 'mcpServers', 'lspServers', 'outputStyles', 'workflows', 'experimental'];
if (plugin) {
  if (!KEBAB.test(plugin.name || '')) fail('plugin.json', 'name must be kebab-case');
  if (/^(claude|anthropic|anthropics|cc-plugin)-/.test(plugin.name) || /\b(claude|anthropic)\b/.test(plugin.name.replace(/-/g, ' '))) fail('plugin.json', 'name reads as an official plugin name');
  for (const k of Object.keys(plugin)) if (!PLUGIN_KEYS.includes(k)) fail('plugin.json', `unknown top-level field "${k}"`);
  if (!/^\d+\.\d+\.\d+/.test(plugin.version || '')) fail('plugin.json', 'version should be semver');
  if (!plugin.description) fail('plugin.json', 'description missing');
  if (!plugin.author?.name) fail('plugin.json', 'author.name missing');
  try { new URL(plugin.homepage); } catch { fail('plugin.json', 'homepage must be a URL'); }
  for (const key of ['skills', 'commands', 'agents', 'hooks']) if (plugin[key]) fail('plugin.json', `${key} is set; this plugin uses the default folders`);
}
if (market) {
  if (!/^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(market.name || '') || market.name.includes('..')) fail('marketplace.json', 'invalid name');
  if (!market.owner?.name) fail('marketplace.json', 'owner.name missing');
  if (!market.description) fail('marketplace.json', 'description missing');
  if (!Array.isArray(market.plugins) || !market.plugins.length) fail('marketplace.json', 'plugins must be a non-empty array');
  for (const [i, p] of (market.plugins || []).entries()) {
    if (!p.name || !p.source) fail('marketplace.json', `plugins[${i}] needs name and source`);
    if (typeof p.source === 'string' && (!p.source.startsWith('./') || p.source.includes('..'))) fail('marketplace.json', `plugins[${i}].source must start with ./ and not contain ..`);
    if (typeof p.source === 'string' && !existsSync(join(root, p.source, '.claude-plugin', 'plugin.json'))) fail('marketplace.json', `plugins[${i}].source has no .claude-plugin/plugin.json`);
    if (plugin && p.name !== plugin.name) fail('marketplace.json', `plugins[${i}].name "${p.name}" differs from plugin.json name "${plugin.name}"`);
    if (p.version) fail('marketplace.json', `plugins[${i}].version duplicates plugin.json version`);
  }
}
if (existsSync(join(root, 'CLAUDE.md'))) fail('CLAUDE.md', 'a CLAUDE.md at the plugin root is not loaded; put instructions in a skill');

// 2. Skills
const SKILL_SECTIONS = ['When to use', 'When not to use', 'Steps', 'Checklist', 'Example', 'Verify', 'Limits'];
const skillDirs = readdirSync(join(root, 'skills')).filter((d) => statSync(join(root, 'skills', d)).isDirectory()).sort();
const skillSet = new Set(skillDirs);
if (skillDirs.length < 20 || skillDirs.length > 30) fail('skills', `${skillDirs.length} skills; expected 20 to 30`);
const scriptFiles = new Set(readdirSync(join(root, 'scripts')).filter((f) => f.endsWith('.mjs')));
const scriptText = Object.fromEntries([...scriptFiles].map((f) => [f, read(`scripts/${f}`)]));

function checkScriptRefs(where, text) {
  for (const m of text.matchAll(/scripts\/([a-z0-9-]+\.mjs)([^`\n]*)/g)) {
    const [, file, rest] = m;
    if (!scriptFiles.has(file)) { fail(where, `refers to scripts/${file}, which does not exist`); continue; }
    for (const flag of rest.matchAll(/--([a-z][a-z-]*)/g)) {
      if (!scriptText[file].includes(`--${flag[1]}`) && !(flag[1].startsWith('no-') && scriptText[file].includes(`'${flag[1].slice(3)}'`))) fail(where, `scripts/${file} has no --${flag[1]} option`);
    }
  }
}

for (const dir of skillDirs) {
  const where = `skills/${dir}/SKILL.md`;
  const path = join(root, 'skills', dir, 'SKILL.md');
  if (!existsSync(path)) { fail(where, 'missing'); continue; }
  const text = readFileSync(path, 'utf8');
  const fm = frontmatter(text);
  if (fm.error) { fail(where, fm.error); continue; }
  const { meta, body } = fm;
  for (const k of Object.keys(meta)) if (!['name', 'description', 'license'].includes(k)) fail(where, `frontmatter key "${k}" is not allowed (name, description, license)`);
  if (meta.name !== dir) fail(where, `name "${meta.name}" must match the folder name`);
  if (!KEBAB.test(dir) || dir.length > 64) fail(where, 'folder name must be kebab-case, 64 characters at most');
  const d = meta.description || '';
  if (d.length < 150 || d.length > 1024) fail(where, `description has ${d.length} characters (150 to 1024)`);
  if (!/\bUse (when|for|before|after|if|this)\b/.test(d)) fail(where, 'description must say when to use it ("Use when ...")');
  if (/[<>]/.test(d)) fail(where, 'description must not contain angle brackets');
  if (/: /.test(d)) fail(where, 'description contains ": ", which breaks simple YAML readers');
  if (meta.license !== 'MIT') fail(where, 'license must be MIT');
  const lines = body.trim().split('\n').length;
  if (lines < 60 || lines > 260) fail(where, `body has ${lines} lines (60 to 260)`);
  if (!/^# .+/m.test(body)) fail(where, 'needs an H1 title');
  const h2 = [...body.matchAll(/^## (.+)$/gm)].map((m) => m[1].trim());
  let last = -1;
  for (const s of SKILL_SECTIONS) {
    const at = h2.indexOf(s);
    if (at === -1) fail(where, `missing section "## ${s}"`);
    else if (at < last) fail(where, `section "## ${s}" is out of order`);
    else last = at;
  }
  const notUse = /## When not to use\n([\s\S]*?)\n## /.exec(body)?.[1] || '';
  for (const m of notUse.matchAll(/`([a-z0-9]+(?:-[a-z0-9]+)+)`/g)) if (!skillSet.has(m[1]) && !/^(max-|data-|x-)/.test(m[1])) fail(where, `"When not to use" names \`${m[1]}\`, which is not a skill here`);
  writingRules(where, text);
  checkScriptRefs(where, text);
}

// 3. Commands and agents
const commands = readdirSync(join(root, 'commands')).filter((f) => f.endsWith('.md'));
if (commands.length < 5) fail('commands', 'expected at least 5 commands');
for (const f of commands) {
  const where = `commands/${f}`;
  const text = read(where);
  const fm = frontmatter(text);
  if (fm.error) { fail(where, fm.error); continue; }
  for (const k of Object.keys(fm.meta)) if (!['description', 'argument-hint', 'allowed-tools', 'model', 'disable-model-invocation'].includes(k)) fail(where, `unexpected frontmatter key "${k}"`);
  if (!fm.meta.description) fail(where, 'description missing');
  if (!fm.meta['argument-hint']) fail(where, 'argument-hint missing');
  if (!/\$ARGUMENTS/.test(fm.body)) fail(where, 'body never uses $ARGUMENTS');
  for (const m of fm.body.matchAll(/`([a-z0-9]+(?:-[a-z0-9]+)+)` skill/g)) if (!skillSet.has(m[1])) fail(where, `refers to skill ${m[1]}, which does not exist`);
  for (const m of fm.body.matchAll(/seo-aeo-geo-audit:([a-z-]+)/g)) if (!existsSync(join(root, 'agents', `${m[1]}.md`)) && !existsSync(join(root, 'commands', `${m[1]}.md`))) fail(where, `refers to seo-aeo-geo-audit:${m[1]}, which is not an agent or command`);
  writingRules(where, text, { markdown: false });
  checkScriptRefs(where, text);
}
const AGENT_KEYS = ['name', 'description', 'model', 'effort', 'maxTurns', 'autoCompactWindow', 'tools', 'disallowedTools', 'skills', 'memory', 'background', 'omitClaudeMd', 'isolation', 'color'];
for (const f of readdirSync(join(root, 'agents')).filter((x) => x.endsWith('.md'))) {
  const where = `agents/${f}`;
  const fm = frontmatter(read(where));
  if (fm.error) { fail(where, fm.error); continue; }
  for (const k of Object.keys(fm.meta)) if (!AGENT_KEYS.includes(k)) fail(where, `frontmatter key "${k}" is not supported in plugin agents`);
  if (fm.meta.name !== f.replace(/\.md$/, '')) fail(where, 'name must match the file name');
  if (!fm.meta.description || fm.meta.description.length < 60) fail(where, 'description must say what it does and when to use it');
  if (!fm.meta.tools) fail(where, 'tools should be listed');
  for (const m of fm.body.matchAll(/`([a-z0-9]+(?:-[a-z0-9]+)+)`/g)) if (/(-seo|-txt|-audit|-blocks|-eeat|-howto|-crawlers|-codes|-tags|-international|-vitals|-consistency|-citations|-indexing|-sitemaps|-headings|-type)$/.test(m[1]) && !skillSet.has(m[1])) fail(where, `refers to skill ${m[1]}, which does not exist`);
  writingRules(where, read(where), { markdown: false });
}

// 4. README, site files, other docs
const readme = read('README.md');
writingRules('README.md', readme);
for (const dir of skillDirs) if (!readme.includes(`skills/${dir}/SKILL.md`)) fail('README.md', `does not list skill ${dir}`);
const count = /(\d+) skills/.exec(readme);
if (!count || Number(count[1]) !== skillDirs.length) fail('README.md', `skill count should be ${skillDirs.length}`);
for (const c of commands) if (!readme.includes(`/seo-aeo-geo-audit:${c.replace(/\.md$/, '')}`)) fail('README.md', `does not document /seo-aeo-geo-audit:${c.replace(/\.md$/, '')}`);
if (plugin && market && !readme.includes(`/plugin install ${plugin.name}@${market.name}`)) fail('README.md', 'install line does not match plugin and marketplace names');
for (const f of ['CHANGELOG.md', 'CONTRIBUTING.md']) writingRules(f, read(f));
if (!/MIT License/.test(read('LICENSE'))) fail('LICENSE', 'not the MIT license');
const llms = checkLlmsTxt(read('llms.txt'));
if (!llms.ok) fail('llms.txt', llms.problems.join(' '));
const sm = parseSitemap(read('sitemap.xml'));
if (sm.problems.length) fail('sitemap.xml', sm.problems.join(' '));
const html = read('index.html');
for (const dir of skillDirs) if (!html.includes(dir)) fail('index.html', `does not mention skill ${dir}`);
if (html.includes('\u2014')) fail('index.html', 'uses an em dash');
for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) { try { JSON.parse(m[1]); } catch (e) { fail('index.html', `JSON-LD does not parse: ${e.message}`); } }
const pkg = json('package.json');
if (pkg && plugin && pkg.version !== plugin.version) fail('package.json', `version ${pkg.version} differs from plugin.json ${plugin.version}`);

// 5. Examples: every saved report must parse and have its Markdown twin.
if (existsSync(join(root, 'examples'))) {
  for (const d of readdirSync(join(root, 'examples')).filter((x) => statSync(join(root, 'examples', x)).isDirectory())) {
    const j = `examples/${d}/report.json`;
    if (!existsSync(join(root, j)) || !existsSync(join(root, `examples/${d}/report.md`))) { fail(`examples/${d}`, 'needs report.json and report.md'); continue; }
    const r = json(j);
    if (r && (typeof r.overall !== 'number' || !Array.isArray(r.findings))) fail(j, 'is not an audit report');
  }
}

if (errors.length) {
  console.error(errors.map((e) => `  - ${e}`).join('\n'));
  console.error(`validate: ${errors.length} problem(s)`);
  process.exit(1);
}
console.log(`validate: plugin.json, marketplace.json, ${skillDirs.length} skills, ${commands.length} commands, ${readdirSync(join(root, 'agents')).length} agents, README and site files OK`);
