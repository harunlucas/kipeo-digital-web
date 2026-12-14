/**
 * Publication-date helpers for Insights. Dates are calendar days
 * (`YYYY-MM-DD`) in the studio's time zone, compared as strings, so there
 * is no hidden UTC shift: an article dated 2027-01-10 becomes public on the
 * first build or revalidation on or after 10 January in Nairobi.
 */

/** Today's date as `YYYY-MM-DD` in the given IANA time zone. */
export function todayIn(timeZone: string, now: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}`;
}

/** Published and not scheduled for a later day. */
export function isPubliclyVisible(meta: { status: string; publishedAt: string }, today: string): boolean {
  return meta.status === "published" && meta.publishedAt <= today;
}

/** Whole minutes, at least one; an explicit override wins. */
export function readingMinutes(wordCount: number, wordsPerMinute: number, override?: number): number {
  if (override) return override;
  return Math.max(1, Math.ceil(wordCount / wordsPerMinute));
}
