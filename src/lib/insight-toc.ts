import type { InsightTocItem } from "@/content/insights";

/** Nests each h3 under the h2 before it (an h3 before any h2 starts its own group). */
export function groupToc(items: InsightTocItem[]) {
  const groups: { item: InsightTocItem; children: InsightTocItem[] }[] = [];
  for (const item of items) {
    if (item.depth === 2 || groups.length === 0) groups.push({ item, children: [] });
    else groups[groups.length - 1].children.push(item);
  }
  return groups;
}
