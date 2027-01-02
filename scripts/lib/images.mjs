/** Shared by optimise-images.mjs, import-image.mjs, next.config.ts and the image tests. */

/** Widths offered to browsers. 384 suits thumbnails; 1920 covers the widest banner. */
export const IMAGE_SIZES = [384];
export const DEVICE_SIZES = [640, 828, 1080, 1280, 1600, 1920];
export const WIDTHS = [...IMAGE_SIZES, ...DEVICE_SIZES];

/**
 * Images that pages show, as paths relative to public/images. Excludes the
 * inbox (never deployed) and "-social" share images, which social networks
 * fetch directly as JPEG or PNG.
 */
export function isSourceImage(relative) {
  return /\.(webp|png|jpe?g|avif)$/i.test(relative) && !relative.startsWith("draft images/") && !/-social\.[^.]+$/i.test(relative);
}

/** True for PNG and lossless WebP: in this project, interface screenshots and line drawings. */
export function isLossless(buffer) {
  if (buffer.readUInt32BE(0) === 0x89504e47) return true;
  if (buffer.toString("latin1", 8, 12) !== "WEBP") return false;
  for (let at = 12; at + 8 <= buffer.length; ) {
    const chunk = buffer.toString("latin1", at, at + 4);
    if (chunk === "VP8L") return true;
    if (chunk === "VP8 ") return false;
    const size = buffer.readUInt32LE(at + 4);
    at += 8 + size + (size & 1);
  }
  return false;
}
