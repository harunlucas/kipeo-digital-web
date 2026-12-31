import type { ServiceGroupId } from "@/content/service-groups";

/**
 * Insights content model.
 *
 * Articles live in `src/content/insights/<slug>.mdx`, each with an
 * `export const meta = { … }` block typed by `InsightMetaInput` below and
 * validated at build time (`src/lib/insight-meta-schema.ts`). Everything a
 * reader sees that can be derived — slug, URL, reading time, table of
 * contents, author details, category label — is derived by the loader in
 * `src/lib/insights.ts`, never written twice.
 *
 * The field names deliberately mirror a future database row (see
 * docs/insights/DASHBOARD_ROADMAP.md), so moving from MDX files to a CMS
 * replaces the loader, not the pages.
 */

/* ------------------------------------------------------------------ */
/* Editorial categories                                                */
/* ------------------------------------------------------------------ */

/**
 * Editorial categories describe what an article is about for a reader.
 * They are intentionally separate from the commercial service an article
 * connects to (`primaryService`): an article about inspection checklists is
 * "Operational & Engineering Software" editorially and may still point to
 * the Operational & Technical Software service.
 *
 * One category per article, chosen by the question the reader brings. The
 * archive shows a filter only for categories with published articles.
 *
 * `studio-insights` is reserved for articles where Kipeo itself is the
 * subject (company, founder and team stories, project journeys, milestones,
 * client engagements, community initiatives, behind the scenes). A guide
 * built around Kipeo's own experience still goes in its topic category. See
 * "Choosing a category" in docs/insights/EDITORIAL_STANDARDS.md.
 */
/** Filter order on /insights ("All" always comes first). */
export const insightCategoryIds = [
  "business-systems-automation",
  "websites-ecommerce",
  "operational-engineering-software",
  "seo-digital-growth",
  "ai-emerging-technology",
  "integrations-infrastructure",
  "studio-insights",
] as const;

export type InsightCategoryId = (typeof insightCategoryIds)[number];

export type InsightCategory = { id: InsightCategoryId; label: string; description: string };

export const insightCategories: Record<InsightCategoryId, InsightCategory> = {
  "business-systems-automation": {
    id: "business-systems-automation",
    label: "Business Systems & Automation",
    description: "Internal tools, approvals, workflow automation and replacing spreadsheets.",
  },
  "operational-engineering-software": {
    id: "operational-engineering-software",
    label: "Operational & Engineering Software",
    description: "Safety, inspection, maintenance, equipment and technical-operations software.",
  },
  "websites-ecommerce": {
    id: "websites-ecommerce",
    label: "Websites & E-commerce",
    description: "Business websites, online stores, content platforms and customer journeys.",
  },
  "seo-digital-growth": {
    id: "seo-digital-growth",
    label: "SEO & Digital Growth",
    description: "Search visibility, measurement, performance and conversion.",
  },
  "integrations-infrastructure": {
    id: "integrations-infrastructure",
    label: "Integrations & Infrastructure",
    description: "APIs, payments, email delivery, hosting, deployment and support.",
  },
  "ai-emerging-technology": {
    id: "ai-emerging-technology",
    label: "AI & Emerging Technology",
    description: "Practical, grounded use of AI and new technology in business systems.",
  },
  "studio-insights": {
    id: "studio-insights",
    label: "Studio Insights",
    description: "Behind the scenes at Kipeo Digital. Meet the people behind our projects, see how we make decisions and follow life at the studio.",
  },
};

/* ------------------------------------------------------------------ */
/* Authors                                                             */
/* ------------------------------------------------------------------ */

/**
 * People and organisations who can be credited as an article's author or
 * reviewer. Only Kipeo Digital exists today. Add a person here only with
 * their agreement and only with details they have confirmed: never invent a
 * name, role, credential or biography.
 */
export type InsightAuthor = {
  id: string;
  type: "Organization" | "Person";
  name: string;
  /** Short role shown beside the name, e.g. "Software engineer". Optional. */
  role?: string;
  /** One or two confirmed sentences. Optional. */
  bio?: string;
  /** Site-relative profile page (used for the byline link and JSON-LD `author.url`). */
  url: string;
};

export const insightAuthors = {
  "kipeo-digital": {
    id: "kipeo-digital",
    type: "Organization",
    name: "Kipeo Digital",
    // The studio's approved description (site-config.ts), shown in the article's author block.
    bio: "A team-led software and digital-product studio in Nairobi, building websites, web apps and business systems for clients working and growing online worldwide.",
    url: "/about",
  },
} as const satisfies Record<string, InsightAuthor>;

export type InsightAuthorId = keyof typeof insightAuthors;

export const DEFAULT_AUTHOR_ID: InsightAuthorId = "kipeo-digital";

/* ------------------------------------------------------------------ */
/* Article visuals                                                     */
/* ------------------------------------------------------------------ */

/**
 * Hand-built SVG/CSS compositions (`src/components/motion/insight-visual.tsx`),
 * one per article that has one. Used when an article has no genuine raster
 * image; articles with neither fall back to a neutral category visual.
 */
export const insightVisualVariants = [
  "custom-vs-off-the-shelf",
  "plan-business-system",
  "website-vs-web-application",
] as const;

export type InsightVisualVariant = (typeof insightVisualVariants)[number];

/** A real image file under `public/images/insights/`. `width`/`height` are its own pixels. */
export type InsightImage = {
  src: string;
  width: number;
  height: number;
  alt: string;
  caption?: string;
  /**
   * The point that must stay in frame when a placement crops the image to
   * its own aspect ratio, as a CSS `object-position` ("50% 40%" = centre,
   * slightly above middle). Defaults to the centre.
   */
  focalPoint?: string;
};

/**
 * Where an article's image appears. The cover (`meta.image`) is used in
 * every placement unless a variant is supplied for it.
 *
 *  - `featured`: the featured-article block on /insights (7:5 frame)
 *  - `card`:     archive and "Continue reading" cards (3:2 frame)
 *  - `article`:  the article page header (shown at its own aspect ratio, uncropped)
 *
 * Social sharing uses `meta.ogImage` (a 1200×630 PNG/JPG) when set, otherwise
 * the generated Kipeo share card.
 */
export const insightImagePlacements = ["featured", "card", "article"] as const;
export type InsightImagePlacement = (typeof insightImagePlacements)[number];
export type InsightImageVariants = Partial<Record<InsightImagePlacement, InsightImage>>;

/** The image for a placement: its variant if supplied, else the cover. */
export function insightImageFor(
  insight: { image?: InsightImage; imageVariants?: InsightImageVariants },
  placement: InsightImagePlacement,
): InsightImage | undefined {
  return insight.imageVariants?.[placement] ?? insight.image;
}

/* ------------------------------------------------------------------ */
/* Authoring metadata (what a writer puts in `export const meta`)      */
/* ------------------------------------------------------------------ */

export type InsightStatus = "draft" | "published";

export type InsightMetaInput = {
  /** Stable id that never changes, even if the slug or title does. Format: `INS-YYYY-NNN`. */
  id: string;
  title: string;
  /** Optional `<title>` override when the H1 is too long for search results (~60 characters). */
  seoTitle?: string;
  /** Meta description: 70–170 characters, specific to this article. */
  description: string;
  /**
   * Short editorial summary for cards and the featured block: complete
   * sentences, about 18–28 words, never cut off. May differ from the SEO
   * `description`.
   */
  excerpt: string;
  /**
   * Optional standfirst under the article H1. Defaults to `description`. Use
   * it when the description would repeat the opening paragraph.
   */
  intro?: string;
  category: InsightCategoryId;
  /** Lowercase topic phrases, used for search, related articles and meta keywords. */
  tags: string[];
  primaryService: ServiceGroupId;
  secondaryServices?: ServiceGroupId[];
  /** Case-study slugs from `src/content/case-studies.ts`. */
  relatedProjects?: string[];
  /** Defaults to Kipeo Digital. */
  author?: InsightAuthorId;
  reviewer?: InsightAuthorId;
  /** `YYYY-MM-DD`. A future date schedules the article (see PUBLISHING_GUIDE.md). */
  publishedAt: string;
  /** `YYYY-MM-DD`. Set by hand only for a substantive update; never automatic. */
  updatedAt?: string;
  /** The cover: a genuine image for this article, used in every placement by default. */
  image?: InsightImage;
  /** Optional per-placement alternatives to the cover (see `InsightImagePlacement`). */
  imageVariants?: InsightImageVariants;
  /** Hand-built visual used when there is no `image`. */
  visual?: InsightVisualVariant;
  /** Accessible description of `visual`. Required when `visual` is set. */
  visualAlt?: string;
  featured?: boolean;
  status: InsightStatus;
  /** Whole minutes. Only to override the automatic estimate (e.g. a code-heavy article). */
  readingTime?: number;
  /** Absolute URL, only when this article was first published elsewhere. */
  canonicalUrl?: string;
  /** A 1200×630 PNG/JPG in `public/` to use instead of the generated share image. */
  ogImage?: string;
  /** Wording for the closing service call to action. Defaults come from the primary service. */
  cta?: { heading?: string; body?: string };
  /** Table of contents settings. All optional; the defaults suit most articles. */
  toc?: InsightTocSettings;
};

export type InsightTocSettings = {
  /** Force the contents on or off. Default: shown when the article has 3+ `##` sections. */
  enabled?: boolean;
  /** 2 = main sections only; 3 = also list `###` subsections (default). */
  depth?: 2 | 3;
  /** Shorter navigation labels keyed by heading id; the heading itself is unchanged. */
  labels?: Record<string, string>;
};

/** Sections needed before a table of contents appears by default. */
export const TOC_MIN_SECTIONS = 3;

/* ------------------------------------------------------------------ */
/* Resolved article (what pages and components receive)               */
/* ------------------------------------------------------------------ */

/** A table of contents entry. `label` is the (possibly shortened) navigation text. */
export type InsightTocItem = { depth: 2 | 3; id: string; text: string; label?: string };

/** Everything a card, the archive search and related-article logic need. Serialisable. */
export type InsightSummary = {
  id: string;
  slug: string;
  url: string;
  title: string;
  description: string;
  excerpt: string;
  category: InsightCategory;
  tags: string[];
  primaryService: ServiceGroupId;
  secondaryServices: ServiceGroupId[];
  publishedAt: string;
  updatedAt?: string;
  readingMinutes: number;
  image?: InsightImage;
  imageVariants?: InsightImageVariants;
  visual?: InsightVisualVariant;
  visualAlt?: string;
  featured: boolean;
  /** True only for drafts/scheduled articles shown in preview mode. */
  unpublished: boolean;
};

export type Insight = InsightSummary & {
  seoTitle?: string;
  /** Standfirst under the H1 (`intro ?? description`). */
  intro: string;
  relatedProjects: string[];
  author: InsightAuthor;
  reviewer?: InsightAuthor;
  status: InsightStatus;
  canonicalUrl?: string;
  ogImage?: string;
  cta?: { heading?: string; body?: string };
  /** Entries to show (depth and labels applied); empty when the contents are off. */
  toc: InsightTocItem[];
  wordCount: number;
  usedComponents: string[];
};

/* ------------------------------------------------------------------ */
/* Archive settings                                                    */
/* ------------------------------------------------------------------ */

/** Cards per archive page (/insights, /insights/page/2, …). */
export const INSIGHTS_PAGE_SIZE = 6;

/** Average adult silent-reading speed for non-fiction, used for reading time. */
export const READING_WORDS_PER_MINUTE = 225;

/** Publication dates are calendar days in the studio's own time zone. */
export const INSIGHTS_TIME_ZONE = "Africa/Nairobi";
