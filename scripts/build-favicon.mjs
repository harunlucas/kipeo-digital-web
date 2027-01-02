// Rebuilds src/app/favicon.ico (16, 32 and 48px) from the logo colours in
// src/lib/brand.ts and the peak in src/components/layout/brand-mark.tsx.
// Run `npm run favicon` after either changes; `npm test` fails until you do.
import fs from "node:fs";
import sharp from "sharp";
import { brandColors, brandTile } from "../src/lib/brand.ts";

const root = new URL("../", import.meta.url);
const markSource = fs.readFileSync(new URL("src/components/layout/brand-mark.tsx", root), "utf8");
const pathData = (name) => {
  const match = markSource.match(new RegExp(`${name} = "([^"]+)"`));
  if (!match) throw new Error(`${name} not found in brand-mark.tsx`);
  return match[1];
};
const peak = `${pathData("PEAK_SILHOUETTE")} ${pathData("PEAK_OPENING")}`;

// The same artwork as src/app/icon.tsx: a 26px peak on a 32px tile, 7px
// corners. The peak starts on a whole pixel so it stays crisp at 16 and 48px.
const svg = (size) => `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}">
  <rect width="${size}" height="${size}" rx="${(size * 7) / 32}" fill="${brandTile}"/>
  <path transform="translate(${Math.round((size * 3) / 32)} ${Math.round((size * 3) / 32)}) scale(${((size / 32) * 26) / 32})" d="${peak}" fill-rule="evenodd" fill="${brandColors.light.mark}"/>
</svg>`;

const sizes = [16, 32, 48];
const images = await Promise.all(sizes.map((size) => sharp(Buffer.from(svg(size))).png().toBuffer()));

const header = Buffer.alloc(6 + 16 * sizes.length);
header.writeUInt16LE(1, 2); // type: icon
header.writeUInt16LE(sizes.length, 4);
let offset = header.length;
sizes.forEach((size, i) => {
  const entry = 6 + 16 * i;
  header.writeUInt8(size, entry);
  header.writeUInt8(size, entry + 1);
  header.writeUInt16LE(1, entry + 4); // colour planes
  header.writeUInt16LE(32, entry + 6); // bits per pixel
  header.writeUInt32LE(images[i].length, entry + 8);
  header.writeUInt32LE(offset, entry + 12);
  offset += images[i].length;
});

const target = process.argv[2] ?? new URL("src/app/favicon.ico", root);
fs.writeFileSync(target, Buffer.concat([header, ...images]));
console.log(`favicon.ico: ${sizes.join(", ")}px in ${brandColors.light.mark}`);
