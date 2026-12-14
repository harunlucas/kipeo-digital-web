import fs from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import { getInsightBySlug } from "@/lib/insights";
import { ogImageSize, renderOgImage } from "@/lib/og-image";

/**
 * Share image for one article (Open Graph and Twitter routes).
 *
 * - `meta.ogImage` set → that 1200×630 PNG/JPG, read from `public/`.
 * - otherwise → the generated Kipeo card with the category and title.
 * - an unknown, draft or scheduled slug → the generic Insights card, so the
 *   image endpoints never reveal an unpublished title.
 */
export async function renderInsightShareImage(slug: string) {
  const result = await getInsightBySlug(slug);
  if (!result || result.insight.unpublished) {
    return renderOgImage({ eyebrow: "Insights", heading: "Practical guides from Kipeo Digital." });
  }

  const { insight } = result;
  if (insight.ogImage) {
    const file = await fs.readFile(path.join(process.cwd(), "public", insight.ogImage));
    const mime = insight.ogImage.endsWith(".png") ? "image/png" : "image/jpeg";
    const src = `data:${mime};base64,${file.toString("base64")}`;
    return new ImageResponse(
      (
        // eslint-disable-next-line @next/next/no-img-element -- Satori renders plain <img>
        <img src={src} alt="" width={ogImageSize.width} height={ogImageSize.height} style={{ objectFit: "cover" }} />
      ),
      { ...ogImageSize },
    );
  }

  return renderOgImage({ eyebrow: insight.category.label, heading: insight.title });
}
