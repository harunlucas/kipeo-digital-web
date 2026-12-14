import type { InsightCategoryId, InsightSummary } from "@/content/insights";

/**
 * Client-side archive search: pure and synchronous, so it runs instantly in
 * the browser over the published summaries the page already carries (no
 * API, no index service). At a few hundred articles this is still well
 * under a millisecond per keystroke.
 *
 * Matching is case- and accent-insensitive; every word of the query must
 * appear somewhere in the title, excerpt, description, category or tags.
 * Results are ranked (title > tags/category > body text), then newest first.
 */

export type InsightSearchState = { query: string; category: InsightCategoryId | null };

export function normaliseSearchText(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

export function queryTerms(query: string): string[] {
  const normalised = normaliseSearchText(query);
  return normalised ? normalised.split(" ") : [];
}

type Fields = { title: string; tags: string; body: string };

function fieldsOf(item: InsightSummary): Fields {
  return {
    title: normaliseSearchText(item.title),
    tags: normaliseSearchText(`${item.category.label} ${item.tags.join(" ")}`),
    body: normaliseSearchText(`${item.excerpt} ${item.description}`),
  };
}

function scoreTerm(fields: Fields, term: string): number {
  if (fields.title.includes(term)) return 3;
  if (fields.tags.includes(term)) return 2;
  if (fields.body.includes(term)) return 1;
  return 0;
}

export function filterInsights<T extends InsightSummary>(items: T[], state: InsightSearchState): T[] {
  const terms = queryTerms(state.query);
  const inCategory = state.category ? items.filter((item) => item.category.id === state.category) : items;
  if (terms.length === 0) return inCategory;

  const scored: { item: T; score: number; index: number }[] = [];
  inCategory.forEach((item, index) => {
    const fields = fieldsOf(item);
    let score = 0;
    for (const term of terms) {
      const termScore = scoreTerm(fields, term);
      if (termScore === 0) return;
      score += termScore;
    }
    scored.push({ item, score, index });
  });

  return scored.sort((a, b) => b.score - a.score || a.index - b.index).map((entry) => entry.item);
}

/** Article counts per category, for the filter labels. */
export function countByCategory(items: InsightSummary[]): Map<InsightCategoryId, number> {
  const counts = new Map<InsightCategoryId, number>();
  for (const item of items) counts.set(item.category.id, (counts.get(item.category.id) ?? 0) + 1);
  return counts;
}
