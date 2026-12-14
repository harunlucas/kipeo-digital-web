/**
 * rehype plugin for Insights articles, run at MDX compile time (registered
 * by path in `next.config.ts`; Turbopack needs plugins as resolvable strings,
 * so this file is plain dependency-free ESM).
 *
 * For every compiled `.mdx` it:
 *
 *  1. gives each h2–h4 a stable, unique `id` (lowercase, hyphenated, ASCII;
 *     duplicates become `-2`, `-3`…; an explicit `id` is kept), so heading
 *     anchors are in the server HTML and never shift during hydration;
 *  2. adds three named exports next to `meta`:
 *       export const toc = [{ depth: 2 | 3, id, text }, …]   (h2 + nested h3)
 *       export const wordCount = <number>                     (body text only)
 *       export const usedComponents = ["Callout", …]          (MDX JSX names)
 *
 * The article loader (`src/lib/insights.ts`) reads those exports, so the
 * table of contents, reading time and "did the writer place their own
 * ServiceCTA?" are all derived from the article itself — nothing to keep in
 * sync by hand.
 */

const HEADING = /^h([2-4])$/;

/** Plain text of a hast subtree, including inline code and formatted runs. */
export function textOf(node) {
  if (!node) return "";
  if (node.type === "text" || node.type === "inlineCode") return node.value ?? "";
  if (Array.isArray(node.children)) return node.children.map(textOf).join("");
  return "";
}

/** GitHub-style slug: stable for a given heading text. */
export function slugify(text) {
  const slug = text
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/[\s-]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return slug || "section";
}

/** Returns a function that hands out unique ids, suffixing repeats. */
export function createSlugger() {
  const seen = new Map();
  return (text) => {
    const base = slugify(text);
    const count = seen.get(base) ?? 0;
    seen.set(base, count + 1);
    if (count === 0) return base;
    let candidate = `${base}-${count + 1}`;
    while (seen.has(candidate)) candidate = `${candidate}-1`;
    seen.set(candidate, 1);
    return candidate;
  };
}

function countWords(text) {
  const matches = text.match(/[\p{L}\p{N}][\p{L}\p{N}'’-]*/gu);
  return matches ? matches.length : 0;
}

/** JSON-like value → ESTree expression, for the injected exports. */
function toEstree(value) {
  if (Array.isArray(value)) return { type: "ArrayExpression", elements: value.map(toEstree) };
  if (value !== null && typeof value === "object") {
    return {
      type: "ObjectExpression",
      properties: Object.entries(value).map(([key, val]) => ({
        type: "Property",
        kind: "init",
        method: false,
        shorthand: false,
        computed: false,
        key: { type: "Identifier", name: key },
        value: toEstree(val),
      })),
    };
  }
  return { type: "Literal", value, raw: JSON.stringify(value) };
}

function exportConst(name, value) {
  return {
    type: "mdxjsEsm",
    value: "",
    data: {
      estree: {
        type: "Program",
        sourceType: "module",
        body: [
          {
            type: "ExportNamedDeclaration",
            specifiers: [],
            source: null,
            declaration: {
              type: "VariableDeclaration",
              kind: "const",
              declarations: [
                {
                  type: "VariableDeclarator",
                  id: { type: "Identifier", name },
                  init: toEstree(value),
                },
              ],
            },
          },
        ],
      },
    },
  };
}

export default function rehypeInsightOutline() {
  return (tree) => {
    const slug = createSlugger();
    const toc = [];
    const components = new Set();
    let words = 0;

    const walk = (node, inPre) => {
      if (node.type === "element") {
        const match = HEADING.exec(node.tagName);
        if (match) {
          const text = textOf(node).replace(/\s+/g, " ").trim();
          node.properties = node.properties ?? {};
          const id = node.properties.id ? String(node.properties.id) : slug(text);
          node.properties.id = id;
          const depth = Number(match[1]);
          if (depth <= 3 && text) toc.push({ depth, id, text });
        }
      }

      if (node.type === "mdxJsxFlowElement" || node.type === "mdxJsxTextElement") {
        if (node.name) components.add(node.name);
      }

      if (node.type === "text" && !inPre) words += countWords(node.value ?? "");

      const nextInPre = inPre || (node.type === "element" && node.tagName === "pre");
      if (Array.isArray(node.children)) for (const child of node.children) walk(child, nextInPre);
    };

    walk(tree, false);

    tree.children.unshift(
      exportConst("toc", toc),
      exportConst("wordCount", words),
      exportConst("usedComponents", [...components].sort()),
    );
  };
}
