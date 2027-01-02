// Tests for the Kipeo Digital logo identity: the approved colours are held
// once for CSS (src/app/globals.css) and once for the raster routes and
// emails (src/lib/brand.ts); these fail if the two drift apart, if the peak
// geometry changes, or if a brand asset falls back to a hard-coded colour.
// Run with `npm test`.
import "./support/alias-hooks.mjs";
import { test, describe } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import sharp from "sharp";

const { brandColors, brandTile } = await import("../src/lib/brand.ts");
const { emailLayout } = await import("../src/lib/email/template-helpers.ts");

const read = (file) => fs.readFileSync(new URL(`../${file}`, import.meta.url), "utf8");
const css = read("src/app/globals.css");

/** The value of `name` inside the first rule block whose selector is `selector`. */
function cssVar(selector, name) {
  const start = css.indexOf(`${selector} {`);
  assert.notEqual(start, -1, `${selector} block not found`);
  const block = css.slice(start, css.indexOf("\n}", start));
  const match = block.match(new RegExp(`${name}:\\s*([^;]+);`));
  assert.ok(match, `${name} not set in ${selector}`);
  return match[1].trim().toLowerCase();
}

/** WCAG contrast ratio between two `#rrggbb` colours. */
function contrast(a, b) {
  const luminance = (hex) => {
    const [r, g, bl] = [1, 3, 5].map((i) => {
      const c = parseInt(hex.slice(i, i + 2), 16) / 255;
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

describe("brand colours", () => {
  test("match the approved palette", () => {
    assert.deepEqual(brandColors, {
      light: { mark: "#015a53", name: "#171a1d" },
      dark: { mark: "#2dd4bf", name: "#f7f5ec" },
    });
  });

  test("CSS tokens match src/lib/brand.ts in both themes", () => {
    assert.equal(cssVar(":root", "--kd-brand-mark"), brandColors.light.mark);
    assert.equal(cssVar(":root", "--kd-brand-name"), brandColors.light.name);
    assert.equal(cssVar(':root[data-theme="dark"]', "--kd-brand-mark"), brandColors.dark.mark);
    assert.equal(cssVar(':root[data-theme="dark"]', "--kd-brand-name"), brandColors.dark.name);
    assert.equal(cssVar(":root", "--color-brand-mark-reversed"), brandColors.dark.mark);
    assert.equal(cssVar(":root", "--color-brand-name-reversed"), brandColors.dark.name);
  });

  test("read at AA text contrast on the surfaces they sit on", () => {
    for (const color of Object.values(brandColors.light)) assert.ok(contrast(color, brandTile) >= 4.5, color);
    // The dark-theme page and the Ink footer.
    for (const color of Object.values(brandColors.dark)) {
      for (const surface of ["#171a1e", "#0d1117"]) assert.ok(contrast(color, surface) >= 4.5, `${color} on ${surface}`);
    }
  });
});

describe("brand components and assets", () => {
  test("the peak geometry is unchanged", () => {
    const source = read("src/components/layout/brand-mark.tsx");
    assert.match(source, /PEAK_SILHOUETTE = "M1\.5 28\.5 L11 14 L14\.5 18 L19\.5 3\.5 L30\.5 28\.5 Z"/);
    assert.match(source, /PEAK_OPENING = "M19\.5 14 L24\.3 23\.5 L14\.7 23\.5 Z"/);
  });

  test("BrandMark and Wordmark colour only from the brand tokens", () => {
    const source = read("src/components/layout/brand-mark.tsx");
    for (const utility of ["fill-brand-mark", "fill-brand-mark-reversed", "text-brand-name", "text-brand-name-reversed", "text-brand-mark", "text-brand-mark-reversed"]) {
      assert.ok(source.includes(`"${utility}"`), `${utility} missing`);
    }
    assert.doesNotMatch(source, /#[0-9a-f]{3,8}\b/i, "no hard-coded colours in the brand components");
  });

  test("raster brand routes use src/lib/brand.ts and the shared peak path", () => {
    for (const file of ["src/app/icon.tsx", "src/app/apple-icon.tsx", "src/app/email/logo.png/route.tsx", "src/lib/og-image.tsx"]) {
      const source = read(file);
      assert.match(source, /from "@\/lib\/brand"/, `${file} should import brand colours`);
      assert.match(source, /d=\{PEAK_PATH\}/, `${file} should draw the shared peak`);
    }
  });

  test("favicon.ico is built from the current mark colour (run `npm run favicon`)", async () => {
    const ico = fs.readFileSync(new URL("../src/app/favicon.ico", import.meta.url));
    assert.equal(ico.readUInt16LE(4), 3);
    for (let i = 0; i < 3; i++) {
      const entry = 6 + 16 * i;
      const start = ico.readUInt32LE(entry + 12);
      const png = ico.subarray(start, start + ico.readUInt32LE(entry + 8));
      const pixels = await sharp(png).ensureAlpha().raw().toBuffer();
      const counts = new Map();
      for (let p = 0; p < pixels.length; p += 4) {
        const hex = `#${pixels.subarray(p, p + 3).toString("hex")}`;
        if (pixels[p + 3] === 255 && hex !== brandTile) counts.set(hex, (counts.get(hex) ?? 0) + 1);
      }
      const [main] = [...counts].sort((a, b) => b[1] - a[1])[0];
      assert.equal(main, brandColors.light.mark, `${ico[entry]}px frame`);
    }
  });

  test("the email wordmark uses the light brand colours", () => {
    const html = emailLayout({ title: "Test", preheader: "Test", bodyHtml: "" });
    assert.ok(html.includes(`color:${brandColors.light.name};">Kipeo <span style="color:${brandColors.light.mark};">Digital</span>`));
  });
});
