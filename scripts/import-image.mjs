#!/usr/bin/env node
/**
 * Adds an uploaded image to the site.
 *
 *   npm run images:import -- "public/images/draft images/My photo.png" --name workshop-counter
 *   options: --name <kebab-case>   file name (default: made from the upload's name)
 *            --to <folder>         folder in public/images (default: insights)
 *
 * WebP uploads are copied byte for byte. Anything else is converted to WebP,
 * at most 1920px wide. The upload is never changed, moved or deleted, and an
 * existing image is never overwritten. Prints the dimensions and the MDX to
 * paste. Responsive copies are then made by the next dev, build or test run.
 */
import fs from "node:fs";
import path from "node:path";
import { parseArgs } from "node:util";
import sharp from "sharp";

const fail = (message) => {
  console.error(`✖ ${message}`);
  process.exit(1);
};

const { values, positionals } = parseArgs({ allowPositionals: true, options: { name: { type: "string" }, to: { type: "string", default: "insights" } } });
if (positionals.length !== 1) fail('Give one image: npm run images:import -- "path/to/image.png" --name my-image');
const [input] = positionals;
if (!fs.existsSync(input)) fail(`Not found: ${input}`);

const name = (values.name ?? path.parse(input).name).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
if (!name) fail("Give the image a name with --name");
const images = path.resolve("public/images");
const folder = path.resolve(images, values.to);
if (path.relative(images, folder).startsWith("..") || path.isAbsolute(path.relative(images, folder))) fail("--to must be a folder inside public/images");
const target = path.join(folder, `${name}.webp`);
if (fs.existsSync(target)) fail(`${path.relative(".", target)} already exists. Choose another --name`);

const source = fs.readFileSync(input);
const { format } = await sharp(source).metadata();
const data =
  format === "webp"
    ? source
    : await sharp(source).rotate().resize({ width: 1920, withoutEnlargement: true }).webp({ quality: 88, effort: 6, smartSubsample: true }).toBuffer();
fs.mkdirSync(folder, { recursive: true });
fs.writeFileSync(target, data, { flag: "wx" });

const { width, height } = await sharp(data).metadata();
const src = `/images/${path.relative(images, target).split(path.sep).join("/")}`;
console.log(`✔ ${src}  ${width}×${height}  ${Math.round(source.length / 1024)} KB → ${Math.round(data.length / 1024)} KB

<ArticleImage
  src="${src}"
  width={${width}}
  height={${height}}
  alt="Describe what the image shows."
/>`);
