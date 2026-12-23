import Image from "next/image";
import { engagementStatusLabels, portfolioGroupLabels, type GrowthCaseStudy } from "@/content/case-studies";
import { cn } from "@/lib/cn";

/**
 * The visual for a marketing/SEO engagement on cards and the Work index.
 *
 * With an approved gallery item it shows that (the first one): an authentic
 * campaign creative, screenshot or analytics capture. Until one is supplied
 * it is a typographic panel built only from confirmed facts (the client's
 * domain, industry, engagement status and services), so no stock imagery or
 * invented dashboard ever stands in for client material. The panel repeats
 * what the surrounding card says, so it is hidden from assistive technology.
 */
export function GrowthPanel({
  study,
  sizes,
  className,
  priority = false,
  variant = "full",
}: {
  study: GrowthCaseStudy;
  sizes: string;
  className?: string;
  priority?: boolean;
  /**
   * `compact` is for the homepage Selected Work row, beside screenshots: the
   * same 12px corners and soft shadow as `.work-pair-main`, quieter type and
   * the services as one line, so it reads as a sibling of the image pairs.
   */
  variant?: "full" | "compact";
}) {
  const cover = study.growth.gallery?.[0];

  if (cover) {
    return (
      <Image
        src={cover.src}
        alt={cover.alt}
        width={cover.width}
        height={cover.height}
        sizes={sizes}
        quality={90}
        priority={priority}
        className={cn("h-auto w-full rounded-xl shadow-[0_0_0_1px_rgb(13_17_23/0.06),0_16px_32px_-24px_rgb(13_17_23/0.45)]", className)}
      />
    );
  }

  const { client, engagement } = study;

  if (variant === "compact") {
    return (
      <div
        aria-hidden
        className={cn(
          "@container relative aspect-[3/2] w-full overflow-hidden rounded-[12px] bg-paper-elevated shadow-[0_0_0_1px_rgb(13_17_23/0.06),0_22px_44px_-30px_rgb(13_17_23/0.45)]",
          className,
        )}
      >
        <div className="bg-grid-paper absolute inset-0 opacity-40" />
        {/* Sized in container units (cqi), so the panel reads the same in a
            290px desktop column as in a full-width phone card. */}
        <div className="relative flex h-full flex-col justify-between p-[6cqi]">
          <div className="flex items-center justify-between gap-3 text-[clamp(0.6875rem,3.6cqi,0.75rem)] text-slate">
            <span>{portfolioGroupLabels.growth}</span>
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-flex h-1.5 w-1.5 rounded-full bg-teal" />
              {engagementStatusLabels[engagement.status]}
            </span>
          </div>
          <div>
            <p className="font-serif-display text-[clamp(1.375rem,10cqi,2.25rem)] italic leading-[1.05] text-teal-strong [overflow-wrap:anywhere]">
              {client.website?.host ?? client.name}
            </p>
            {client.industry ? (
              <p className="mt-[1.5cqi] text-[clamp(0.75rem,4.4cqi,0.875rem)] leading-snug text-slate">{client.industry}</p>
            ) : null}
          </div>
          <p className="border-t border-neutral-300 pt-[3cqi] text-[clamp(0.6875rem,3.6cqi,0.75rem)] leading-snug text-slate-muted">
            {engagement.services.join(" · ")}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      aria-hidden
      className={cn(
        "relative flex aspect-[3/2] w-full flex-col justify-between overflow-hidden rounded-xl border border-neutral-300 bg-paper-elevated p-5 sm:p-7",
        className,
      )}
    >
      <div aria-hidden className="bg-grid-paper absolute inset-0 opacity-60" />
      <div className="relative flex items-center justify-between gap-4 text-xs">
        <span className="font-mono uppercase tracking-[0.12em] text-teal-strong">{portfolioGroupLabels.growth}</span>
        <span className="inline-flex items-center gap-1.5 font-medium text-paper-foreground">
          <span className="inline-flex h-2 w-2 rounded-full bg-teal" />
          {engagementStatusLabels[engagement.status]}
        </span>
      </div>

      <div className="relative">
        {client.industry ? <p className="text-sm text-slate">{client.industry}</p> : null}
        <p className="mt-1 font-serif-display text-[clamp(1.75rem,1.2rem+2.4vw,3rem)] italic leading-[1.05] text-paper-foreground [overflow-wrap:anywhere]">
          {client.website?.host ?? client.name}
        </p>
      </div>

      <ul className="relative flex flex-wrap gap-2">
        {engagement.services.map((service) => (
          <li
            key={service}
            className="rounded-full border border-teal-strong/30 bg-teal-tint/60 px-2.5 py-0.5 text-xs font-medium text-teal-strong"
          >
            {service}
          </li>
        ))}
      </ul>
    </div>
  );
}
