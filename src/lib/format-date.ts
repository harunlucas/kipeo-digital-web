/**
 * Split out from `src/lib/insights.ts` because that module also imports
 * `node:fs`/`node:path` to read the content directory — fine for the server
 * components that call it, but any client component that shows a date
 * (the Insights archive grid) would pull `node:fs` into a browser bundle and
 * fail the build. This formatter has no server-only dependencies.
 *
 * Insight dates are calendar days (`YYYY-MM-DD`), parsed as UTC midnight,
 * so they are formatted in UTC too. Formatting in the visitor's own zone
 * would show the previous day west of Greenwich and make the server and
 * browser render different text.
 */
export function formatInsightDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-GB", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
}

/** Compact form for cards: "25 Aug 2026". */
export function formatInsightDateShort(iso: string): string {
  return new Date(iso).toLocaleDateString("en-GB", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}
