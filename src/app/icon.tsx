import { ImageResponse } from "next/og";
import { PEAK_PATH } from "@/components/layout/brand-mark";
import { brandColors, brandTile } from "@/lib/brand";

export const size = { width: 32, height: 32 };
export const contentType = "image/png";

/** The deep-teal Kipeo peak on a warm-ivory tile, so it reads on both light
 *  and dark browser tab strips. The static `favicon.ico` next to this file
 *  is the same artwork at 16, 32 and 48px; run `npm run favicon` to rebuild
 *  it when this changes. */
export default function Icon() {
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
          borderRadius: "7px",
        }}
      >
        <svg width="26" height="26" viewBox="0 0 32 32">
          <path d={PEAK_PATH} fillRule="evenodd" fill={brandColors.light.mark} />
        </svg>
      </div>
    ),
    { ...size },
  );
}
