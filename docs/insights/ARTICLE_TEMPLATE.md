# Insights article template

Copy the block below into `src/content/insights/<slug>.mdx`. The file name is
the URL (`/insights/<slug>`), so pick it once and never change it.

Everything not listed here is derived automatically: the URL, reading time,
table of contents, heading anchors, category label, author details, archive
placement, featured section, related articles, sitemap entry, RSS item,
structured data and share image.

`src/content/insights/component-reference.mdx` is a working example of every
component below. It is a permanent **draft** test fixture. Never publish it.

---

## 1. File skeleton

```mdx
export const meta = {
  // ── Required ────────────────────────────────────────────────
  id: "INS-2027-001",                // stable id, never reused or changed (INS-YYYY-NNN)
  title: "How to Replace an Approval Spreadsheet With a Simple System",
  description:
    "What to map, what to build first and what to keep when moving purchase approvals out of a shared spreadsheet.",
  excerpt:
    "A shared approval spreadsheet works until it doesn't. Here is how to map the steps, decide what to build first and keep what already works.",
  category: "business-systems-automation",
  tags: ["approval workflow", "replacing spreadsheets", "internal tools"],
  primaryService: "software-and-business-systems",
  publishedAt: "2027-01-12",         // YYYY-MM-DD; a future date schedules the article
  status: "draft",                   // "draft" until approved, then "published"

  // ── Optional ────────────────────────────────────────────────
  seoTitle: "Replacing an Approval Spreadsheet",   // only if the title is too long for search (~60 chars incl. " | Kipeo Digital")
  intro: "Optional standfirst under the title. Defaults to description; set it if the description repeats your opening paragraph.",
  secondaryServices: ["integration-deployment-and-support"],
  relatedProjects: ["hse-management-system"],      // case-study slugs
  author: "kipeo-digital",           // default; only ids defined in src/content/insights.ts
  reviewer: undefined,               // an author id, only with that person's agreement
  updatedAt: "2027-03-02",           // only for a substantive revision; never automatic
  image: {
    src: "/images/insights/approval-spreadsheet-sketch.webp",
    width: 1672,
    height: 941,
    alt: "Describe what the image shows, specifically.",
    caption: "Optional caption shown under the article image.",
    focalPoint: "50% 45%",           // optional: what must stay in frame when a placement crops
  },
  imageVariants: {                   // optional: a different image for one placement
    card: { src: "/images/insights/approval-spreadsheet-card.webp", width: 1200, height: 800, alt: "…" },
  },
  visual: undefined,                 // a hand-built visual key, used only when there is no image
  visualAlt: undefined,              // required if visual is set
  featured: false,                   // newest `featured: true` article leads /insights
  readingTime: undefined,            // whole minutes, only to override the automatic estimate
  canonicalUrl: undefined,           // absolute URL, only if first published elsewhere
  ogImage: undefined,                // 1200×630 PNG/JPG in /images/insights/, else generated
  cta: {
    heading: "Still approving purchases in a spreadsheet?",
    body: "We can help you map the approval steps and plan a first version your team can use.",
  },
  toc: {                             // optional; defaults suit most articles
    enabled: undefined,              // true/false to force; default: shown with 3+ "##" sections
    depth: 3,                        // 2 = main sections only, 3 = also "###" subsections
    labels: { "what-to-map-before-you-build-anything": "What to map first" },  // shorter nav labels by heading id
  },
};

Opening paragraph: answer the question the title asks, in plain language.

## First section heading

Body text…
```

Do not add an `# H1` in the body. The page renders the title as the only H1.

## 2. Field reference

| Field | Required | Rules |
|---|---|---|
| `id` | yes | `INS-YYYY-NNN`, unique across all articles. Never changes. |
| `title` | yes | 10–120 characters. Shown as the H1 and in cards. |
| `description` | yes | Meta description (search results). Aim for 70–170 characters (50–300 enforced). Also the article standfirst unless `intro` is set. |
| `excerpt` | yes | Card and featured-block summary: **complete sentences, 18–28 words** (12–40 enforced; no trailing ellipsis). Shown in full, never cut. Can differ from the description. |
| `category` | yes | One editorial category id (table below). |
| `tags` | yes | 1–12 lowercase topic phrases. Used for search, related articles and meta keywords. Not shown as badges. |
| `primaryService` | yes | One service id (table below). Drives the closing call to action. |
| `publishedAt` | yes | `YYYY-MM-DD`. The original publication date; never change it after publishing. |
| `status` | yes | `"draft"` or `"published"`. |
| `seoTitle` | no | 10–70 characters. Replaces the `<title>` only. |
| `intro` | no | 50–320 characters. Standfirst under the H1 when the description would repeat the opening paragraph. |
| `toc` | no | `enabled` (force on/off), `depth` (2 or 3), `labels` (shorter navigation text keyed by heading id; the build fails if an id doesn't exist). |
| `secondaryServices` | no | Up to 3, not repeating the primary. |
| `relatedProjects` | no | Up to 3 slugs from `src/content/case-studies.ts`. Shown under "Related work" with their real status. |
| `author` / `reviewer` | no | Ids from `insightAuthors` in `src/content/insights.ts`. |
| `updatedAt` | no | Not earlier than `publishedAt`. Shown as "Updated …" and used as `dateModified`. |
| `image` | no | The **cover**, used in every placement. `src` must be `/images/insights/<kebab-name>.(webp|png|jpg|avif)` and exist in `public/`. `width`/`height` are the file's own pixels. Optional `focalPoint` ("x% y%") keeps the important area in frame when cropped. |
| `imageVariants` | no | `featured`, `card` and/or `article`: an alternative image (same fields as `image`) for that placement only. Omit to use the cover everywhere. |
| `visual` / `visualAlt` | no | One of the hand-built visuals in `insightVisualVariants`. |
| `featured` | no | Boolean. |
| `readingTime` | no | 1–120. Overrides the automatic estimate (words ÷ 225, rounded up). |
| `canonicalUrl` | no | `https://…` |
| `ogImage` | no | PNG or JPG under `/images/insights/`, 1200×630. |
| `cta` | no | `heading` (5–90), `body` (20–320). Defaults come from the primary service. |

The build fails with a clear message (file and field) when a required field is
missing or a rule is broken. Length advice (long titles, descriptions outside
70–170) is printed as a warning.

## 3. Editorial categories (`category`)

| Id | Label | Use for |
|---|---|---|
| `business-systems-automation` | Business Systems & Automation | Internal tools, approvals, workflow automation, replacing spreadsheets |
| `operational-engineering-software` | Operational & Engineering Software | Safety, inspections, maintenance, equipment, technical operations |
| `websites-ecommerce` | Websites & E-commerce | Business websites, online stores, content platforms |
| `seo-digital-growth` | SEO & Digital Growth | Search visibility, measurement, performance, conversion |
| `integrations-infrastructure` | Integrations & Infrastructure | APIs, payments, email delivery, hosting, deployment, support |
| `ai-emerging-technology` | AI & Emerging Technology | Practical, grounded AI and new technology |
| `studio-insights` | Studio Insights | Stories where Kipeo itself is the subject: company and founder stories, team culture, project journeys, milestones, client engagements (with permission), community initiatives, behind the scenes |

Categories are editorial (what the article is about). Services are commercial
(what Kipeo offers). They are chosen separately. A category's filter only
appears on /insights once it has a published article.

A guide or troubleshooting article goes in its topic category even when it is
built around Kipeo's own experience. Studio Insights is only for articles
where Kipeo is the subject, not the example. See "Choosing a category" in
EDITORIAL_STANDARDS.md.

## 4. Service ids (`primaryService`, `secondaryServices`)

From `src/content/service-groups.ts`, the single source of truth:

| Id | Service | Typical articles |
|---|---|---|
| `software-and-business-systems` | Software and Business Systems | Replacing spreadsheets, internal systems, custom vs off-the-shelf |
| `operational-and-technical-software` | Operational and Technical Software | Inspections, corrective actions, maintenance (may reference SafetyOS) |
| `websites-and-commerce` | Websites, Commerce and Digital Experience | Business websites, online stores |
| `seo-and-digital-growth` | SEO and Digital Growth | Organic visibility, analytics, Core Web Vitals |
| `integration-deployment-and-support` | Integration, Deployment and Support | Email delivery, deployment, API and payment integration |

## 5. Images

- **Location:** uploads arrive in the image inbox `public/images/draft images/`
  (gitignored, never deployed); the published file goes in `public/images/insights/`.
- **Naming:** lowercase kebab-case describing the content, e.g.
  `approval-spreadsheet-sketch.webp`. No dates, no spaces, no "final".
- **Format:** WebP (lossless for line drawings and illustrations, quality
  ~85 lossy for photographs). Keep the source file out of `public/` unless
  it is needed; record provenance in `docs/image-assets.md`.
- **Cover format:** 7:5 landscape (e.g. 1484×1060), at least 1400px wide.
  It shows uncropped in the featured block (7:5) and on the article page
  (own ratio), and with a slight top/bottom crop in cards (3:2). Other ratios
  work; set `focalPoint` so the crop keeps the subject. Record the real pixel
  `width`/`height`.
- **Placements:** cover → featured block, archive/related cards, article
  header. Provide `imageVariants` only when one placement needs a different
  image (for example a tighter crop for cards). Social sharing uses `ogImage`
  (1200×630 PNG/JPG) if set, otherwise the generated Kipeo card.
- **Honesty:** only approved images that genuinely illustrate the article.
  No random stock photography, no fabricated screenshots, no client work
  without permission. Without an image, use a `visual` or nothing (cards use
  a neutral category visual automatically).
- **Alt text:** describe what is shown and why it matters, in one sentence.

## 6. Headings

- `##` for main sections (listed in the table of contents).
- `###` for sub-sections (nested in the table of contents).
- `####` for minor labels (not listed).
- Never skip a level, never use `#`.
- Keep headings short and descriptive. Anchors are generated automatically and
  stay stable while the text stays the same, so changing a heading changes its
  link. Repeated headings get `-2`, `-3` suffixes.
- The table of contents appears when an article has three or more `##`
  sections (override with `toc.enabled`). Sections are numbered 01, 02…;
  `###` entries show under their section while it is being read. Use
  `toc.labels` for a shorter navigation label without changing the heading.
  Heading ids are shown in the build error if a label key is wrong; they are
  the heading text in lowercase with hyphens.

## 7. Markdown that just works

Paragraphs, **bold**, *italic*, `inline code`, ordered and unordered (nested)
lists, task lists (`- [x]`), blockquotes (`>`), horizontal rules (`---`),
fenced code blocks with a language (```` ```ts ````), and tables:

```md
| Option | Set-up time | Ongoing cost |
| --- | --- | --- |
| Off-the-shelf | Days | Per-user licence |
| Custom | Weeks | Hosting and maintenance |
```

Tables and code blocks scroll inside their own box on phones; the page never
scrolls sideways.

**Links:** internal links use site paths (`[our services](/services)`,
`[SafetyOS](/work/hse-management-system)`, `[another article](/insights/<slug>)`).
External links use full `https://` URLs; they open in a new tab with an
external-link mark and a screen-reader note automatically. Prefer linking to
primary sources.

## 8. Components

Use these only where the content calls for them. None are required.

```mdx
<KeyTakeaways>
- Three to five points that summarise the article.
- Each point stands on its own.
</KeyTakeaways>

<Callout type="note">Context that supports the argument.</Callout>
<Callout type="tip" title="Optional title">A practical shortcut.</Callout>
<Callout type="important">Something the reader must not miss.</Callout>
<Callout type="warning">A real risk (data loss, security, cost).</Callout>

<PracticalExample title="Replacing an approval spreadsheet">
A short, realistic, clearly hypothetical or genuinely sourced example.
</PracticalExample>

<ArticleImage
  src="/images/insights/approval-flow-diagram.webp"
  width={1600}
  height={900}
  alt="What the image shows."
  caption="Optional caption."
  variant="diagram"          // "photo" (default) or "diagram" (whole image on a light panel)
  size="wide"                // optional: edge to edge on phones, slightly wider than the text on large screens
  enlarge                    // optional: adds a "View full size" link for detailed diagrams
/>

<ComparisonTable
  caption="What the comparison shows"
  columns={["Approach", "Strength", "Trade-off"]}
  rows={[
    ["Spreadsheet", "Familiar", "No audit trail"],
    ["Custom system", "Fits the workflow", "Needs maintenance"],
  ]}
/>

<Checklist
  title="Before development starts"
  items={["The problem is stated in one sentence", "Each user role is listed"]}
/>

## Frequently asked questions

<FAQ>
  <FAQItem question="A question readers actually ask?">
    A direct answer in one or two short paragraphs.
  </FAQItem>
</FAQ>

<RelatedProject slug="hse-management-system" note="Optional one-line context." />

<ServiceCTA service="operational-and-technical-software" heading="Optional" body="Optional" />

<References>
1. [Source title, publisher](https://example.org/…)
2. [Another source](https://example.org/…)
</References>
```

Notes:

- **Callouts** are deliberately quiet (left accent, small label; only
  warnings have an icon). Use them sparingly, not for every paragraph.
- **FAQ:** put a normal `## Frequently asked questions` heading above `<FAQ>`
  so it gets an anchor and a contents entry. No FAQ structured data is added.
- **Service CTA:** a closing CTA for `primaryService` is added automatically
  after the article. Place `<ServiceCTA />` yourself only to position it
  differently; the automatic one is then skipped, so there is never a duplicate.
  Use one per article.
- **RelatedProject:** shows the project's real status and disclosure from
  `case-studies.ts` (for example SafetyOS: "In development", "Not a Kipeo
  Digital client project"). Do not describe prototypes as client deployments
  in the surrounding text either.
- **References:** use for sources and further reading at the end.

## 9. Draft and publication status

| State | `status` | `publishedAt` | Public? |
|---|---|---|---|
| Draft | `"draft"` | any | No: excluded everywhere |
| Scheduled | `"published"` | a future date | No, until a build on/after that date (Nairobi time) |
| Published | `"published"` | today or earlier | Yes |

See PUBLISHING_GUIDE.md for previews and scheduling.
