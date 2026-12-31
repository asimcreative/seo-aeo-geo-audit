# Sample reports

Each folder holds the `report.md` and `report.json` that `scripts/audit.mjs` wrote. Nothing was edited by hand.

- `www.asimsaleem.dev`, `asimcreative.github.io` and `aymeetech.com` are live sites, audited on 2026-12-31 with default settings: `node scripts/audit.mjs <url> --out examples`. Live sites change, so a new run will differ.
- `fixture-broken-page` is the test fixture `test/fixtures/bad.html`, audited offline with `node scripts/audit.mjs https://shop.example.com/products/widget --html test/fixtures/bad.html`. It is not a real site; it shows what the report looks like when a page has serious problems.
