import type { InsightSummary } from "@/content/insights";

/**
 * "Continue reading" selection. Each candidate is scored against the
 * current article, in the priority order the editorial brief sets:
 *
 *   shared primary service      +8   (or primary ↔ secondary overlap +3)
 *   shared category             +4
 *   each shared tag             +2   (capped at 3 tags)
 *   recency                      tie-breaker (newest first)
 *
 * The current article and duplicates are excluded. Candidates with no
 * relationship still fill remaining slots by recency, so a new article is
 * never left without suggestions.
 */
export function relatedInsights<T extends InsightSummary>(current: InsightSummary, candidates: T[], limit = 3): T[] {
  const currentTags = new Set(current.tags.map((tag) => tag.toLowerCase()));
  const currentServices = new Set([current.primaryService, ...current.secondaryServices]);
  const seen = new Set<string>([current.slug]);

  const scored: { item: T; score: number }[] = [];
  for (const item of candidates) {
    if (seen.has(item.slug)) continue;
    seen.add(item.slug);

    let score = 0;
    if (item.primaryService === current.primaryService) score += 8;
    else if (currentServices.has(item.primaryService) || item.secondaryServices.includes(current.primaryService)) {
      score += 3;
    }
    if (item.category.id === current.category.id) score += 4;
    const sharedTags = item.tags.filter((tag) => currentTags.has(tag.toLowerCase())).length;
    score += Math.min(sharedTags, 3) * 2;

    scored.push({ item, score });
  }

  return scored
    .sort((a, b) => b.score - a.score || b.item.publishedAt.localeCompare(a.item.publishedAt))
    .slice(0, limit)
    .map((entry) => entry.item);
}
