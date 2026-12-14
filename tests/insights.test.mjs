// Unit tests for the Insights logic that runs without Next.js.
// Run with `npm test` (Node's built-in runner; Node 22.18+/24 strips the
// TypeScript types of the imported modules, which use type-only imports).
import { test } from "node:test";
import assert from "node:assert/strict";
import { filterInsights, normaliseSearchText, countByCategory } from "../src/lib/insight-search.ts";
import { relatedInsights } from "../src/lib/insight-related.ts";
import { isPubliclyVisible, readingMinutes, todayIn } from "../src/lib/insight-dates.ts";
import { groupToc } from "../src/lib/insight-toc.ts";
import { createSlugger, slugify, textOf } from "../src/lib/mdx/rehype-insight-outline.mjs";

const category = (id, label) => ({ id, label, description: "" });
const make = (overrides) => ({
  id: "INS-2026-000",
  slug: "a",
  url: "/insights/a",
  title: "Title",
  description: "Description",
  excerpt: "Excerpt",
  category: category("studio-insights", "Studio Insights"),
  tags: [],
  primaryService: "software-and-business-systems",
  secondaryServices: [],
  publishedAt: "2026-01-01",
  readingMinutes: 5,
  featured: false,
  unpublished: false,
  ...overrides,
});

const items = [
  make({
    slug: "spreadsheets",
    title: "Replacing Spreadsheets With a Business System",
    tags: ["workflow automation"],
    category: category("business-systems-automation", "Business Systems & Automation"),
    publishedAt: "2026-03-01",
  }),
  make({
    slug: "store",
    title: "Planning an Online Store",
    excerpt: "Checkout, catalogue and payments for e-commerce.",
    category: category("websites-ecommerce", "Websites & E-commerce"),
    primaryService: "websites-and-commerce",
    publishedAt: "2026-02-01",
  }),
  make({
    slug: "seo",
    title: "Technical SEO Foundations",
    description: "Crawlable pages and résumé of metadata.",
    tags: ["search visibility"],
    category: category("seo-digital-growth", "SEO & Digital Growth"),
    primaryService: "seo-and-digital-growth",
    publishedAt: "2026-01-15",
  }),
];

test("search is case- and accent-insensitive", () => {
  assert.deepEqual(filterInsights(items, { query: "SPREADSHEETS", category: null }).map((i) => i.slug), ["spreadsheets"]);
  assert.deepEqual(filterInsights(items, { query: "resume", category: null }).map((i) => i.slug), ["seo"]);
  assert.equal(normaliseSearchText("  Websites & E-commerce "), "websites and e commerce");
});

test("search matches excerpts, descriptions, categories and tags", () => {
  assert.deepEqual(filterInsights(items, { query: "checkout", category: null }).map((i) => i.slug), ["store"]);
  assert.deepEqual(filterInsights(items, { query: "visibility", category: null }).map((i) => i.slug), ["seo"]);
  assert.deepEqual(filterInsights(items, { query: "e-commerce", category: null }).map((i) => i.slug), ["store"]);
});

test("every query word must match, and title matches rank first", () => {
  assert.deepEqual(filterInsights(items, { query: "store payments", category: null }).map((i) => i.slug), ["store"]);
  assert.deepEqual(filterInsights(items, { query: "store spreadsheets", category: null }), []);
  const ranked = filterInsights(
    [make({ slug: "body", excerpt: "about automation" }), make({ slug: "title", title: "Automation basics" })],
    { query: "automation", category: null },
  );
  assert.deepEqual(ranked.map((i) => i.slug), ["title", "body"]);
});

test("category and keyword filters combine; empty query returns the category", () => {
  assert.deepEqual(
    filterInsights(items, { query: "", category: "websites-ecommerce" }).map((i) => i.slug),
    ["store"],
  );
  assert.deepEqual(filterInsights(items, { query: "seo", category: "websites-ecommerce" }), []);
  assert.equal(filterInsights(items, { query: "   ", category: null }).length, 3);
  assert.equal(countByCategory(items).get("websites-ecommerce"), 1);
});

test("related articles prefer service, then category, then tags, then recency", () => {
  const current = make({
    slug: "current",
    primaryService: "software-and-business-systems",
    category: category("studio-insights", "Studio Insights"),
    tags: ["discovery"],
  });
  const candidates = [
    make({ slug: "recent-unrelated", primaryService: "seo-and-digital-growth", category: category("seo-digital-growth", "SEO"), publishedAt: "2026-12-01" }),
    make({ slug: "same-tag", primaryService: "websites-and-commerce", category: category("websites-ecommerce", "W"), tags: ["Discovery"] }),
    make({ slug: "same-category", primaryService: "websites-and-commerce", category: category("studio-insights", "Studio Insights") }),
    make({ slug: "same-service", primaryService: "software-and-business-systems", category: category("websites-ecommerce", "W") }),
    current,
    make({ slug: "same-service" }),
  ];
  const result = relatedInsights(current, candidates, 3).map((i) => i.slug);
  assert.deepEqual(result, ["same-service", "same-category", "same-tag"]);
  assert.ok(!result.includes("current"));
  assert.equal(new Set(result).size, result.length);
  assert.equal(relatedInsights(current, candidates, 10).length, 4);
});

test("drafts and future-dated articles are not public", () => {
  assert.equal(isPubliclyVisible({ status: "published", publishedAt: "2026-08-25" }, "2026-12-14"), true);
  assert.equal(isPubliclyVisible({ status: "published", publishedAt: "2026-12-14" }, "2026-12-14"), true);
  assert.equal(isPubliclyVisible({ status: "published", publishedAt: "2026-12-15" }, "2026-12-14"), false);
  assert.equal(isPubliclyVisible({ status: "draft", publishedAt: "2026-01-01" }, "2026-12-14"), false);
});

test("today is computed in the studio's time zone", () => {
  // 22:30 UTC on 31 Dec is already 1 Jan in Nairobi (UTC+3).
  assert.equal(todayIn("Africa/Nairobi", new Date("2026-12-31T22:30:00Z")), "2027-01-01");
  assert.equal(todayIn("UTC", new Date("2026-12-31T22:30:00Z")), "2026-12-31");
});

test("reading time rounds up, has a minimum and accepts an override", () => {
  assert.equal(readingMinutes(0, 225), 1);
  assert.equal(readingMinutes(226, 225), 2);
  assert.equal(readingMinutes(1800, 225, 12), 12);
});

test("heading slugs are stable, readable and unique", () => {
  assert.equal(slugify("What “total cost of ownership” really includes"), "what-total-cost-of-ownership-really-includes");
  assert.equal(slugify("SEO & Digital Growth"), "seo-and-digital-growth");
  assert.equal(slugify("Café résumé"), "cafe-resume");
  assert.equal(slugify("!!!"), "section");
  const slug = createSlugger();
  assert.deepEqual([slug("Repeated heading"), slug("Repeated heading"), slug("Repeated heading")], [
    "repeated-heading",
    "repeated-heading-2",
    "repeated-heading-3",
  ]);
  const tricky = createSlugger();
  assert.deepEqual([tricky("A-2"), tricky("A"), tricky("A")], ["a-2", "a", "a-2-1"]);
});

test("heading text includes formatted and inline-code runs", () => {
  const node = {
    type: "element",
    children: [
      { type: "text", value: "Using " },
      { type: "element", tagName: "code", children: [{ type: "text", value: "fetch" }] },
      { type: "element", tagName: "em", children: [{ type: "text", value: " safely" }] },
    ],
  };
  assert.equal(textOf(node), "Using fetch safely");
});

test("table of contents nests h3 under the preceding h2", () => {
  const groups = groupToc([
    { depth: 2, id: "a", text: "A" },
    { depth: 3, id: "a1", text: "A1" },
    { depth: 2, id: "b", text: "B" },
  ]);
  assert.equal(groups.length, 2);
  assert.deepEqual(groups[0].children.map((c) => c.id), ["a1"]);
  assert.equal(groupToc([{ depth: 3, id: "x", text: "X" }]).length, 1);
});
