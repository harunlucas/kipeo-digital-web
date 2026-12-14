import { z } from "zod";
import { insightAuthors, insightCategoryIds, insightVisualVariants } from "@/content/insights";
import { serviceGroups } from "@/content/service-groups";
import { caseStudies } from "@/content/case-studies";

/**
 * Build-time validation for every article's `export const meta`.
 *
 * The loader (`src/lib/insights.ts`) runs this for each `.mdx` file during
 * `next build` (and on each request in `next dev`). Any error stops the
 * build with the file name and the field at fault, so a malformed article
 * can't reach production. Advisory checks (lengths that hurt search
 * snippets) are returned as warnings and printed, without failing.
 */

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const serviceIds = serviceGroups.map((group) => group.id) as [string, ...string[]];
const authorIds = Object.keys(insightAuthors) as [string, ...string[]];
const projectSlugs = new Set(caseStudies.map((study) => study.slug));

const wordCount = (text: string) => text.trim().split(/\s+/).filter(Boolean).length;

const isRealDate = (value: string) => DATE.test(value) && !Number.isNaN(Date.parse(`${value}T00:00:00Z`));
const date = z.string().refine(isRealDate, "must be a real date written as YYYY-MM-DD");

const image = z.object({
  src: z
    .string()
    .regex(/^\/images\/insights\/[a-z0-9-]+\.(webp|png|jpg|jpeg|avif)$/, "must be /images/insights/<kebab-name>.<webp|png|jpg|avif>"),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  alt: z.string().trim().min(10, "alt text must describe the image (10+ characters)"),
  caption: z.string().trim().min(1).optional(),
  focalPoint: z
    .string()
    .regex(/^(100|[1-9]?\d)% (100|[1-9]?\d)%$/, 'must be two percentages, e.g. "50% 40%"')
    .optional(),
}).strict();

const imageVariants = z
  .object({ featured: image.optional(), card: image.optional(), article: image.optional() })
  .strict();

export const insightMetaSchema = z
  .object({
    id: z.string().regex(/^INS-\d{4}-\d{3}$/, "must look like INS-2026-001"),
    title: z.string().trim().min(10).max(120),
    seoTitle: z.string().trim().min(10).max(70).optional(),
    description: z.string().trim().min(50).max(300),
    excerpt: z
      .string()
      .trim()
      .refine((text) => wordCount(text) >= 12 && wordCount(text) <= 40, "must be 12–40 words (aim for 18–28)")
      .refine((text) => !/(\.\.\.|…)$/.test(text), "must end with a complete sentence, not an ellipsis"),
    intro: z.string().trim().min(50).max(320).optional(),
    category: z.enum(insightCategoryIds),
    tags: z.array(z.string().trim().min(2).max(60)).min(1, "add at least one tag").max(12),
    primaryService: z.enum(serviceIds),
    secondaryServices: z.array(z.enum(serviceIds)).max(3).optional(),
    relatedProjects: z
      .array(z.string().refine((slug) => projectSlugs.has(slug), "is not a case-study slug in src/content/case-studies.ts"))
      .max(3)
      .optional(),
    author: z.enum(authorIds).optional(),
    reviewer: z.enum(authorIds).optional(),
    publishedAt: date,
    updatedAt: date.optional(),
    image: image.optional(),
    imageVariants: imageVariants.optional(),
    visual: z.enum(insightVisualVariants).optional(),
    visualAlt: z.string().trim().min(10).optional(),
    featured: z.boolean().optional(),
    status: z.enum(["draft", "published"]),
    readingTime: z.number().int().min(1).max(120).optional(),
    canonicalUrl: z.string().regex(/^https:\/\/[^\s]+$/, "must be an absolute https:// URL").optional(),
    ogImage: z
      .string()
      .regex(/^\/images\/insights\/[a-z0-9-]+\.(png|jpg|jpeg)$/, "must be a PNG or JPG under /images/insights/")
      .optional(),
    cta: z
      .object({
        heading: z.string().trim().min(5).max(90).optional(),
        body: z.string().trim().min(20).max(320).optional(),
      })
      .strict()
      .optional(),
    toc: z
      .object({
        enabled: z.boolean().optional(),
        depth: z.union([z.literal(2), z.literal(3)]).optional(),
        labels: z.record(z.string(), z.string().trim().min(2).max(60)).optional(),
      })
      .strict()
      .optional(),
  })
  .strict()
  .superRefine((meta, ctx) => {
    if (meta.updatedAt && meta.updatedAt < meta.publishedAt) {
      ctx.addIssue({ code: "custom", path: ["updatedAt"], message: "cannot be earlier than publishedAt" });
    }
    if (meta.visual && !meta.visualAlt) {
      ctx.addIssue({ code: "custom", path: ["visualAlt"], message: "is required when visual is set" });
    }
    if (meta.secondaryServices?.includes(meta.primaryService)) {
      ctx.addIssue({ code: "custom", path: ["secondaryServices"], message: "must not repeat primaryService" });
    }
    if (meta.reviewer && meta.reviewer === (meta.author ?? "kipeo-digital")) {
      ctx.addIssue({ code: "custom", path: ["reviewer"], message: "must be someone other than the author" });
    }
  });

/** Non-blocking advice, printed during the build. */
export function insightMetaWarnings(meta: z.infer<typeof insightMetaSchema>): string[] {
  const warnings: string[] = [];
  const shownTitle = meta.seoTitle ?? meta.title;
  if (`${shownTitle} | Kipeo Digital`.length > 70 && !meta.seoTitle) {
    warnings.push("title is long for search results; consider a seoTitle of about 60 characters");
  }
  const excerptWords = wordCount(meta.excerpt);
  if (excerptWords < 18 || excerptWords > 28) warnings.push(`excerpt is ${excerptWords} words; aim for 18–28`);
  if (meta.description.length > 170) warnings.push(`description is ${meta.description.length} characters; aim for 70–170`);
  if (meta.description.length < 70) warnings.push(`description is ${meta.description.length} characters; aim for 70–170`);
  if (!meta.image && !meta.visual) warnings.push("no image or visual; cards will use the neutral category visual");
  return warnings;
}

/** Formats a zod error as readable lines: `field: message`. */
export function formatMetaIssues(error: z.ZodError): string {
  return error.issues.map((issue) => `  - ${issue.path.join(".") || "(meta)"}: ${issue.message}`).join("\n");
}
