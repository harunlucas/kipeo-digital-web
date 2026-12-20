#!/usr/bin/env node
/**
 * Post-build checks for Insights, run against a production server:
 *
 *   npm run build && npm run start          (in one terminal)
 *   npm run verify:insights                 (in another; BASE_URL defaults to http://localhost:3000)
 *
 * Verifies what readers and crawlers actually receive: drafts excluded
 * everywhere, one H1 per page, self-canonicals on the production domain,
 * JSON-LD that parses and matches the visible page, table-of-contents
 * anchors that exist, internal links that resolve, the sitemap, the RSS
 * feed and archive redirects. Exits non-zero on any failure.
 */
import fs from "node:fs";
import path from "node:path";

const BASE = (process.env.BASE_URL ?? "http://localhost:3000").replace(/\/$/, "");
const SITE = "https://kipeodigital.com";
const failures = [];
const passes = [];
const check = (ok, label) => (ok ? passes : failures).push(label);

const linkCache = new Map();
async function status(pathname) {
  if (!linkCache.has(pathname)) {
    linkCache.set(
      pathname,
      fetch(BASE + pathname, { redirect: "manual" }).then((r) => r.status),
    );
  }
  return linkCache.get(pathname);
}

async function get(pathname) {
  const response = await fetch(BASE + pathname, { redirect: "manual" });
  return { status: response.status, headers: response.headers, text: await response.text() };
}

const all = (html, regex) => [...html.matchAll(regex)];
const attr = (tag, name) => tag.match(new RegExp(`${name}="([^"]*)"`))?.[1];
const decode = (s) =>
  s.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
const stripTags = (s) => decode(s.replace(/<!--.*?-->/g, "").replace(/<[^>]+>/g, "")).replace(/\s+/g, " ").trim();

function jsonLd(html) {
  return all(html, /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g).map((m) => JSON.parse(m[1]));
}

function draftSlugs() {
  const dir = path.join(process.cwd(), "src/content/insights");
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".mdx"))
    .filter((f) => {
      const source = fs.readFileSync(path.join(dir, f), "utf8");
      const status = source.match(/"?status"?:\s*"(\w+)"/)?.[1];
      const date = source.match(/"?publishedAt"?:\s*"([\d-]+)"/)?.[1] ?? "";
      const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Nairobi" }).format(new Date());
      return status !== "published" || date > today;
    })
    .map((f) => f.replace(/\.mdx$/, ""));
}

async function checkPage(pathname, { kind }) {
  const page = await get(pathname);
  check(page.status === 200, `${pathname} returns 200 (got ${page.status})`);
  const html = page.text;

  const h1s = all(html, /<h1[\s>]/g).length;
  check(h1s === 1, `${pathname} has exactly one <h1> (found ${h1s})`);

  const canonical = attr(html.match(/<link rel="canonical"[^>]*>/)?.[0] ?? "", "href");
  check(canonical === `${SITE}${pathname}`, `${pathname} canonical is ${SITE}${pathname} (got ${canonical})`);

  const title = stripTags(html.match(/<title>([\s\S]*?)<\/title>/)?.[1] ?? "");
  check(title.length > 10 && title.endsWith("| Kipeo Digital"), `${pathname} has a branded <title> ("${title}")`);
  const description = attr(html.match(/<meta name="description"[^>]*>/)?.[0] ?? "", "content");
  check(Boolean(description && description.length >= 50), `${pathname} has a meta description`);

  check(!/kipeo-digital-web\.vercel\.app/.test(html), `${pathname} has no old vercel.app domain`);
  check(/application\/rss\+xml/.test(html), `${pathname} links the RSS feed`);

  const ld = jsonLd(html);
  check(ld.length > 0, `${pathname} JSON-LD parses (${ld.length} blocks)`);

  // Duplicate ids break anchors and ARIA references.
  const ids = all(html, /\sid="([^"]+)"/g).map((m) => m[1]);
  const duplicates = ids.filter((id, i) => ids.indexOf(id) !== i);
  check(duplicates.length === 0, `${pathname} has unique element ids${duplicates.length ? ` (duplicates: ${[...new Set(duplicates)].join(", ")})` : ""}`);

  // Every in-page anchor must have a target.
  const anchors = [...new Set(all(html, /href="#([^"]+)"/g).map((m) => decodeURIComponent(m[1])))];
  const missing = anchors.filter((a) => !ids.includes(a));
  check(missing.length === 0, `${pathname} in-page anchors resolve${missing.length ? ` (missing: ${missing.join(", ")})` : ""}`);

  // Internal links resolve (200, or a deliberate redirect).
  const internal = [
    ...new Set(
      all(html, /<a [^>]*href="(\/[^"#?]*)/g)
        .map((m) => decode(m[1]))
        .filter((href) => !href.startsWith("//")),
    ),
  ];
  for (const href of internal) {
    const code = await status(href);
    check(code === 200 || code === 308, `${pathname} → ${href} resolves (${code})`);
  }

  if (kind === "article") {
    const posting = ld.find((node) => node["@type"] === "BlogPosting");
    check(Boolean(posting), `${pathname} has BlogPosting JSON-LD`);
    const h1 = stripTags(html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1] ?? "");
    check(posting?.headline === h1, `${pathname} BlogPosting headline matches the H1`);
    const header = html.slice(html.indexOf("<h1"));
    const published = attr(header.match(/<time [^>]*>/)?.[0] ?? "", "dateTime");
    check(posting?.datePublished === published, `${pathname} datePublished matches the visible date (${published})`);
    check(posting?.mainEntityOfPage?.["@id"] === `${SITE}${pathname}`, `${pathname} BlogPosting mainEntityOfPage is the canonical URL`);
    check(Boolean(posting?.author?.name && posting?.publisher?.name), `${pathname} BlogPosting has author and publisher`);
    const crumbs = ld.find((node) => node["@type"] === "BreadcrumbList");
    check(crumbs?.itemListElement?.length === 3, `${pathname} has a three-level BreadcrumbList`);
    check(/property="og:type" content="article"/.test(html), `${pathname} og:type is article`);
    check(/property="article:published_time"/.test(html), `${pathname} has article:published_time`);
    check(/name="twitter:card" content="summary_large_image"/.test(html), `${pathname} has a large Twitter card`);
    const og = attr(html.match(/<meta property="og:image"[^>]*>/)?.[0] ?? "", "content") ?? "";
    check(og.startsWith(`${SITE}${pathname}/opengraph-image`), `${pathname} og:image is article-specific`);
    check(/id="article-body"/.test(html), `${pathname} article body is server-rendered`);
    const bodyStart = html.indexOf('id="article-body"');
    const body = html.slice(bodyStart, html.indexOf("</article>", bodyStart));
    const bodyHeadings = all(body, /<h[234][\s>][^>]*>/g).map((m) => m[0]);
    const withoutId = bodyHeadings.filter((tag) => !/\sid="[^"]+"/.test(tag));
    check(bodyHeadings.length > 0 && withoutId.length === 0, `${pathname} every body heading has an id (${bodyHeadings.length})`);
    const ogImage = await fetch(og.replace(SITE, BASE));
    check(ogImage.status === 200 && ogImage.headers.get("content-type") === "image/png", `${pathname} share image renders`);
  } else {
    check(Boolean(ld.find((node) => node["@type"] === "Blog")), `${pathname} has Blog JSON-LD`);
  }

  return html;
}

async function main() {
  const drafts = draftSlugs();

  const feed = await get("/insights/feed.xml");
  check(feed.status === 200 && /application\/rss\+xml/.test(feed.headers.get("content-type") ?? ""), "feed.xml is served as RSS");
  const feedUrls = all(feed.text, /<link>([^<]+)<\/link>/g).map((m) => m[1]).filter((u) => u.includes("/insights/"));
  check(feedUrls.length > 0, `feed lists articles (${feedUrls.length})`);

  const sitemap = await get("/sitemap.xml");
  const sitemapUrls = all(sitemap.text, /<loc>([^<]+)<\/loc>/g).map((m) => m[1]);
  for (const url of feedUrls) check(sitemapUrls.includes(url), `sitemap includes ${url}`);
  check(!sitemapUrls.some((u) => u.includes("vercel.app")), "sitemap uses the production domain only");

  const archive = await checkPage("/insights", { kind: "archive" });
  // Every article must be reachable from some archive page's server HTML.
  const laterPages = [...new Set(all(archive, /href="\/insights\/page\/(\d+)"/g).map((m) => m[1]))];
  const laterHtml = await Promise.all(laterPages.map(async (n) => (await get(`/insights/page/${n}`)).text));
  const archiveHtml = [archive, ...laterHtml].join("\n");
  for (const url of feedUrls) {
    const href = url.replace(SITE, "");
    check(archiveHtml.includes(`href="${href}"`), `the archive pages link to ${href} in their server HTML`);
  }

  // Card excerpts: complete sentences, never clipped or ellipsised.
  const excerpts = all(archive, /<article class="group relative flex h-full flex-col">[\s\S]*?<p class="mt-3 flex-1[^"]*">([\s\S]*?)<\/p>/g).map((m) => stripTags(m[1]));
  check(excerpts.length > 0, `archive cards render excerpts (${excerpts.length})`);
  for (const text of excerpts) {
    const words = text.split(/\s+/).length;
    check(/[.!?]$/.test(text) && !/…|\.\.\.$/.test(text) && words >= 12 && words <= 40, `card excerpt is complete (${words} words): "${text.slice(0, 50)}…"`);
  }
  check(!/line-clamp/.test(archive), "card excerpts are not clamped");
  check(archive.includes(">Explore insights<"), 'archive heading reads "Explore insights"');

  for (const url of feedUrls) await checkPage(url.replace(SITE, ""), { kind: "article" });

  for (const slug of drafts) {
    check((await status(`/insights/${slug}`)) === 404, `draft "${slug}" page is 404`);
    check(!feed.text.includes(slug), `draft "${slug}" is not in the feed`);
    check(!sitemap.text.includes(slug), `draft "${slug}" is not in the sitemap`);
    check(!archive.includes(slug), `draft "${slug}" is not in /insights (HTML or search data)`);
  }
  check(drafts.length > 0, `at least one draft fixture exists to test exclusion (${drafts.join(", ") || "none"})`);

  const pageOne = await fetch(`${BASE}/insights/page/1`, { redirect: "manual" });
  check(pageOne.status === 308 && pageOne.headers.get("location")?.endsWith("/insights"), "/insights/page/1 redirects to /insights");
  const pageCount = (archive.match(/aria-label="Archive pages"/) ? all(archive, /href="\/insights\/page\/(\d+)"/g).length + 1 : 1);
  check((await status(`/insights/page/${pageCount + 1}`)) === 404, `/insights/page/${pageCount + 1} (past the end) is 404`);

  const robots = await get("/robots.txt");
  check(/Sitemap: https:\/\/kipeodigital\.com\/sitemap\.xml/.test(robots.text), "robots.txt points to the production sitemap");
  check(!/Disallow: \/insights/.test(robots.text), "robots.txt does not block /insights");

  for (const line of failures) console.log(`✖ ${line}`);
  console.log(`\n${passes.length} passed, ${failures.length} failed`);
  process.exit(failures.length ? 1 : 0);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
