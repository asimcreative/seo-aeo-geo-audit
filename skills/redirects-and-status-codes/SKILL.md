---
name: redirects-and-status-codes
description: Audits HTTP status codes and redirects, then writes the server fix. Covers 301 vs 302 vs 307 vs 308, redirect chains and loops, soft 404s, error pages that return 200, HTTP to HTTPS, and redirect rules for Apache, Nginx, Netlify, Vercel and framework config. Use when someone asks about a redirect chain, too many redirects, 301 or 302, force https, soft 404, page returns wrong status code, or how to redirect old URLs.
license: MIT
---

# Redirects and status codes

The status code is the first thing a crawler reads, before any HTML. This skill checks that every URL answers with the code that matches reality and that redirects reach their target in one hop.

In the audit report: findings `crawl.status`, `crawl.redirects` and `crawl.https` point here. The audit also samples internal links, and broken ones show up as `links.broken` under `internal-linking`.

## When to use
- A URL returns 3xx, 4xx or 5xx when it should return 200, or 200 when it should return 404.
- A redirect goes through two or more hops, or the browser reports too many redirects.
- The site still answers on plain HTTP without redirecting to HTTPS.
- Search Console reports soft 404s or "Page with redirect" for URLs you expected to be indexed.
- Old URLs need to point to new ones after content was moved or merged.

## When not to use
- A whole domain or URL structure is changing at once: use `site-migrations`, which builds the full redirect map.
- The page answers 200 but carries noindex: use `technical-crawl-indexing`.
- Duplicate URLs all answer 200 and you only want to signal a preference: use `canonical-tags`.
- A client-rendered app shows an error screen on a 200 response: start here for the status code, then see `javascript-seo`.

## Steps
1. Run `node scripts/audit.mjs https://www.example.com --pages 30` and list every URL with a status, redirect or HTTPS finding.
2. Trace each URL by hand: `curl -sIL https://example.com/old-page` prints every hop with its status and `Location` header. Count the hops and check the last status is 200.
3. Pick the right code for each case, using Google's descriptions at https://developers.google.com/search/docs/crawling-indexing/301-redirects and https://developers.google.com/search/docs/crawling-indexing/http-network-errors:
   - 301 and 308 are permanent. Google treats them as a strong signal that the target should be canonical. 308 keeps the request method, 301 may not.
   - 302 and 307 are temporary. Google treats them as a weak signal and usually keeps showing the source URL. Use them only for moves that will be undone.
   - 404 and 410 tell crawlers the page is gone. Google drops these URLs over time and crawls them less.
   - 5xx and 429 make Google slow its crawling, and URLs that keep failing are eventually dropped.
   - Do not use 401 or 403 to slow crawlers down. Google says these codes do not limit crawl rate.
4. Fix chains. Googlebot follows up to 10 hops, but Google's site move guide says to aim for no more than 3 and fewer than 5 (https://developers.google.com/search/docs/crawling-indexing/site-move-with-url-changes). The goal is one hop: every old URL points straight at its final destination. When you add a new redirect, update older rules that pointed at the old target.
5. Fix loops by finding the two rules that send traffic back and forth, often an HTTPS rule in the app fighting a different HTTPS rule at the CDN or load balancer. Keep the rule in one layer only.
6. Combine HTTP to HTTPS and host consolidation into a single hop, so `http://example.com/a` goes straight to `https://www.example.com/a`, not through `https://example.com/a` first. Add HSTS (`Strict-Transport-Security`) only after HTTPS works on every subdomain the header covers, because browsers cache it.
7. Fix soft 404s. A soft 404 is a URL that returns 200 but shows an error or empty page. Make the server return a real 404 or 410 for missing items, or put real content on the URL. Do not redirect every missing page to the home page; Google warns against sending many old URLs to an irrelevant page.
8. Prefer server-side redirects. Google reads an instant meta refresh as permanent and a delayed one as temporary, and calls JavaScript redirects a last resort because rendering can fail.
9. Ask the user before deploying any redirect or status change to the live site. Show the rule, the URLs it matches and a test plan, since a wrong pattern can redirect the whole site.
10. Deploy, then retest every URL from step 2.

## Redirect snippets

Apache (`.htaccess` or virtual host), HTTPS and www in one hop, plus a single page move:

```apache
RewriteEngine On
RewriteRule ^old-page$ https://www.example.com/new-page [L,R=301]
RewriteCond %{HTTPS} off [OR]
RewriteCond %{HTTP_HOST} !^www\. [NC]
RewriteRule ^ https://www.example.com%{REQUEST_URI} [L,R=301]
```

Page moves go above the host rule and point at the full final URL, so an old HTTP URL still takes one hop.

Nginx, one server block per unwanted variant:

```nginx
server {
  listen 80;
  server_name example.com www.example.com;
  return 301 https://www.example.com$request_uri;
}
server {
  listen 443 ssl;
  server_name example.com;
  # ssl_certificate and ssl_certificate_key lines go here
  return 301 https://www.example.com$request_uri;
}
# inside the main www server block
location = /old-page { return 301 /new-page; }
```

Netlify `_redirects` (status defaults to 301, per https://docs.netlify.com/manage/routing/redirects/overview/):

```text
/old-page    /new-page    301
/blog/*      /articles/:splat    301
```

Vercel `vercel.json` (`permanent: true` sends 308, `false` sends 307, per https://vercel.com/docs/project-configuration/vercel-json):

```json
{
  "redirects": [
    { "source": "/old-page", "destination": "/new-page", "permanent": true }
  ]
}
```

Framework config follows the same idea. In Next.js, `redirects()` in `next.config.js` with `permanent: true` sends 308, `permanentRedirect()` sends 308 from server code, and `notFound()` renders the not-found page with a 404, but the Next.js docs note the status stays 200 if streaming has already started, so call it before any `await` that sits under a Suspense boundary or `loading` file. Check the docs for the version in use before writing code, since the APIs change between major versions.

## Checklist
- [ ] Every audited URL ends in 200, or in an intended 301, 308, 404 or 410
- [ ] No chain longer than one hop for internal links and known old URLs
- [ ] No redirect loops
- [ ] HTTP and non-preferred host redirect to HTTPS preferred host in one hop
- [ ] Missing pages return 404 or 410, not 200 and not a home page redirect
- [ ] Temporary codes used only for moves that will be reversed
- [ ] Redirects live in one layer (server, CDN or app), not several
- [ ] User approved each rule before it went live

## Example

Before, an old blog URL takes three hops:

```text
$ curl -sIL http://example.com/blog/post-1 | grep -iE "^(HTTP|location)"
HTTP/1.1 301 Moved Permanently
location: https://example.com/blog/post-1
HTTP/2 302
location: https://www.example.com/blog/post-1
HTTP/2 301
location: https://www.example.com/articles/post-1
HTTP/2 200
```

After, one permanent hop from every variant:

```text
$ curl -sIL http://example.com/blog/post-1 | grep -iE "^(HTTP|location)"
HTTP/1.1 301 Moved Permanently
location: https://www.example.com/articles/post-1
HTTP/2 200
```

## Verify
- Rerun `node scripts/audit.mjs https://www.example.com --pages 30` and confirm `crawl.status`, `crawl.redirects` and `crawl.https` are cleared.
- For a list of old URLs, loop over them with `curl -s -o /dev/null -w "%{http_code} %{num_redirects} %{url_effective}\n" -L URL` and check each line shows 200 and one redirect.
- Use URL Inspection in Search Console on a few old and new URLs.

## Limits
- The audit checks the URLs it fetches and a sample of links, not every URL the site has ever had. Old URLs from backlinks and logs need their own list.
- Server logs, not the audit, show which old URLs real crawlers still request.
- Correct status codes remove a blocker. They do not promise rankings, traffic or citations.
