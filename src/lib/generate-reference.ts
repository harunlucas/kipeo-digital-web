import { randomInt } from "node:crypto";

const CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // excludes ambiguous 0/O/1/I

/**
 * A non-sequential `PREFIX-XXXXXX` reference. Drawn from `crypto.randomInt`,
 * not derived from any counter, so it never reveals how many submissions
 * exist. 32^6 (~1 billion) combinations.
 */
function generateReference(prefix: string): string {
  let suffix = "";
  for (let i = 0; i < 6; i += 1) {
    suffix += CHARS[randomInt(CHARS.length)];
  }
  return `${prefix}-${suffix}`;
}

/** `KIB-XXXXXX`: an Impact Build application. */
export function generateImpactBuildReference(): string {
  return generateReference("KIB");
}

/** `KD-XXXXXX`: a project enquiry (the /contact form or the Start a Project panel). */
export function generateEnquiryReference(): string {
  return generateReference("KD");
}
