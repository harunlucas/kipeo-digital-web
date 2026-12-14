import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { formatInsightDateShort } from "@/lib/format-date";
import type { InsightSummary } from "@/content/insights";
import { InsightMedia } from "./insight-media";
import { cueClass, titleLinkClass } from "./editorial-styles";

/**
 * Archive and "Continue reading" card.
 *
 * Order: image (3:2, gentle zoom on hover) → category → title → excerpt →
 * date · reading time and "Read article". The card is a full-height flex
 * column and the excerpt flexes, so in any grid row the metadata line and
 * "Read article" sit on the same baseline whatever the title length.
 *
 * The excerpt is the article's dedicated short `excerpt` (complete
 * sentences, ~18–28 words), shown in full: no clamping, no ellipsis.
 *
 * The title is the only link; its stretched overlay makes the whole card
 * clickable with one tab stop named by the title.
 */
export function InsightCard({
  insight,
  headingLevel = "h3",
  linkProps,
}: {
  insight: InsightSummary;
  headingLevel?: "h2" | "h3";
  /** Extra attributes for the link (e.g. analytics data attributes). */
  linkProps?: Record<string, string>;
}) {
  const Heading = headingLevel;

  return (
    <article className="group relative flex h-full flex-col">
      <InsightMedia
        insight={insight}
        placement="card"
        decorative
        sizes="(min-width: 1280px) 362px, (min-width: 1024px) calc((100vw - 160px) / 3), (min-width: 640px) calc((100vw - 88px) / 2), calc(100vw - 48px)"
      />

      <div className="flex flex-1 flex-col pt-5">
        <p className="text-[0.8125rem] font-medium text-teal-strong">
          {insight.category.label}
          {insight.unpublished ? <span className="ml-2 text-error-fg">· Unpublished preview</span> : null}
        </p>
        <Heading className="mt-2.5 font-display text-[1.25rem] font-semibold leading-[1.3] tracking-[-0.008em] text-paper-foreground [text-wrap:pretty]">
          <Link href={insight.url} className={titleLinkClass} {...linkProps}>
            {insight.title}
          </Link>
        </Heading>
        <p className="mt-3 flex-1 text-[0.9375rem] leading-relaxed text-slate">{insight.excerpt}</p>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-neutral-200 pt-4">
          <p className="text-[0.8125rem] text-slate">
            <time dateTime={insight.publishedAt}>{formatInsightDateShort(insight.publishedAt)}</time>
            <span aria-hidden className="mx-2">
              ·
            </span>
            {insight.readingMinutes} min read
          </p>
          <span aria-hidden className={`inline-flex items-center gap-1 text-sm font-medium text-paper-foreground ${cueClass}`}>
            Read article
            <ArrowUpRight className="link-arrow h-4 w-4" />
          </span>
        </div>
      </div>
    </article>
  );
}
