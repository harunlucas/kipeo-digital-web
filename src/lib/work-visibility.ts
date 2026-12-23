import { caseStudies, type CaseStudy } from "@/content/case-studies";

/**
 * Which case studies the current deployment may show.
 *
 * - Published entries (no `publication`, or "published") appear everywhere.
 * - Draft entries appear only with work preview on: `WORK_PREVIEW_DRAFTS=true`
 *   on a local or Vercel Preview build. It is ignored on Vercel Production
 *   (`VERCEL_ENV=production`) even if set, and the sitemap never lists drafts.
 *   Previewed drafts render with a "noindex" robots tag and an
 *   "Unpublished preview" notice.
 *
 * Server-only: reads `process.env` at build/request time. Mirrors
 * `insightsPreviewEnabled()` in `src/lib/insights.ts`.
 */
export function workPreviewEnabled(): boolean {
  return process.env.WORK_PREVIEW_DRAFTS === "true" && process.env.VERCEL_ENV !== "production";
}

export function isPublished(study: CaseStudy): boolean {
  return (study.publication ?? "published") === "published";
}

/** True when this deployment may render the study (published, or a draft in preview mode). */
export function isVisible(study: CaseStudy): boolean {
  return isPublished(study) || workPreviewEnabled();
}

/** Case studies this deployment may render, in array order. */
export function visibleCaseStudies(): CaseStudy[] {
  return caseStudies.filter(isVisible);
}

/** Only published case studies: for the sitemap and anything indexable. */
export function publishedCaseStudies(): CaseStudy[] {
  return caseStudies.filter(isPublished);
}
