import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { caseStudies, displayNameFor, isGrowthStudy, statusLabelFor } from "@/content/case-studies";
import { isVisible } from "@/lib/work-visibility";

export type RelatedReading = { slug: string; title: string; url: string };

/**
 * A compact "Related work" list (and optional further reading) for one
 * service family on /services. Case studies that are not visible on this
 * deployment (drafts) are left out; with nothing left, it renders nothing.
 */
export function ServiceRelated({
  familyId,
  workSlugs = [],
  reading = [],
}: {
  familyId: string;
  workSlugs?: string[];
  reading?: RelatedReading[];
}) {
  const work = workSlugs.flatMap((slug) => {
    const study = caseStudies.find((item) => item.slug === slug);
    return study && isVisible(study) ? [study] : [];
  });

  if (work.length === 0 && reading.length === 0) return null;

  return (
    <div className="mt-10 grid gap-8 sm:mt-12">
      {work.length > 0 ? (
        <div>
          <h3 id={`${familyId}-related-work`} className="text-sm font-semibold text-paper-foreground">
            Related work
          </h3>
          <ul aria-labelledby={`${familyId}-related-work`} className="mt-3 grid gap-3 sm:grid-cols-2">
            {work.map((study) => (
              <li key={study.slug}>
                <Link
                  href={`/work/${study.slug}`}
                  className="group flex h-full flex-col rounded-xl border border-neutral-300 bg-paper-elevated p-4 transition-colors hover:border-teal-strong/50"
                >
                  <span className="flex items-center justify-between gap-3">
                    <span className="font-display text-lg font-semibold text-paper-foreground transition-colors group-hover:text-teal-strong">
                      {displayNameFor(study)}
                    </span>
                    <ArrowUpRight
                      aria-hidden
                      className="h-4 w-4 shrink-0 text-teal-strong transition-transform duration-200 group-hover:-translate-y-[2px] group-hover:translate-x-[2px] motion-reduce:transition-none"
                    />
                  </span>
                  <span className="mt-1 text-sm leading-relaxed text-slate">
                    {isGrowthStudy(study) ? study.title : study.category}
                  </span>
                  <span className="mt-3 text-xs font-medium text-slate-muted">{statusLabelFor(study)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {reading.length > 0 ? (
        <div>
          <h3 id={`${familyId}-related-reading`} className="text-sm font-semibold text-paper-foreground">
            Further reading
          </h3>
          <ul aria-labelledby={`${familyId}-related-reading`} className="mt-1">
            {reading.map((item) => (
              <li key={item.slug}>
                <Link
                  href={item.url}
                  className="inline-flex min-h-11 items-center gap-1.5 text-[0.9375rem] text-slate underline decoration-neutral-300 underline-offset-4 transition-colors hover:text-teal-strong hover:decoration-teal-strong/50"
                >
                  {item.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
