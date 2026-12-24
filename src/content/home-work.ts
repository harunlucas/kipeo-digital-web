import { caseStudies, isGrowthStudy, type CaseStudy } from "@/content/case-studies";
import { isVisible } from "@/lib/work-visibility";

/**
 * The homepage "Selected work" section shows at most three projects. Choose
 * them here by slug, in display order. Everything shown about a project
 * (title, category, status, teaser, image pair and alt text) comes from its
 * entry in `case-studies.ts`, so the homepage can never disagree with the
 * Work page. New projects are not featured until their slug is added here.
 *
 * `featuredSlugs` is the intended line-up. While any of its projects is
 * still a draft (not visible on this deployment), the homepage keeps the
 * `fallbackSlugs` line-up, so the public homepage does not change until
 * every featured case study is approved and published. With work preview on
 * (`WORK_PREVIEW_DRAFTS=true`) the intended line-up shows.
 */
export const FEATURED_WORK_LIMIT = 3;

const featuredSlugs = ["hse-management-system", "safetec-solutions", "bushlite-wifi"] as const;
const fallbackSlugs = ["bushlite-wifi", "hse-management-system", "cnc-learning-system"] as const;

function resolve(slug: string) {
  const study = caseStudies.find((entry) => entry.slug === slug);
  // Fails the build rather than silently dropping a project.
  if (!study) throw new Error(`Featured project "${slug}" is not in case-studies.ts.`);
  if (!study.listing && !isGrowthStudy(study)) {
    throw new Error(`Featured project "${slug}" has neither a Work listing nor a growth story.`);
  }
  return study;
}

export function getFeaturedWork(): CaseStudy[] {
  const intended = featuredSlugs.map(resolve);
  const chosen = intended.every(isVisible) ? intended : fallbackSlugs.map(resolve);
  return chosen.slice(0, FEATURED_WORK_LIMIT);
}
