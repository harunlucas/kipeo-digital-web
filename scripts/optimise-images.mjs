#!/usr/bin/env node
/**
 * Makes the responsive copies of every image in public/images.
 *
 *   npm run images        (also runs by itself before dev, build and test)
 *
 * For each source it writes resized WebP files to public/optimised/ and lists
 * them in src/generated/image-variants.json, which the next/image loader
 * (src/lib/image-loader.ts) reads. No paid image service is involved.
 *
 * - Sources are only ever read. Nothing in public/images is changed.
 * - Never upscales, never crops. A copy that would not be smaller than its
 *   source is skipped, and the site uses the next size up or the source.
 * - Both outputs are gitignored: they are rebuilt from the sources. File names
 *   carry a hash of the source and these settings, so they cache forever.
 * - Encoded files are kept in .next/cache, which Vercel restores between
 *   builds, so only new or changed images are encoded.
 */
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { createHash } from "node:crypto";
import sharp from "sharp";
import { WIDTHS, isLossless, isSourceImage } from "./lib/images.mjs";

const root = process.cwd();
const sourceDir = path.join(root, "public/images");
const outDir = path.join(root, "public/optimised");
const cacheDir = path.join(root, ".next/cache/image-variants");
const manifestFile = path.join(root, "src/generated/image-variants.json");

/** Photographs. Interface screenshots are saved losslessly and need sharper lettering. */
const PHOTO_QUALITY = 82;
const DETAIL_QUALITY = 90;
const SETTINGS = JSON.stringify({ v: 2, WIDTHS, PHOTO_QUALITY, DETAIL_QUALITY });

sharp.concurrency(1);
sharp.cache(false);

const toPosix = (p) => p.split(path.sep).join("/");
const sources = fs
  .readdirSync(sourceDir, { recursive: true })
  .map(toPosix)
  .filter(isSourceImage)
  .sort();

const manifest = {};
const keep = new Set();
let encoded = 0;

async function optimise(relative) {
  const input = fs.readFileSync(path.join(sourceDir, relative));
  const { width } = await sharp(input).metadata();
  const hash = createHash("sha256").update(SETTINGS).update(input).digest("hex").slice(0, 8);
  const base = `${relative.replace(/\.[^.]+$/, "")}.${hash}`;
  const quality = isLossless(input) ? DETAIL_QUALITY : PHOTO_QUALITY;

  const widths = [];
  // Steps within 10% of the full width add files without saving anything noticeable.
  for (const target of [...WIDTHS.filter((w) => w < width * 0.9), width]) {
    const name = `${base}-${target}.webp`;
    const cached = path.join(cacheDir, name);
    if (!fs.existsSync(cached)) {
      const data = await sharp(input).rotate().resize({ width: target }).webp({ quality, effort: 4, smartSubsample: true }).toBuffer();
      fs.mkdirSync(path.dirname(cached), { recursive: true });
      // Write then rename, so an interrupted run never leaves half a file.
      fs.writeFileSync(`${cached}.tmp`, data);
      fs.renameSync(`${cached}.tmp`, cached);
      encoded += 1;
    }
    const size = fs.statSync(cached).size;
    if (size >= input.length * 0.95) continue;
    const out = path.join(outDir, name);
    if (!fs.existsSync(out) || fs.statSync(out).size !== size) {
      fs.mkdirSync(path.dirname(out), { recursive: true });
      fs.copyFileSync(cached, out);
    }
    keep.add(name);
    widths.push(target);
  }
  if (widths.length) manifest[`/images/${relative}`] = [hash, width, ...widths];
}

const started = Date.now();
const queue = [...sources];
const workers = Math.max(1, Math.min(4, os.availableParallelism()));
await Promise.all(
  Array.from({ length: workers }, async () => {
    for (let next = queue.shift(); next; next = queue.shift()) {
      try {
        await optimise(next);
      } catch (error) {
        throw new Error(`Could not optimise public/images/${next}: ${error.message}`, { cause: error });
      }
    }
  }),
);

// Remove this script's own outputs for sources that changed or went away.
if (fs.existsSync(outDir)) {
  for (const file of fs.readdirSync(outDir, { recursive: true }).map(toPosix)) {
    if (/\.[0-9a-f]{8}-\d+\.webp$/.test(file) && !keep.has(file)) fs.rmSync(path.join(outDir, file));
  }
}

const sorted = Object.fromEntries(Object.entries(manifest).sort(([a], [b]) => (a < b ? -1 : 1)));
const json = `${JSON.stringify(sorted)}\n`;
if (!fs.existsSync(manifestFile) || fs.readFileSync(manifestFile, "utf8") !== json) {
  fs.mkdirSync(path.dirname(manifestFile), { recursive: true });
  fs.writeFileSync(manifestFile, json);
}
console.log(`Images: ${sources.length} sources, ${keep.size} responsive copies (${encoded} newly encoded) in ${((Date.now() - started) / 1000).toFixed(1)}s`);
