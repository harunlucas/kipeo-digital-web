// Unit tests for the Work portfolio: draft visibility, the homepage
// line-up and the guard rails on client (growth) case studies.
// Run with `npm test`.
import "./support/alias-hooks.mjs";
import { test, afterEach } from "node:test";
import assert from "node:assert/strict";

const { caseStudies, growthCaseStudies, isGrowthStudy } = await import("../src/content/case-studies.ts");
const { isVisible, publishedCaseStudies, visibleCaseStudies, workPreviewEnabled } = await import(
  "../src/lib/work-visibility.ts"
);
const { getFeaturedWork } = await import("../src/content/home-work.ts");

const ORIGINAL = { preview: process.env.WORK_PREVIEW_DRAFTS, vercel: process.env.VERCEL_ENV };

function setEnv({ preview, vercel }) {
  if (preview === undefined) delete process.env.WORK_PREVIEW_DRAFTS;
  else process.env.WORK_PREVIEW_DRAFTS = preview;
  if (vercel === undefined) delete process.env.VERCEL_ENV;
  else process.env.VERCEL_ENV = vercel;
}

afterEach(() => setEnv(ORIGINAL));

// A synthetic draft, so the gate stays tested whether or not any real entry is a draft.
const drafts = [{ ...caseStudies[0], slug: "draft-example", publication: "draft" }];
const slugs = (list) => list.map((study) => study.slug);

test("draft case studies are hidden unless work preview is on", () => {
  setEnv({});
  assert.equal(workPreviewEnabled(), false);
  for (const draft of drafts) assert.equal(isVisible(draft), false, draft.slug);

  setEnv({ preview: "true" });
  for (const draft of drafts) assert.equal(isVisible(draft), true, draft.slug);
});

test("work preview is ignored on Vercel Production", () => {
  setEnv({ preview: "true", vercel: "production" });
  assert.equal(workPreviewEnabled(), false);
  for (const draft of drafts) assert.equal(isVisible(draft), false, draft.slug);
});

test("the sitemap list includes every published case study and no drafts", () => {
  const published = slugs(publishedCaseStudies());
  for (const study of caseStudies) {
    assert.equal(published.includes(study.slug), (study.publication ?? "published") === "published", study.slug);
  }
});

test("every existing project keeps its public page", () => {
  setEnv({});
  const visible = slugs(visibleCaseStudies());
  for (const slug of [
    "bushlite-wifi",
    "hse-management-system",
    "cnc-learning-system",
    "cynthiamueni",
    "harunlucas",
    "lorex-enterprises",
    "safetec-solutions",
  ]) {
    assert.ok(visible.includes(slug), slug);
  }
});

test("the homepage shows the intended line-up once every featured study is published", () => {
  setEnv({});
  assert.deepEqual(slugs(getFeaturedWork()), ["hse-management-system", "lorex-enterprises", "bushlite-wifi"]);
});

test("client case studies are well formed and claim only marketing and SEO", () => {
  assert.deepEqual(slugs(growthCaseStudies), ["lorex-enterprises", "safetec-solutions"]);
  for (const study of caseStudies.filter((item) => item.group === "growth")) {
    assert.ok(isGrowthStudy(study), `${study.slug} is missing client, engagement or growth details`);
    assert.match(study.disclosure, /not credited to Kipeo Digital/, study.slug);
    assert.ok(study.engagement.serviceGroups.length > 0, study.slug);
    if (study.client.website) {
      assert.equal(new URL(study.client.website.href).host, study.client.website.host, study.slug);
    }
    assert.match(study.growth.overviewSource.href, /^https:\/\//, study.slug);
    if (study.seo?.title) assert.ok(study.seo.title.length <= 70, `${study.slug} SEO title is too long`);
    if (study.seo?.description) {
      assert.ok(study.seo.description.length <= 160, `${study.slug} meta description is too long`);
    }
  }
});

test("case-study slugs are unique", () => {
  const all = slugs(caseStudies);
  assert.equal(new Set(all).size, all.length);
});
