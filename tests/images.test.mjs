// The responsive images: the loader's choice of file, and the files themselves.
// `npm test` runs scripts/optimise-images.mjs first, so the copies exist here.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { variantUrl } from "../src/lib/image-variants.ts";
import { WIDTHS, isSourceImage } from "../scripts/lib/images.mjs";

const variants = JSON.parse(fs.readFileSync("src/generated/image-variants.json", "utf8"));
const sources = fs
  .readdirSync("public/images", { recursive: true })
  .map((file) => file.split(path.sep).join("/"))
  .filter(isSourceImage);

test("the loader picks the smallest copy that is wide enough", () => {
  const sample = { "/images/a/b.webp": ["abcd1234", 1600, 640, 1080, 1600] };
  const pick = (width, src = "/images/a/b.webp") => variantUrl(sample, src, width);
  assert.equal(pick(256), "/optimised/a/b.abcd1234-640.webp");
  assert.equal(pick(640), "/optimised/a/b.abcd1234-640.webp");
  assert.equal(pick(828), "/optimised/a/b.abcd1234-1080.webp");
  assert.equal(pick(1920), "/optimised/a/b.abcd1234-1600.webp", "never wider than the source");
  assert.equal(pick(640, "/images/new.webp"), "/images/new.webp", "unknown images are served as they are");
  assert.equal(pick(640, "constructor"), "constructor");
  assert.equal(variantUrl({ "/images/c.webp": ["abcd1234", 1600, 640] }, "/images/c.webp", 1280), "/images/c.webp", "falls back to the original");
});

test("every image has a phone-sized copy that is lighter than its source", () => {
  assert.ok(sources.length > 0);
  for (const file of sources) {
    const entry = variants[`/images/${file}`];
    if (!entry) {
      assert.ok(fs.statSync(`public/images/${file}`).size < 60_000, `${file} has no responsive copies; run npm run images`);
      continue;
    }
    const url = variantUrl(variants, `/images/${file}`, 640);
    const bytes = fs.statSync(`public${url}`).size;
    assert.ok(bytes <= 160_000, `${url} is ${Math.round(bytes / 1000)} KB, too heavy for a phone`);
  }
});

test("copies keep their source's proportions and are never upscaled", async () => {
  const check = async (file) => {
    const entry = variants[`/images/${file}`];
    if (!entry) return;
    const [hash, sourceWidth, ...widths] = entry;
    const source = await sharp(`public/images/${file}`).metadata();
    assert.equal(source.width, sourceWidth, file);
    for (const width of widths) {
      assert.ok(width === source.width || (WIDTHS.includes(width) && width < source.width), `${file} at ${width}`);
      const copy = await sharp(`public/optimised/${file.replace(/\.[^.]+$/, "")}.${hash}-${width}.webp`).metadata();
      assert.equal(copy.width, width, file);
      assert.ok(Math.abs(copy.height - (source.height * width) / source.width) <= 1, `${file} at ${width} changed shape`);
    }
  };
  const queue = [...sources];
  await Promise.all(Array.from({ length: 4 }, async () => { for (let f = queue.shift(); f; f = queue.shift()) await check(f); }));
});

test("published images are WebP and a sensible size", () => {
  for (const file of sources) {
    assert.match(file, /\.webp$/, `${file}: add images with npm run images:import`);
    assert.ok(fs.statSync(`public/images/${file}`).size <= 2_000_000, `${file} is over 2 MB`);
  }
});
