import variants from "@/generated/image-variants.json";
import { variantUrl, type ImageVariants } from "@/lib/image-variants";

/**
 * The `next/image` loader for the whole site (set in next.config.ts). It
 * points each `srcset` entry at a copy made by scripts/optimise-images.mjs,
 * so Vercel's paid image optimiser is never called. `quality` is decided by
 * that script, per image, so the `quality` prop has no effect here.
 *
 * No "use client": `getImageProps` (insights-hero.tsx) calls it on the server.
 */
export default function imageLoader({ src, width }: { src: string; width: number; quality?: number }) {
  return variantUrl(variants as ImageVariants, src, width);
}
