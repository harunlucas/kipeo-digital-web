import { indexedCaseStudies } from "@/content/case-studies";

/**
 * The homepage "Selected work" section shows at most three projects. Choose
 * them here by slug, in display order. Everything shown about a project
 * (title, category, status, teaser, image pair and alt text) comes from its
 * entry in `case-studies.ts`, so the homepage can never disagree with the
 * Work page. New projects are not featured until their slug is added here.
 */
export const FEATURED_WORK_LIMIT = 3;

const featuredSlugs = ["bushlite-wifi", "hse-management-system", "cnc-learning-system"] as const;

export const featuredWork = featuredSlugs.slice(0, FEATURED_WORK_LIMIT).map((slug) => {
  const study = indexedCaseStudies.find((entry) => entry.slug === slug);
  // Fails the build rather than silently dropping a project.
  if (!study) throw new Error(`Featured project "${slug}" is not listed on the Work page.`);
  return study;
});
