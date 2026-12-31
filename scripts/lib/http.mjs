// Small HTTP client on node:http and node:https (Node 18+, no dependencies).
// It follows redirects by hand so the audit can report every hop, measures
// time to first byte and bytes on the wire, decodes gzip, deflate and brotli,
// and can pin a host name to an IP address (like curl --resolve).

import http from 'node:http';
import https from 'node:https';
import dns from 'node:dns';
import zlib from 'node:zlib';

export const VERSION = '1.0.0';
export const DEFAULT_UA = `Mozilla/5.0 (compatible; seo-aeo-geo-audit/${VERSION}; +https://github.com/asimcreative/seo-aeo-geo-audit)`;

const MAX_BYTES = 8 * 1024 * 1024;

function decode(buffer, encoding) {
  const enc = String(encoding || '').toLowerCase().trim();
  try {
    if (enc === 'gzip' || enc === 'x-gzip') return zlib.gunzipSync(buffer);
    if (enc === 'deflate') {
      try { return zlib.inflateSync(buffer); } catch { return zlib.inflateRawSync(buffer); }
    }
    if (enc === 'br') return zlib.brotliDecompressSync(buffer);
  } catch {
    return buffer;
  }
  return buffer;
}

/**
 * Creates a fetcher. Every audit function takes a fetcher, so tests can pass a
 * fake one and never touch the network.
 *   resolve: { 'example.com': '203.0.113.5' }
 */
export function createFetcher({ userAgent = DEFAULT_UA, timeout = 15000, resolve = {} } = {}) {
  const pins = Object.fromEntries(Object.entries(resolve).map(([h, ip]) => [h.toLowerCase(), ip]));

  function lookup(hostname, options, callback) {
    const ip = pins[String(hostname).toLowerCase()];
    if (!ip) return dns.lookup(hostname, options, callback);
    const family = ip.includes(':') ? 6 : 4;
    if (options && options.all) return callback(null, [{ address: ip, family }]);
    return callback(null, ip, family);
  }

  /** One request, no redirect following. Resolves { url, status, headers, body, bytes, ttfbMs, timeMs } */
  function request(url, { method = 'GET', headers = {}, maxBytes = MAX_BYTES, ua } = {}) {
    return new Promise((resolvePromise) => {
      let parsed;
      try {
        parsed = new URL(url);
      } catch {
        resolvePromise({ url, status: 0, error: 'invalid URL', headers: {}, body: '', bytes: 0 });
        return;
      }
      const lib = parsed.protocol === 'http:' ? http : https;
      const started = Date.now();
      let ttfb = null;
      const req = lib.request(parsed, {
        method,
        lookup,
        headers: {
          'user-agent': ua || userAgent,
          accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,text/plain;q=0.8,*/*;q=0.5',
          'accept-encoding': 'gzip, deflate, br',
          'accept-language': 'en',
          ...headers,
        },
        timeout,
      }, (res) => {
        ttfb = Date.now() - started;
        const chunks = [];
        let bytes = 0;
        let truncated = false;
        res.on('data', (chunk) => {
          bytes += chunk.length;
          if (bytes <= maxBytes) chunks.push(chunk);
          else if (!truncated) { truncated = true; res.destroy(); }
        });
        const finish = () => {
          const raw = Buffer.concat(chunks);
          const decoded = method === 'HEAD' ? Buffer.alloc(0) : decode(raw, res.headers['content-encoding']);
          resolvePromise({
            url,
            status: res.statusCode || 0,
            headers: res.headers,
            body: decoded.toString('utf8'),
            buffer: decoded,
            bytes,
            decodedBytes: decoded.length,
            truncated,
            ttfbMs: ttfb,
            timeMs: Date.now() - started,
          });
        };
        res.on('end', finish);
        res.on('close', () => { if (truncated) finish(); });
        res.on('error', (err) => resolvePromise({ url, status: 0, error: err.message, headers: {}, body: '', bytes }));
      });
      req.on('timeout', () => req.destroy(new Error(`timed out after ${timeout} ms`)));
      req.on('error', (err) => resolvePromise({ url, status: 0, error: err.code || err.message, headers: {}, body: '', bytes: 0, timeMs: Date.now() - started }));
      req.end();
    });
  }

  return { request, userAgent };
}

/** Follows up to `max` redirects. Resolves { chain: [{url,status,location}], final } */
export async function fetchFollow(fetcher, url, { max = 10, method = 'GET', ua } = {}) {
  const chain = [];
  let current = url;
  const seen = new Set();
  for (let i = 0; i <= max; i++) {
    const res = await fetcher.request(current, { method, ua });
    const location = res.headers?.location;
    chain.push({ url: current, status: res.status, location: location || null, error: res.error || null });
    if (res.status >= 300 && res.status < 400 && location) {
      let next;
      try { next = new URL(location, current).href; } catch { return { chain, final: res, error: 'bad Location header' }; }
      if (seen.has(next)) return { chain, final: res, error: 'redirect loop' };
      seen.add(current);
      current = next;
      continue;
    }
    return { chain, final: res };
  }
  return { chain, final: chain.at(-1), error: `more than ${max} redirects` };
}

/** Runs async jobs with a concurrency limit. */
export async function mapLimit(items, limit, fn) {
  const out = new Array(items.length);
  let next = 0;
  async function worker() {
    while (next < items.length) {
      const i = next++;
      out[i] = await fn(items[i], i);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return out;
}

/** True when a response body looks like an HTML page (an SPA fallback, a 404 page, a challenge). */
export function looksLikeHtml(res) {
  const type = String(res.headers?.['content-type'] || '').toLowerCase();
  if (type.includes('text/html')) return true;
  return /^\s*(<!doctype html|<html[\s>])/i.test(res.body || '');
}
