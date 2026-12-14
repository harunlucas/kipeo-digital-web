import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { formatInsightDate } from "@/lib/format-date";
import type { InsightSummary } from "@/content/insights";
import { InsightMedia } from "./insight-media";
import { cueClass, titleLinkClass } from "./editorial-styles";

/**
 * The featured article on /insights: information left, image right on
 * desktop; image after the text on small screens so the headline is read
 * first.
 *
 * Fully data-driven: whichever article `pickFeatured` returns (newest
 * `featured: true`, else newest), its own metadata supplies the image
 * (`imageVariants.featured` → cover `image` → hand-built `visual` →
 * category fallback), category, title, excerpt, date, reading time and link.
 * Nothing here names an article or an image file.
 *
 * Links: the headline is the one accessible link (a stretched overlay makes
 * the text column clickable). The image has its own link for pointer users,
 * kept out of the tab order and hidden from assistive technology, so keyboard
 * and screen-reader users meet a single "article title" link.
 *
 * Headline: no resting underline. On hover or keyboard focus it turns teal
 * and takes a thin underline; under reduced motion the change is instant.
 *
 * The 7:5 frame matches Kipeo's editorial cover format, so supplied covers
 * show uncropped; other ratios crop around the image's `focalPoint`. The
 * image is lazy: the hero above is the page's LCP image.
 */
export function InsightFeature({ insight }: { insight: InsightSummary }) {
  return (
    <article
      aria-labelledby="featured-article-title"
      className="group relative grid items-center gap-y-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-x-14 xl:gap-x-20"
    >
      <div className="relative lg:py-4">
        <p className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-slate">
          <span className="rounded-full bg-teal-tint px-2.5 py-0.5 text-[0.8125rem] font-medium text-teal-strong">
            Featured
          </span>
          <span className="font-medium text-teal-strong">{insight.category.label}</span>
        </p>

        <h2
          id="featured-article-title"
          className="mt-5 max-w-[22ch] font-display text-[clamp(1.75rem,1.25rem+1.6vw,2.5rem)] font-semibold leading-[1.12] tracking-[-0.018em] text-paper-foreground [text-wrap:balance]"
        >
          <Link
            href={insight.url}
            className={titleLinkClass}
          >
            {insight.title}
          </Link>
        </h2>

        <p className="mt-5 max-w-xl text-base leading-relaxed text-slate sm:text-[1.0625rem]">{insight.excerpt}</p>

        <p className="mt-6 text-sm text-slate">
          <time dateTime={insight.publishedAt}>{formatInsightDate(insight.publishedAt)}</time>
          <span aria-hidden className="mx-2">
            ·
          </span>
          {insight.readingMinutes} min read
        </p>

        <span aria-hidden className={`mt-6 inline-flex min-h-11 items-center gap-1.5 text-base font-medium text-paper-foreground ${cueClass}`}>
          Read article
          <ArrowUpRight className="link-arrow h-4 w-4" />
        </span>
      </div>

      <Link href={insight.url} tabIndex={-1} aria-hidden="true" className="block rounded-2xl">
        <InsightMedia
          insight={insight}
          placement="featured"
          decorative
          aspect="aspect-[7/5]"
          visualClassName="sm:scale-125 lg:scale-[1.45] xl:scale-[1.6]"
          sizes="(min-width: 1280px) 620px, (min-width: 1024px) 52vw, calc(100vw - 48px)"
        />
      </Link>
    </article>
  );
}
