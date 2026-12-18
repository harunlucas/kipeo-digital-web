// Line breaks (CR, LF, U+2028, U+2029), tabs and other C0/C1 control characters.
const CONTROL_CHARS = new RegExp("[\\u0000-\\u001f\\u007f-\\u009f\\u2028\\u2029]+", "g");

/**
 * Makes visitor-supplied text safe to place in an email header (subject or
 * display name): line breaks, tabs and other control characters become a
 * single space, so no value can start a new header line, and the result is
 * capped in length. Body content is escaped separately (`escapeHtml`).
 */
export function sanitizeHeaderText(value: string, maxLength = 200): string {
  const flattened = value.replace(CONTROL_CHARS, " ").replace(/\s+/g, " ").trim();
  return flattened.length > maxLength ? `${flattened.slice(0, maxLength - 1).trimEnd()}…` : flattened;
}
