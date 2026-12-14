import Image from "next/image";
import { Boxes, Cpu, Globe2, Network, PenTool, Sparkles, TrendingUp } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";
import { InsightVisual } from "@/components/motion/insight-visual";
import {
  insightImageFor,
  type InsightCategoryId,
  type InsightImagePlacement,
  type InsightSummary,
} from "@/content/insights";

/**
 * The one visual for an article in a given placement, in priority order:
 *
 *  1. the article's own image for that placement (`imageVariants[placement]`,
 *     else the cover `image`), from its MDX metadata;
 *  2. its hand-built SVG/CSS `visual` (on the Ink panel);
 *  3. a neutral category fallback (Ink panel, grid, one category icon).
 *
 * Nothing article-specific lives here: whichever article is passed in, its
 * own metadata decides what is shown.
 *
 * Framing: `aspect` fixes the box so cards and the featured block align and
 * nothing shifts while images load; the image is cropped to it around its
 * `focalPoint` (default centre). `aspect="natural"` instead sizes the box
 * to the image's own ratio, so nothing is cropped (used on the article page).
 */

const categoryIcons: Record<InsightCategoryId, LucideIcon> = {
  "business-systems-automation": Boxes,
  "operational-engineering-software": Cpu,
  "websites-ecommerce": Globe2,
  "seo-digital-growth": TrendingUp,
  "integrations-infrastructure": Network,
  "ai-emerging-technology": Sparkles,
  "studio-insights": PenTool,
};

type InsightMediaProps = {
  insight: Pick<InsightSummary, "image" | "imageVariants" | "visual" | "visualAlt" | "category">;
  placement: InsightImagePlacement;
  /** `next/image` sizes for the rendered width of this box. */
  sizes: string;
  /** Tailwind aspect classes, e.g. "aspect-[3/2]", or "natural" for the image's own ratio. */
  aspect?: string;
  priority?: boolean;
  className?: string;
  /** Decorative when an adjacent link already names the article (cards, featured block). */
  decorative?: boolean;
  /** Classes for the hand-built visual's wrapper, e.g. to scale it up in a large box. */
  visualClassName?: string;
};

export function InsightMedia({
  insight,
  placement,
  sizes,
  aspect = "aspect-[3/2]",
  priority = false,
  className,
  decorative = false,
  visualClassName,
}: InsightMediaProps) {
  const image = insightImageFor(insight, placement);
  const natural = aspect === "natural";

  if (image) {
    return (
      <div
        className={cn(
          // The ring gives the image an edge on both the ivory and the graphite page.
          "relative overflow-hidden rounded-2xl bg-[#e6ccad] ring-1 ring-black/5 dark:ring-white/10",
          natural ? undefined : aspect,
          className,
        )}
        style={natural ? { aspectRatio: `${image.width} / ${image.height}` } : undefined}
      >
        <Image
          src={image.src}
          alt={decorative ? "" : image.alt}
          fill
          sizes={sizes}
          quality={90}
          preload={priority}
          loading={priority ? undefined : "lazy"}
          style={{ objectPosition: image.focalPoint ?? "50% 50%" }}
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
        />
      </div>
    );
  }

  const label = decorative ? undefined : insight.visual ? insight.visualAlt : undefined;
  const Icon = categoryIcons[insight.category.id];

  return (
    <div
      className={cn("relative overflow-hidden rounded-2xl bg-ink", natural ? "aspect-[16/9]" : aspect, className)}
      {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}
    >
      <div aria-hidden className="bg-grid-ink pointer-events-none absolute inset-0 opacity-40" />
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_70%_60%_at_85%_0%,rgba(20,184,166,0.16),transparent)]" />
      <div className={cn("relative h-full w-full", visualClassName)}>
        {insight.visual ? (
          <InsightVisual variant={insight.visual} />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-teal/40 bg-teal/10">
              <Icon className="h-6 w-6 text-teal" aria-hidden />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
