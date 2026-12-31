import { ImageResponse } from "next/og";
import { PEAK_PATH } from "@/components/layout/brand-mark";
import { brandColors, brandTile } from "@/lib/brand";

// Built once at build time and served as a static PNG.
export const dynamic = "force-static";

/**
 * The Kipeo peak for transactional emails (`EMAIL_LOGO_URL` in
 * src/lib/email/template-helpers.ts). PNG rather than SVG, because Gmail and
 * Outlook block SVG images. Rendered at 3x the 36px it's shown at, on the
 * warm-ivory tile so it also reads in clients that darken the page.
 */
export function GET() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: brandTile,
          borderRadius: "20px",
        }}
      >
        <svg width="80" height="80" viewBox="0 0 32 32">
          <path d={PEAK_PATH} fillRule="evenodd" fill={brandColors.light.mark} />
        </svg>
      </div>
    ),
    { width: 108, height: 108 },
  );
}
