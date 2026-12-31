---
name: image-seo
description: Audits and fixes images for search and speed, covering descriptive alt text, empty alt on decorative images, file names, WebP and AVIF, responsive srcset and sizes, width and height to stop layout shift, lazy loading below the fold but never on the LCP image, and image sitemaps. Use when someone says "missing alt text", "optimize images for SEO", "images not in Google Images", "convert to WebP", "lazy load images", "images causing layout shift" or "image sitemap".
license: MIT
---

# Image SEO

Images can bring visits from image search, help readers, and also slow a page down more than anything else on it. This skill makes images understandable to search engines and screen readers and cheap to load, following Google's image guidance and web.dev advice.

In the audit report: `images.alt`, `images.formats`, `images.lazy`. Missing dimensions are reported as `perf.image-dimensions`, covered here and in `core-web-vitals`.

## When to use
- The audit reports images without `alt`, images in older formats only, or lazy loading on an image near the top of the page.
- Images have no `width` and `height` and the layout jumps as they load.
- Product or article images do not appear in Google Images.
- A gallery or CDN setup needs an image sitemap.

## When not to use
- Social share images (`og:image`): use `open-graph-social-previews`.
- Overall LCP, CLS and INP tuning beyond images: use `core-web-vitals`.
- Product image requirements inside merchant listing markup: use `ecommerce-seo`.

## Steps
1. Run `node scripts/audit.mjs https://example.com --pages 25` and list `images.*` and `perf.image-dimensions` findings by URL and image.
2. Sort each image: informative (shows something the text relies on), functional (a link or button), or decorative (a flourish, a divider, a stock photo that adds nothing).
3. Write `alt` for informative images as a short description of what the image shows in context, the way you would describe it on the phone. For functional images, describe the action or destination ("Search", "Example Store home"). For decorative images, use `alt=""`, or move them to CSS if they do not need indexing.
4. Do not stuff keywords, repeat the caption word for word, or start with "image of".
5. Rename new uploads with descriptive, hyphenated names. Renaming existing files changes their URLs, so ask the user first and redirect old image URLs if they get traffic from image search.
6. Serve WebP or AVIF with a JPEG or PNG fallback using `<picture>`, or let the CDN or framework image component negotiate the format. Keep SVG for logos and icons.
7. Add `srcset` with several widths and an accurate `sizes` for any image that is not a fixed small size, so phones do not download desktop files.
8. Add `width` and `height` matching the image's intrinsic aspect ratio, and let CSS scale it (`height: auto`).
9. Add `loading="lazy"` to images below the first screen. Remove it from the hero or LCP image, and add `fetchpriority="high"` to that one image.
10. If images live on a CDN or are loaded in ways crawlers may miss, add them to an image sitemap or to the existing sitemap with the image namespace. Both domains need to be verified in Search Console for cross-domain image URLs.
11. Make sure image URLs are not blocked by robots.txt and return 200.
12. Check the edited page with `node scripts/audit.mjs --html page.html`. Ask the user before bulk-replacing images or changing a CDN setup on a live site.

## What the sources say
- Google's image guide (https://developers.google.com/search/docs/appearance/google-images) says Google finds images in the `src` of `<img>` elements and does not index CSS background images. It calls `alt` the most important attribute, wants useful, information-rich text and no keyword stuffing, and gives "Dalmatian puppy playing fetch" as a best example over "puppy" or a keyword list.
- The same guide recommends descriptive file names (`my-new-black-kitten.jpg`, not `IMG00023.JPG`), placing images near relevant text, and always giving a fallback `src` when using `srcset` or `<picture>`. Supported formats are BMP, GIF, JPEG, PNG, WebP, SVG and AVIF, and the extension should match the file type.
- The W3C image tutorial (https://www.w3.org/WAI/tutorials/images/decorative/) says decorative images should have an empty `alt=""` so screen readers skip them.
- web.dev's lazy loading article (https://web.dev/articles/browser-level-image-lazy-loading) says not to lazy-load images likely to be in the viewport at load, especially the LCP image, and to add `width` and `height` to every `<img>` so the browser reserves space.
- web.dev's fetch priority article (https://web.dev/articles/fetch-priority) says `fetchpriority="high"` can boost the priority of the LCP image.
- MDN's responsive images guide (https://developer.mozilla.org/en-US/docs/Web/HTML/Guides/Responsive_images) explains `srcset` width descriptors (`800w` means the file is 800 pixels wide) and `sizes`, which tells the browser how wide the image slot will be.
- Google's image sitemap page (https://developers.google.com/search/docs/crawling-indexing/sitemaps/image-sitemaps) uses the `http://www.google.com/schemas/sitemap-image/1.1` namespace, requires `<image:image>` and `<image:loc>`, allows up to 1,000 images per `<url>`, and no longer supports `caption`, `title`, `geo_location` or `license` tags.

## Checklist
- [ ] Every `<img>` has an `alt` attribute.
- [ ] Informative images have descriptive alt text; decorative ones have `alt=""`.
- [ ] Important images use `<img>`, not CSS backgrounds.
- [ ] File names describe the image.
- [ ] Large photos are offered as WebP or AVIF with a fallback.
- [ ] Responsive images use `srcset` and `sizes` and keep a `src` fallback.
- [ ] Every `<img>` has `width` and `height`.
- [ ] The LCP image is not lazy-loaded and has `fetchpriority="high"`.
- [ ] Below-the-fold images use `loading="lazy"`.
- [ ] Image URLs are crawlable and listed in a sitemap where needed.

## Example
Before:

```html
<img src="/uploads/IMG_4482.JPG" loading="lazy">
<div class="hero" style="background-image:url(/uploads/hero.jpg)"></div>
<img src="/img/divider.png" alt="trail running shoes best trail shoes cheap shoes">
```

After:

```html
<picture>
  <source type="image/avif" srcset="/img/x2-trail-shoe-side-800.avif 800w, /img/x2-trail-shoe-side-1600.avif 1600w" sizes="(width <= 700px) 100vw, 700px">
  <source type="image/webp" srcset="/img/x2-trail-shoe-side-800.webp 800w, /img/x2-trail-shoe-side-1600.webp 1600w" sizes="(width <= 700px) 100vw, 700px">
  <img src="/img/x2-trail-shoe-side-800.jpg" width="800" height="533" fetchpriority="high"
       alt="Grey X2 trail shoe from the side, showing the deep lug sole">
</picture>
<img src="/img/divider.svg" alt="" width="600" height="20">
<img src="/img/x2-mud-test.jpg" width="800" height="533" loading="lazy"
     alt="X2 shoe after a muddy 10 km run, mud cleared from the lugs">
```

Image sitemap entry:

```xml
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
  <url>
    <loc>https://example.com/products/x2-trail-shoe</loc>
    <image:image><image:loc>https://cdn.example.com/img/x2-trail-shoe-side-1600.jpg</image:loc></image:image>
  </url>
</urlset>
```

## Verify
- Rerun `node scripts/audit.mjs https://example.com --pages 25` and confirm `images.alt`, `images.formats`, `images.lazy` and `perf.image-dimensions` are cleared.
- In browser DevTools, check the Network panel to see which file and format each viewport downloads, and confirm the LCP image starts loading early.
- Run Lighthouse or PageSpeed Insights (https://pagespeed.web.dev/) to check layout shift and LCP in the lab.
- Use a screen reader or the browser accessibility tree to hear the alt text in context.

## Limits
- The script can see whether `alt` exists and guess at file formats from URLs and headers; it cannot judge whether alt text is accurate.
- Lab tests are not field data. Real Core Web Vitals come from CrUX and Search Console, which the script cannot read.
- Good image practice improves the odds of appearing in image search; it does not guarantee it.
