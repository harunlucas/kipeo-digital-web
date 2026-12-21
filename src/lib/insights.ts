import fs from "node:fs";
import path from "node:path";
import type { ComponentType } from "react";
import {
  DEFAULT_AUTHOR_ID,
  TOC_MIN_SECTIONS,
  INSIGHTS_PAGE_SIZE,
  INSIGHTS_TIME_ZONE,
  READING_WORDS_PER_MINUTE,
  insightAuthors,
  insightCategories,
  insightCategoryIds,
  type Insight,
  type InsightCategory,
  type InsightMetaInput,
  type InsightSummary,
  type InsightTocItem,
} from "@/content/insights";
import { formatMetaIssues, insightMetaSchema, insightMetaWarnings } from "@/lib/insight-meta-schema";
import { isPubliclyVisible, readingMinutes, todayIn } from "@/lib/insight-dates";

/**
 * Insights content repository — the only module that knows articles are MDX
 * files. Pages and components call the functions below and receive plain
 * `Insight` / `InsightSummary` objects, so replacing this file with a
 * database-backed implementation (docs/insights/DASHBOARD_ROADMAP.md) leaves
 * every page untouched.
 *
 * Publishing is adding `src/content/insights/<slug>.mdx`. The archive,
 * featured section, pagination, related articles, sitemap and RSS feed all
 * read from here; nothing else needs editing.
 *
 * Visibility rules (enforced here, once):
 *  - `status: "published"` and `publishedAt` on or before today (Nairobi)
 *    → public everywhere.
 *  - drafts and future-dated (scheduled) articles → excluded from every
 *    page, the archive, search data, related articles, the sitemap, the
 *    feed and the share-image routes.
 *  - Preview mode (`INSIGHTS_PREVIEW_DRAFTS=true`, ignored on Vercel
 *    Production) adds them back to the *pages only*, marked "unpublished"
 *    and `noindex`. The sitemap and feed always use the strict list.
 */

const contentDir = path.join(process.cwd(), "src/content/insights");
const publicDir = path.join(process.cwd(), "public");

type InsightModule = {
  default: ComponentType;
  meta: InsightMetaInput;
  toc?: InsightTocItem[];
  wordCount?: number;
  usedComponents?: string[];
};

type LoadedInsight = { insight: Insight; Content: ComponentType };

/** Drafts and scheduled articles appear on pages only when this is on, and never on Vercel Production. */
export function insightsPreviewEnabled(): boolean {
  return process.env.INSIGHTS_PREVIEW_DRAFTS === "true" && process.env.VERCEL_ENV !== "production";
}

function slugsFromDisk(): string[] {
  return fs
    .readdirSync(contentDir)
    .filter((file) => file.endsWith(".mdx") && !file.startsWith("_"))
    .map((file) => file.replace(/\.mdx$/, ""))
    .sort();
}

const warned = new Set<string>();

/** Path segments used by other /insights routes (`/insights/page/2`, `/insights/feed.xml`). */
const RESERVED_SLUGS = new Set(["page", "feed", "feed-xml", "rss", "category", "tag", "search"]);

async function loadOne(slug: string, today: string): Promise<LoadedInsight> {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    throw new Error(`Insights: "${slug}.mdx" — file names must be lowercase kebab-case (they become the URL).`);
  }
  if (RESERVED_SLUGS.has(slug)) {
    throw new Error(`Insights: "${slug}" is reserved by an /insights route. Choose another file name.`);
  }

  const mod = (await import(`@/content/insights/${slug}.mdx`)) as InsightModule;
  const parsed = insightMetaSchema.safeParse(mod.meta);
  if (!parsed.success) {
    throw new Error(`Insights: invalid meta in src/content/insights/${slug}.mdx\n${formatMetaIssues(parsed.error)}`);
  }
  const meta = parsed.data as InsightMetaInput;

  const variantSources = Object.values(meta.imageVariants ?? {}).map((variant) => variant?.src);
  for (const asset of [meta.image?.src, ...variantSources, meta.ogImage]) {
    if (asset && !fs.existsSync(path.join(publicDir, asset))) {
      throw new Error(`Insights: ${slug}.mdx references ${asset}, which is not in public/.`);
    }
  }

  if (!warned.has(slug)) {
    warned.add(slug);
    for (const warning of insightMetaWarnings(parsed.data)) console.warn(`Insights (${slug}): ${warning}`);
  }

  const wordCount = mod.wordCount ?? 0;

  // Table of contents: the compile-time outline, with the article's settings applied.
  const outline = mod.toc ?? [];
  const labels = meta.toc?.labels ?? {};
  for (const id of Object.keys(labels)) {
    if (!outline.some((item) => item.id === id)) {
      throw new Error(`Insights: ${slug}.mdx toc.labels has "${id}", which is not a heading id. Heading ids: ${outline.map((i) => i.id).join(", ")}`);
    }
  }
  const sections = outline.filter((item) => item.depth === 2).length;
  const tocEnabled = meta.toc?.enabled ?? sections >= TOC_MIN_SECTIONS;
  const tocDepth = meta.toc?.depth ?? 3;
  const toc = tocEnabled
    ? outline.filter((item) => item.depth <= tocDepth).map((item) => ({ ...item, label: labels[item.id] ?? item.text }))
    : [];
  const author = insightAuthors[meta.author ?? DEFAULT_AUTHOR_ID];
  const reviewer = meta.reviewer ? insightAuthors[meta.reviewer] : undefined;

  const insight: Insight = {
    id: meta.id,
    slug,
    url: `/insights/${slug}`,
    title: meta.title,
    seoTitle: meta.seoTitle,
    description: meta.description,
    excerpt: meta.excerpt,
    intro: meta.intro ?? meta.description,
    category: insightCategories[meta.category],
    tags: meta.tags,
    primaryService: meta.primaryService,
    secondaryServices: meta.secondaryServices ?? [],
    relatedProjects: meta.relatedProjects ?? [],
    author,
    reviewer,
    publishedAt: meta.publishedAt,
    updatedAt: meta.updatedAt,
    readingMinutes: readingMinutes(wordCount, READING_WORDS_PER_MINUTE, meta.readingTime),
    image: meta.image,
    imageVariants: meta.imageVariants,
    visual: meta.visual,
    visualAlt: meta.visualAlt,
    featured: meta.featured ?? false,
    status: meta.status,
    unpublished: !isPubliclyVisible(meta, today),
    canonicalUrl: meta.canonicalUrl,
    ogImage: meta.ogImage,
    cta: meta.cta,
    toc,
    wordCount,
    usedComponents: mod.usedComponents ?? [],
  };

  return { insight, Content: mod.default };
}

let cached: { key: string; value: Promise<LoadedInsight[]> } | undefined;

/** Every article on disk, validated, newest first. Cached per day in production builds. */
async function loadAll(): Promise<LoadedInsight[]> {
  const today = todayIn(INSIGHTS_TIME_ZONE);
  if (process.env.NODE_ENV === "production" && cached?.key === today) return cached.value;

  const value = (async () => {
    const loaded = await Promise.all(slugsFromDisk().map((slug) => loadOne(slug, today)));
    const ids = new Map<string, string>();
    for (const { insight } of loaded) {
      const clash = ids.get(insight.id);
      if (clash) throw new Error(`Insights: "${insight.slug}" and "${clash}" share the id ${insight.id}. Ids must be unique.`);
      ids.set(insight.id, insight.slug);
    }
    return loaded.sort(
      (a, b) =>
        b.insight.publishedAt.localeCompare(a.insight.publishedAt) || b.insight.id.localeCompare(a.insight.id),
    );
  })();

  cached = { key: today, value };
  return value;
}

/** Strictly public articles, newest first. Use for the sitemap, feed and anything machine-read. */
export async function getPublicInsights(): Promise<Insight[]> {
  return (await loadAll()).filter(({ insight }) => !insight.unpublished).map(({ insight }) => insight);
}

/** Articles the current deployment may render as pages: public ones, plus unpublished ones in preview mode. */
export async function getVisibleInsights(): Promise<Insight[]> {
  if (!insightsPreviewEnabled()) return getPublicInsights();
  return (await loadAll()).map(({ insight }) => insight);
}

export async function getInsightBySlug(slug: string): Promise<LoadedInsight | undefined> {
  const preview = insightsPreviewEnabled();
  const found = (await loadAll()).find(({ insight }) => insight.slug === slug);
  if (!found || (found.insight.unpublished && !preview)) return undefined;
  return found;
}

/** Strips the article-only fields: what the archive's client component and cards receive. */
export function toSummary(insight: Insight): InsightSummary {
  return {
    id: insight.id,
    slug: insight.slug,
    url: insight.url,
    title: insight.title,
    description: insight.description,
    excerpt: insight.excerpt,
    category: insight.category,
    tags: insight.tags,
    primaryService: insight.primaryService,
    secondaryServices: insight.secondaryServices,
    publishedAt: insight.publishedAt,
    updatedAt: insight.updatedAt,
    readingMinutes: insight.readingMinutes,
    image: insight.image,
    imageVariants: insight.imageVariants,
    visual: insight.visual,
    visualAlt: insight.visualAlt,
    featured: insight.featured,
    unpublished: insight.unpublished,
  };
}

/** The newest article marked `featured`, else the newest article. */
export function pickFeatured<T extends { featured: boolean }>(insights: T[]): T | undefined {
  return insights.find((insight) => insight.featured) ?? insights[0];
}

export type InsightArchive = {
  featured?: InsightSummary;
  /** Every visible article (featured included), newest first — the search and filter data. */
  all: InsightSummary[];
  /** The archive without the featured article, newest first (every page's cards). */
  rest: InsightSummary[];
  /** This page's cards: the archive without the featured article, sliced by page. */
  pageItems: InsightSummary[];
  page: number;
  pageCount: number;
  categories: (InsightCategory & { count: number })[];
};

export async function getInsightArchive(page: number): Promise<InsightArchive | undefined> {
  const all = (await getVisibleInsights()).map(toSummary);
  const featured = pickFeatured(all);
  const rest = all.filter((insight) => insight.slug !== featured?.slug);
  const pageCount = Math.max(1, Math.ceil(rest.length / INSIGHTS_PAGE_SIZE));
  if (!Number.isInteger(page) || page < 1 || page > pageCount) return undefined;

  const counts = new Map<string, number>();
  for (const insight of all) counts.set(insight.category.id, (counts.get(insight.category.id) ?? 0) + 1);
  const categories = insightCategoryIds
    .filter((id) => counts.has(id))
    .map((id) => ({ ...insightCategories[id], count: counts.get(id) ?? 0 }));

  return {
    featured,
    all,
    rest,
    pageItems: rest.slice((page - 1) * INSIGHTS_PAGE_SIZE, page * INSIGHTS_PAGE_SIZE),
    page,
    pageCount,
    categories,
  };
}

/** Archive pages that exist for the public (never counts drafts): for the sitemap. */
export async function getPublicArchivePageCount(): Promise<number> {
  const count = (await getPublicInsights()).length;
  return Math.max(1, Math.ceil(Math.max(0, count - 1) / INSIGHTS_PAGE_SIZE));
}

/** Archive page numbers that need their own URL (2…n). Page 1 is /insights. */
export async function getArchivePageNumbers(): Promise<number[]> {
  const archive = await getInsightArchive(1);
  const count = archive?.pageCount ?? 1;
  return Array.from({ length: count - 1 }, (_, index) => index + 2);
}
