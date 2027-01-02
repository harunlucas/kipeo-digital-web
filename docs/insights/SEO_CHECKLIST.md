# Insights SEO checklist

Per-article checks before publishing, then what the platform already handles.
Based on Google Search Central guidance (title links, canonicalisation,
article structured data, pagination), reviewed December 2026.

## Per article (writer/editor)

- [ ] **One clear topic**, answered early: the opening paragraph answers the title.
- [ ] **Title** is specific and honest. If `Title | Kipeo Digital` exceeds ~60
      characters, set a shorter `seoTitle` (the H1 keeps the full title).
- [ ] **Description** is 70–170 characters, unique, and summarises this article
      (it is also the visible introduction).
- [ ] **Slug** is short, descriptive, lowercase kebab-case, and final.
- [ ] **Headings** follow `##` → `###` → `####` without skipping; no `#` in the body.
- [ ] **Internal links**: at least one relevant service page or article, with
      descriptive anchor text (not "click here").
- [ ] **External links** point to primary, reputable sources.
- [ ] **Images** have specific alt text and real dimensions; decorative images are not added.
- [ ] **No keyword stuffing**: tags are for search/related articles, not repetition.
- [ ] **No fabricated** statistics, testimonials, client results or credentials.
- [ ] **Dates**: `publishedAt` is the real publication date; `updatedAt` only
      for substantive revisions.
- [ ] `npm run build` shows no `Insights (<slug>)` warnings you haven't accepted.
- [ ] `npm run verify:insights` passes against a production build.

## Handled by the platform (verify, don't redo)

| Area | Implementation |
|---|---|
| Title | `seoTitle ?? title` + ` \| Kipeo Digital`, set in `generateMetadata` |
| Canonical | Self-referencing absolute URL on `https://kipeodigital.com` (or `canonicalUrl`) |
| Archive pages | `/insights`, `/insights/page/2…`, each self-canonical with a unique title; `/insights/page/1` → 308 → `/insights`; search/filter URLs (`?q=`, `?category=`) are client state that canonicalise to the page and create no new indexable pages |
| Open Graph / Twitter | `og:type=article`, published/modified time, section, tags, `summary_large_image`, article-specific generated image (or `ogImage`) |
| Structured data | `BlogPosting` (headline, description, image, dates, author, publisher with logo, section, keywords, word count, `isPartOf` the Blog), `BreadcrumbList` matching the visible breadcrumb, `Blog` on archive pages. All values are visible on the page. No FAQ schema. |
| Organisation | One `Organization` node with `@id` `https://kipeodigital.com/#organization`, referenced by articles |
| Sitemap | Public articles only, `lastModified` = `updatedAt ?? publishedAt` (never the build time); archive pages beyond 1 |
| RSS | `/insights/feed.xml`, public articles only, linked from Insights pages |
| robots.txt | Allows everything except `/api/`; points to the sitemap |
| Drafts | Excluded from pages (404), archive, search data, related articles, sitemap, feed and share images; preview pages are `noindex` |
| Rendering | Article content, headings, links and archive cards are in the server HTML |
| Performance | Static generation; `next/image` with accurate `sizes` and responsive copies made by our own build (`scripts/optimise-images.mjs`, no paid optimiser); hero image preloaded; article images reserved; minimal client JavaScript |

## Periodic (monthly)

- Google Search Console → Pages: check `/insights/*` indexing and any
  "Duplicate, Google chose different canonical" reports.
- Search Console → Enhancements/Rich results: no structured-data errors.
- Core Web Vitals report (field data) for `/insights` URL groups.
- Re-run the Rich Results Test on the newest article after template changes.
