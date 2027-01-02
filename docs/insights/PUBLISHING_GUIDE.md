# Publishing an Insights article

The process for adding a complete, approved article to kipeodigital.com
until the content dashboard exists. It is written for Claude (or any
developer) receiving an article from the Kipeo team. Adding an article
**never** requires editing pages, components, the archive, the featured
section, the sitemap, the feed or related-article lists. One `.mdx` file
(plus any images) is the whole change.

## What the author supplies

1. **The complete article**: final wording, headings included.
2. **Images or image instructions**: approved files, or "no image".
3. Optionally: preferred category, primary service, related project, whether
   it should be featured, a publication date.

If any of these are missing or ambiguous (for example, which service the
article supports), ask before publishing rather than guessing.

## Rules for handling the supplied text

- **Preserve the wording.** Do not rewrite, "improve", shorten or extend the
  article. Converting to Markdown/MDX is formatting only.
- Allowed without asking: Markdown formatting (headings, lists, links,
  tables), fixing an obvious typo you then point out, turning an explicit
  "key takeaways" or "FAQ" section into the matching component.
- Ask first: any change of meaning, removing content, adding claims, adding
  statistics, testimonials, client names or results.
- Never invent sources, figures, quotes, client work, author credentials or
  project outcomes. If the article references a Kipeo project, its status
  must match `src/content/case-studies.ts`.

## Step by step

### 1. Branch

```bash
git checkout main && git pull
git checkout -b insights/<slug>
```

### 2. Choose the slug and id

- Slug: lowercase kebab-case from the title, short, without dates or stop-word
  padding (`replace-approval-spreadsheet`). It becomes the permanent URL.
  Reserved: `page`, `feed`, `rss`, `category`, `tag`, `search`.
- Id: the next free `INS-YYYY-NNN` for the publication year. Check with
  `grep -h 'id: "INS-' src/content/insights/*.mdx`.

### 3. Add images (if supplied)

Images are uploaded to the **image inbox**, `public/images/draft images/`.
That folder is gitignored: nothing in it is committed or deployed, so drafts
never become public URLs. For each approved image:

1. Take it from `public/images/draft images/`.
2. Import it with a name per ARTICLE_TEMPLATE.md §5:

   ```bash
   npm run images:import -- "public/images/draft images/My upload.png" --name workshop-counter
   ```

   This saves a WebP in `public/images/insights/` (use `--to services` or
   `--to projects/<name>` for other pages), leaves the upload alone, never
   overwrites an image, and prints the real dimensions and the MDX to paste.
3. Write specific alt text.
4. Nothing else is needed for performance. The build makes phone, tablet and
   desktop copies of every image (`scripts/optimise-images.mjs`), and
   `next/image` and `<ArticleImage>` pick the right one. The copies are
   gitignored; `npm run images` makes them on demand.
5. Add a line to `docs/image-assets.md` recording the source file.

The original stays in the inbox (or is deleted once you confirm it is no
longer needed). Images no page uses belong in the inbox, not in `public/`.
`draft images/unused-from-site/` holds the 33 images removed from the site on
2026-12-14 because no page referenced them, at their original paths.

### 4. Create the file

Create `src/content/insights/<slug>.mdx` from ARTICLE_TEMPLATE.md:

- Fill the required meta fields. Start with `status: "draft"`.
- `description`: from the author's summary if provided, otherwise propose one
  and ask for approval. It is the search-result text and, unless `intro` is
  set, the standfirst under the title.
- `excerpt`: the card summary, 18–28 words, complete sentences, faithful to
  the article. Use the author's own if supplied; otherwise propose one for
  approval. If the description and the opening paragraph say the same thing,
  set an `intro` (or ask the author for one) so the page doesn't repeat itself.
- `category` (editorial) and `primaryService` (commercial) are separate
  decisions: use the tables in the template.
- `tags`: 3–6 lowercase phrases a reader might search for.
- `cta`: only if the author wants wording other than the service default.
- Paste the body, apply Markdown. Use `##`/`###` exactly as the author
  structured the piece. Add components only where the text already has that
  shape (a list of takeaways, a checklist, a comparison).

### 5. Validate

```bash
npm run lint
npx tsc --noEmit
npm test
npm run build                 # fails on invalid metadata, missing images, duplicate ids
```

Read the build output for `Insights (<slug>): …` warnings (title or
description length) and fix or flag them.

### 6. Preview

Locally, with the draft visible:

```bash
INSIGHTS_PREVIEW_DRAFTS=true npm run dev
# open http://localhost:3000/insights/<slug>
```

The page shows an "Unpublished preview" bar and is `noindex`. Check:

- headings, table of contents (3+ sections), links, images, tables on a phone width;
- the closing service CTA is the right service and not duplicated;
- light and dark appearance.

To share a preview with the author, push the branch and open a pull request.
Vercel builds a Preview deployment. If that Preview environment has
`INSIGHTS_PREVIEW_DRAFTS=true` (Project Settings → Environment Variables →
Preview only), the draft is visible there too. Never set it for Production;
the code also ignores it when `VERCEL_ENV=production`.

### 7. Publish

When the author approves:

1. Set `status: "published"` and the intended `publishedAt` (today, or a
   future date to schedule).
2. Run step 5 again, then, with a production server running
   (`npm run build && npm run start`), run `npm run verify:insights`.
3. Commit (`Add Insights article: <title>`), push, and merge the pull request
   into `main`. The normal Vercel production deployment publishes it.

Nothing else changes: the archive, featured slot (if `featured: true`),
category filters and counts, search, related articles on other articles, the
sitemap, the RSS feed and structured data all update from the file.

### 8. After deployment

- Open the live URL; check the share preview (e.g. LinkedIn Post Inspector).
- Optional: request indexing for the URL in Google Search Console.

## Scheduling (future `publishedAt`)

Pages are generated at build time, so a scheduled article becomes public on
the **first production deployment on or after its date** (Nairobi time).
Until then it is excluded from every page, search data, related articles,
the sitemap, the feed and the share-image routes.

To publish on the day without a manual redeploy, add a scheduled rebuild:

- create a Vercel Deploy Hook for `main` (Project Settings → Git → Deploy
  Hooks), and
- call it daily shortly after midnight Nairobi time, e.g. a GitHub Actions
  workflow with `on: schedule: - cron: "15 21 * * *"` (21:15 UTC = 00:15
  EAT) that runs `curl -X POST "$DEPLOY_HOOK_URL"` with the hook URL stored as
  a repository secret.

This is not set up yet (it changes deployment infrastructure). Until it is,
merge scheduled articles and trigger a redeploy on the publication day.

## Updating a published article

- Wording corrections: edit, build, verify, deploy. Do not touch `publishedAt`.
- Substantive revisions: also set `updatedAt` to the revision date (it is
  never set automatically).
- Never change the slug. If a rename is unavoidable, add a permanent redirect
  in `next.config.ts` from the old URL.
- Unpublishing: set `status: "draft"` (the URL then returns 404). Prefer
  correcting over removing.

## Featured article

`/insights` features the newest article with `featured: true`, or the newest
article if none is marked. Keep at most one `featured: true` to keep the
choice explicit.
