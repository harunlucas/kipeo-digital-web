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
}: {
  study: GrowthCaseStudy;
  sizes: string;
  className?: string;
  priority?: boolean;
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
