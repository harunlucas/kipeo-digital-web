# Insights content dashboard: roadmap

Phase 1 (this branch) built the publishing foundation on MDX files. This
document records how it was designed to move to a database-backed dashboard
later, and what that dashboard should do. Nothing here is built yet.

## What Phase 1 already provides

- **One data boundary.** `src/lib/insights.ts` is the only code that knows
  articles are files. Pages call `getVisibleInsights`, `getPublicInsights`,
  `getInsightBySlug`, `getInsightArchive`, `getArchivePageNumbers` and
  `getPublicArchivePageCount`, and receive plain `Insight` /
  `InsightSummary` objects (`src/content/insights.ts`). A CMS replaces this
  file; pages, components, sitemap, feed and structured data do not change.
- **A database-shaped model.** `InsightMetaInput` maps one-to-one to table
  columns (below). Derived values (slug-based URL, reading time, TOC, labels)
  are computed, not stored.
- **Validation in one place.** `src/lib/insight-meta-schema.ts` (zod) is
  reusable as the dashboard's server-side form validation.
- **Visibility rules in one place.** Draft / scheduled / published logic,
  including the Nairobi calendar day, lives in `src/lib/insight-dates.ts`.
- **Analytics vocabulary.** Stable article and service ids are already on
  events (`src/lib/analytics.ts`).

## Proposed data model

`articles`

| Column | Type | Notes |
|---|---|---|
| id | text PK | `INS-YYYY-NNN` (keep existing ids) |
| slug | text unique | immutable once published; `slug_history` for redirects |
| title, seo_title, description, excerpt, intro | text | excerpt 18–28 words; intro optional standfirst |
| toc_settings | jsonb | `enabled`, `depth`, `labels` (heading id → short label) |
| category_id | text FK → categories | |
| primary_service_id | text | validated against service ids |
| secondary_service_ids | text[] | |
| related_project_slugs | text[] | |
| author_id, reviewer_id | text FK → authors | |
| status | enum draft/in_review/scheduled/published/archived | |
| published_at | date | calendar day, Africa/Nairobi |
| updated_at_public | date null | the visible "Updated" date, set deliberately |
| body | text | MDX source (keep MDX so components keep working) |
| image | jsonb | cover: src, width, height, alt, caption, focal_point |
| image_variants | jsonb | optional per-placement images: `featured`, `card`, `article` |
| visual, visual_alt, featured, reading_time_override, canonical_url, og_image | | |
| cta_heading, cta_body | text | |
| created_at, modified_at, created_by, modified_by | | audit, not shown publicly |

Plus `authors`, `categories`, `tags` (or a text array), `article_revisions`
(full body/meta snapshots), and `slug_history` (old slug → article id).

`categories` should carry, besides `id`, `label`, `description` and sort
order, an `editorial_guidance` text field holding the "use for" rule from
EDITORIAL_STANDARDS.md ("Choosing a category"). The editor shows it next to
the category picker. For `studio-insights` in particular, the picker should
ask "Is Kipeo the subject of this article, or an example inside it?" and warn
when a Studio Insights draft has a reader-problem title ("How to…", "Why
your…") or ends in a checklist. That is a prompt for the editor, not a block.
Changing an article's category never touches its slug or `slug_history`.

## Migration path

1. Import each `.mdx` file: `meta` → columns, body → `body`.
2. Implement `src/lib/insights.ts` against the database with the same
   exported functions and types. Compile MDX with `@mdx-js/mdx` `evaluate`
   (or `next-mdx-remote`) using the same `remark-gfm` and
   `rehype-insight-outline` plugins and `src/mdx-components.tsx`, so heading
   ids, TOC, word count and components behave identically.
3. Switch rendering to on-demand revalidation: the dashboard's publish action
   calls `revalidatePath` (`/insights`, the article, `/sitemap.xml`,
   `/insights/feed.xml`) instead of requiring a deployment. Scheduled
   articles then need a small cron that revalidates at the start of each
   Nairobi day.
4. Keep `scripts/verify-insights.mjs` as the post-publish smoke test.

## Dashboard features (in priority order)

1. Authentication with roles: writer, editor/reviewer, admin.
2. Article list with status, dates, category, service, featured flag.
3. Editor: MDX body with live preview using the real components; meta form
   validated by the shared zod schema; image upload that records real
   dimensions and requires alt text.
4. Workflow: draft → in review → approved → scheduled/published, with
   reviewer sign-off and revision history.
5. Preview links for unpublished articles (signed, expiring, noindex).
6. Publish/schedule/unpublish with automatic revalidation.
7. Redirect management when a slug must change.
8. Built-in SEO checks mirroring `SEO_CHECKLIST.md` (title/description
   length, headings, alt text, internal links).
9. Later: per-article performance from Search Console and GA4 (see
   ANALYTICS_READINESS.md), once analytics is approved.

## Out of scope until decided

Comments, newsletter sign-up, multi-language content, and third-party
headless CMS products. Each needs a policy and privacy decision first.
