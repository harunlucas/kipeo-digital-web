/** Source path → [hash, source width, ...widths with a ready-made copy], written by scripts/optimise-images.mjs. */
export type ImageVariants = Record<string, (string | number)[]>;

/**
 * The smallest ready-made copy at least `width` pixels wide. Falls back to
 * the original when there is none: the copy would not have been smaller, or
 * the image was added after the script last ran.
 */
export function variantUrl(variants: ImageVariants, src: string, width: number): string {
  const entry = Object.hasOwn(variants, src) ? variants[src] : undefined;
  if (!entry) return src;
  const [hash, sourceWidth, ...widths] = entry;
  // Nothing wider than the source exists, so its full width is the most we can offer.
  const wanted = Math.min(width, Number(sourceWidth));
  const chosen = widths.find((available) => Number(available) >= wanted);
  if (chosen === undefined) return src;
  return `${src.replace("/images/", "/optimised/").replace(/\.[^.]+$/, "")}.${hash}-${chosen}.webp`;
}
