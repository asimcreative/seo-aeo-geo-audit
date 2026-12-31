// XML sitemap parsing (https://www.sitemaps.org/protocol.html).

import zlib from 'node:zlib';
import { decodeEntities } from './html.mjs';

export const LIMITS = { urls: 50000, bytes: 50 * 1024 * 1024 };

/** Parses a sitemap or sitemap index. Returns { kind, locs, lastmods, problems } */
export function parseSitemap(text) {
  const out = { kind: null, locs: [], lastmods: 0, badLastmods: 0, problems: [] };
  let body = String(text ?? '');
  if (/^\s*(<!doctype html|<html[\s>])/i.test(body)) {
    out.problems.push('The server returned an HTML page, not XML (often a single-page app fallback or a soft 404).');
    return out;
  }
  body = body.replace(/^\uFEFF/, '');
  if (/<sitemapindex[\s>]/i.test(body)) out.kind = 'index';
  else if (/<urlset[\s>]/i.test(body)) out.kind = 'urlset';
  else if (/^\s*https?:\/\//.test(body)) {
    out.kind = 'text';
    out.locs = body.split(/\r?\n/).map((l) => l.trim()).filter((l) => /^https?:\/\//.test(l));
    return out;
  } else {
    out.problems.push('No <urlset> or <sitemapindex> root element.');
    return out;
  }
  if (!/xmlns\s*=\s*["']https?:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9["']/i.test(body)) out.problems.push('The sitemaps.org namespace (xmlns="http://www.sitemaps.org/schemas/sitemap/0.9") is missing.');
  for (const m of body.matchAll(/<loc>\s*(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?\s*<\/loc>/gi)) out.locs.push(decodeEntities(m[1].trim()));
  for (const m of body.matchAll(/<lastmod>\s*([^<]*?)\s*<\/lastmod>/gi)) {
    out.lastmods++;
    if (!/^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2}))?$/.test(m[1])) out.badLastmods++;
  }
  if (!out.locs.length) out.problems.push('The sitemap lists no URLs.');
  if (out.locs.length > LIMITS.urls) out.problems.push(`It lists ${out.locs.length} URLs; the protocol allows ${LIMITS.urls} per file.`);
  if (Buffer.byteLength(body) > LIMITS.bytes) out.problems.push('It is larger than 50 MB uncompressed, the protocol limit.');
  if (out.badLastmods) out.problems.push(`${out.badLastmods} <lastmod> values are not W3C datetime (YYYY-MM-DD or full timestamp).`);
  return out;
}

/** Gunzips a sitemap body (sitemap.xml.gz) when the server sent gzip bytes without Content-Encoding. */
export function maybeGunzip(res) {
  if (!res.buffer || res.buffer[0] !== 0x1f || res.buffer[1] !== 0x8b) return res.body;
  try { return zlib.gunzipSync(res.buffer).toString('utf8'); } catch { return res.body; }
}
