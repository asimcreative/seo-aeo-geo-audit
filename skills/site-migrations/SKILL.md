---
name: site-migrations
description: Plans, checks and monitors a site migration, such as a domain move, redesign, URL structure change, platform change or HTTP to HTTPS move. Builds the redirect map, runs pre-launch and post-launch checklists, explains when the Search Console Change of Address tool applies, and sets up monitoring. Use when someone asks how to move my site to a new domain, migration checklist, redesign without losing SEO, changing URLs, rebrand domain change, or traffic dropped after migration.
license: MIT
---

# Site migrations

A migration changes the URLs search engines and AI systems already know. This skill keeps every old URL pointing at its new home, removes leftover staging blocks and watches the move until it settles.

In the audit report: there is no single migration finding. After a move, watch `crawl.status`, `crawl.redirects`, `crawl.https`, `crawl.host`, `crawl.canonical`, `crawl.noindex`, `crawl.robots-blocked` and `crawl.sitemap` on the new site.

## When to use
- Moving to a new domain or subdomain, or merging sites.
- A redesign or platform change that changes URL paths.
- Moving from HTTP to HTTPS, or from non-www to www.
- Traffic or indexed pages dropped after a launch.

## When not to use
- Fixing a few redirects on a stable site: use `redirects-and-status-codes`.
- Hosting or CDN change with identical URLs: no URL move is involved; check `technical-crawl-indexing` and `core-web-vitals` after the switch.
- Adding a language version: use `hreflang-international`.

## Steps
1. Classify the move. Google's guide for moves with URL changes is https://developers.google.com/search/docs/crawling-indexing/site-move-with-url-changes. Note whether the domain, the paths, the protocol, or several of these change, because only domain and subdomain moves use the Change of Address tool.
2. Collect every old URL: sitemaps, server logs, analytics landing pages, the CMS export and Search Console. Include images, PDFs and other files that get traffic. Run `node scripts/audit.mjs https://old.example.com --pages 50` and keep `report.json` as the baseline.
3. Build the redirect map as a two-column file, old URL to new URL. Map each page to its closest equivalent. Do not send many old URLs to the new home page. Return 404 or 410 for content that is intentionally dropped.
4. Plan redirects as server-side 301 or 308, each going straight to its final URL. Google asks for one hop where possible and no long chains. Write the rules with `redirects-and-status-codes`.
5. Prepare the new site: self-referencing canonicals on new URLs, updated hreflang, internal links rewritten to new URLs (not relying on redirects), new XML sitemap, structured data and Open Graph URLs updated, analytics and Search Console verification tags carried over.
6. Test on staging or on the new server before DNS changes. `node scripts/audit.mjs https://www.example.com --resolve www.example.com:203.0.113.10` checks the new server under the real hostname. Test a sample of the redirect map with `curl -sIL`.
7. Keep staging out of search with authentication, but prepare the production robots.txt and remove staging noindex before launch. Leftover noindex or `Disallow: /` is a common cause of post-launch drops.
8. Verify the old and new sites in Search Console, including every protocol and host variant, or as Domain properties. Check the new domain for manual actions and old URL removals.
9. Ask the user to confirm the launch window, the redirect map and the rollback plan before anything goes live. Redirects and DNS changes affect every visitor at once.
10. Launch: turn on redirects, deploy the new robots.txt and sitemap, and test redirects with URL Inspection and a script over the map.
11. For a domain or subdomain move, submit Change of Address from the old property (https://support.google.com/webmasters/answer/9370220). You must own both properties, and the old home page must 301 to the new home page. Submit it for every verified variant of the old domain. Do not use it for HTTP to HTTPS, www to non-www on the same domain, or path changes.
12. Submit the new sitemap. Google's site move guide says you can then remove the old one; some teams keep it a little longer so Google recrawls old URLs and sees the redirects.
13. Update links you control: social profiles, business listings, ad campaigns, email templates and partner sites.
14. Keep redirects for a long time. Google's site move guide says generally at least one year, and the Change of Address help says to keep them at least 180 days and longer if old URLs still get traffic. It also suggests keeping the old domain registered for at least a year. Keeping them permanently is the safe default.

## Monitoring after launch
- Daily for the first two weeks: server logs for 404s and 5xx on old and new URLs, and redirect test results.
- Search Console Page indexing report: indexed count falls on the old property and rises on the new one.
- Sitemaps report: the old sitemap fills with redirect notices, which Google says is normal.
- Performance report: impressions and clicks shift to new URLs. Google says rankings may fluctuate, and a medium site can take a few weeks or more to settle.
- Rerun the audit weekly against the new site and compare with the baseline.

## Checklist
- [ ] Move type identified (domain, paths, protocol, platform)
- [ ] Full list of old URLs collected, including files
- [ ] Redirect map complete, one hop each, no mass redirect to home
- [ ] Canonicals, hreflang, internal links and sitemap use new URLs
- [ ] New server tested under the real hostname before DNS change
- [ ] Staging noindex and robots blocks removed at launch
- [ ] Both properties verified in Search Console
- [ ] Change of Address submitted, only if the domain or subdomain changed
- [ ] User approved launch, redirect map and rollback plan
- [ ] Redirects scheduled to stay for at least a year

## Example

A slice of a redirect map for a domain move with new paths:

```csv
old_url,new_url,status
https://old-example.com/,https://www.example.com/,301
https://old-example.com/services/web-design.html,https://www.example.com/services/web-design,301
https://old-example.com/blog/2019/05/tips,https://www.example.com/articles/tips,301
https://old-example.com/old-promo,,410
```

The same rules on the old domain in Nginx:

```nginx
server {
  listen 443 ssl;
  server_name old-example.com www.old-example.com;
  # ssl_certificate lines here
  location = /services/web-design.html { return 301 https://www.example.com/services/web-design; }
  location = /blog/2019/05/tips { return 301 https://www.example.com/articles/tips; }
  location = /old-promo { return 410; }
  location / { return 301 https://www.example.com$request_uri; }
}
```

The last block keeps paths that did not change, so unmapped URLs still land on the same path on the new domain.

## Verify
- Rerun `node scripts/audit.mjs https://www.example.com --pages 50` and compare with the baseline report; crawl findings should be equal or fewer.
- Test the whole map: for each row, `curl -s -o /dev/null -w "%{http_code} %{url_effective}\n" -L OLD_URL` should end at the new URL with 200, or 410 for dropped pages.
- In Search Console, check the Change of Address status, URL Inspection on old and new URLs, and the Page indexing trend.

## Limits
- The audit only sees URLs it fetches. Old URLs known only from backlinks or logs need the redirect map test.
- Search Console data, rankings and traffic during the move are outside what the audit can read.
- Even a clean migration can see temporary ranking changes. Nobody can promise traffic will hold or return on a set date.
