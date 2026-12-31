// robots.txt parsing and matching (RFC 9309). Adapted from the author's
// sitemap-generator-cli (MIT).
// - Groups are built from consecutive User-agent lines.
// - The group whose user-agent equals the product token wins (groups with the
//   same token merge). Otherwise the "*" group applies.
// - Allow/Disallow support "*" and a trailing "$". Longest match wins; on a tie, Allow wins.

const MAX_BYTES = 512 * 1024;

const escapeRe = (t) => t.replace(/[.+?^${}()|[\]\\]/g, '\\$&');

function compile(path) {
  let p = path;
  let anchored = false;
  if (p.endsWith('$')) { anchored = true; p = p.slice(0, -1); }
  return new RegExp(`^${p.split('*').map(escapeRe).join('.*')}${anchored ? '$' : ''}`);
}

function encodePath(path) {
  return path.replace(/[^\x21-\x7e]/g, (ch) => encodeURIComponent(ch)).replace(/%[0-9a-f]{2}/gi, (m) => m.toUpperCase());
}

export function parseRobots(text) {
  const groups = [];
  const sitemaps = [];
  const unknown = [];
  let current = null;
  let collecting = false;
  const body = String(text ?? '').slice(0, MAX_BYTES).replace(/^\uFEFF/, '');
  let lineNo = 0;
  for (const rawLine of body.split(/\r\n|\r|\n/)) {
    lineNo++;
    const line = rawLine.replace(/#.*$/, '').trim();
    if (!line) continue;
    const colon = line.indexOf(':');
    if (colon === -1) { unknown.push({ line: lineNo, text: line }); continue; }
    const field = line.slice(0, colon).trim().toLowerCase();
    const value = line.slice(colon + 1).trim();
    if (field === 'user-agent') {
      if (!collecting || !current) { current = { agents: [], rules: [], crawlDelay: null }; groups.push(current); }
      current.agents.push(value.toLowerCase());
      collecting = true;
      continue;
    }
    if (field === 'sitemap') { if (value) sitemaps.push(value); continue; }
    collecting = false;
    if (field === 'allow' || field === 'disallow') {
      if (!current) { unknown.push({ line: lineNo, text: line, reason: 'rule before any User-agent line' }); continue; }
      if (value === '') continue;
      const path = encodePath(value);
      current.rules.push({ allow: field === 'allow', path, regex: compile(path) });
    } else if (field === 'crawl-delay') {
      if (current) { const s = Number(value); if (Number.isFinite(s) && s >= 0) current.crawlDelay = s; }
    } else if (!['host', 'clean-param', 'request-rate', 'visit-time', 'noindex', 'content-signal'].includes(field)) {
      unknown.push({ line: lineNo, text: line });
    }
  }
  return { groups, sitemaps, unknown };
}

export class RobotsTxt {
  constructor(text = '') {
    Object.assign(this, parseRobots(text));
  }

  /** The groups that apply to a product token, and whether the token is named explicitly. */
  groupFor(token) {
    const t = String(token || '').toLowerCase();
    const own = this.groups.filter((g) => g.agents.includes(t));
    const chosen = own.length ? own : this.groups.filter((g) => g.agents.includes('*'));
    return { rules: chosen.flatMap((g) => g.rules), named: own.length > 0, crawlDelay: chosen.map((g) => g.crawlDelay).find((d) => d !== null) ?? null };
  }

  /** Returns { allowed, named, rule } for a URL and a product token. */
  check(url, token) {
    let parsed;
    try { parsed = new URL(url); } catch { return { allowed: true, named: false, rule: null }; }
    if (parsed.pathname === '/robots.txt') return { allowed: true, named: false, rule: null };
    const target = encodePath(parsed.pathname + parsed.search);
    const { rules, named } = this.groupFor(token);
    let best = null;
    for (const r of rules) {
      if (!r.regex.test(target)) continue;
      if (!best || r.path.length > best.path.length || (r.path.length === best.path.length && r.allow && !best.allow)) best = r;
    }
    return { allowed: best ? best.allow : true, named, rule: best ? `${best.allow ? 'Allow' : 'Disallow'}: ${best.path}` : null };
  }

  isAllowed(url, token) {
    return this.check(url, token).allowed;
  }
}
