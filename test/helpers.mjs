import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
export const fixture = (name) => readFileSync(join(here, 'fixtures', name), 'utf8');

/**
 * A fetcher that never touches the network. `routes` maps a URL to a response
 * object { status, headers, body } or a function (opts) => response.
 */
export function fakeFetcher(routes) {
  const calls = [];
  return {
    calls,
    userAgent: 'test',
    async request(url, opts = {}) {
      calls.push({ url, ...opts });
      let route = routes[url];
      if (typeof route === 'function') route = route(opts);
      if (!route) return { url, status: 404, headers: { 'content-type': 'text/html' }, body: '<html><body>Not found</body></html>', bytes: 40, decodedBytes: 40, ttfbMs: 5 };
      const body = route.body ?? '';
      const headers = { 'content-type': 'text/html; charset=utf-8', ...(route.headers || {}) };
      return { url, status: route.status ?? 200, headers, body, bytes: route.bytes ?? Buffer.byteLength(body), decodedBytes: Buffer.byteLength(body), ttfbMs: route.ttfbMs ?? 20 };
    },
  };
}
