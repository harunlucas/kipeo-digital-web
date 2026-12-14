/**
 * Shared Insights presentation rules, so cards, the featured block, related
 * projects and "Continue reading" stay identical without per-component
 * tweaks. Change a rule here and every current and future article follows.
 */

/**
 * Title links: no resting underline; on hover of the card (`group`) or
 * keyboard focus inside it, the title turns teal and takes a thin underline.
 * The `::after` overlay stretches the link over its `relative` container so
 * the whole card is one click target with one tab stop; `.stretched-link`
 * (globals.css) moves the focus ring from the text to that overlay.
 */
export const titleLinkClass =
  "stretched-link rounded-sm decoration-teal-strong/50 decoration-1 underline-offset-[0.2em] transition-colors duration-200 motion-reduce:transition-none group-hover:text-teal-strong group-hover:underline group-has-[:focus-visible]:text-teal-strong group-has-[:focus-visible]:underline after:absolute after:inset-0 after:rounded-2xl focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-focus";

/** Secondary cue ("Read article →") that follows the title's hover/focus colour. */
export const cueClass =
  "transition-colors duration-200 motion-reduce:transition-none group-hover:text-teal-strong group-has-[:focus-visible]:text-teal-strong";

/**
 * Grid columns for a list of article cards. Three or more fill a 1/2/3
 * column grid; two sit side by side from tablet up; a single card keeps a
 * readable width instead of stretching or leaving two empty columns.
 */
export function cardGridColumns(count: number): string {
  if (count >= 3) return "sm:grid-cols-2 lg:grid-cols-3";
  if (count === 2) return "sm:grid-cols-2";
  return "max-w-xl";
}

/** Gaps shared by every card grid. */
export const cardGridGaps = "gap-x-8 gap-y-12";
