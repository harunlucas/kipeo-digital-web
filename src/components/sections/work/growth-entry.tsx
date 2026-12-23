import { AnimatedLink } from "@/components/sections/home/animated-link";
import { statusLabelFor, type GrowthCaseStudy } from "@/content/case-studies";
import { GrowthPanel } from "./growth-panel";

/**
 * One marketing/SEO engagement on the Work index, in the same `.work-entry`
 * grid as the software projects (name and summary, visual, credit and link),
 * so both sections read as one portfolio. The credit line states Kipeo's
 * role exactly as in `disclosure`: marketing and SEO, never the client's
 * website build.
 */
export function GrowthEntry({ study, headingLevel = "h3" }: { study: GrowthCaseStudy; headingLevel?: "h2" | "h3" }) {
  const Heading = headingLevel;
  const headingId = `work-${study.slug}`;

  return (
    <article aria-labelledby={headingId} className="work-entry">
      <div className="work-entry-head">
        <p className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-slate-muted">
          <span>{study.client.industry ?? study.category}</span>
          <span aria-hidden className="text-neutral-300">
            ·
          </span>
          <span className="font-medium text-slate">{statusLabelFor(study)}</span>
        </p>
        <Heading
          id={headingId}
          className="mt-2 font-display text-2xl font-semibold leading-tight tracking-[-0.015em] text-paper-foreground sm:text-[1.75rem]"
        >
          {study.client.name}
        </Heading>
        <p className="mt-3 text-base leading-relaxed text-slate">{study.title}</p>
      </div>

      <div className="work-entry-media">
        <GrowthPanel
          study={study}
          sizes="(min-width: 1280px) 700px, (min-width: 1024px) 56vw, calc(100vw - 48px)"
        />
      </div>

      <div className="work-entry-details">
        <p className="border-l border-neutral-300 pl-4 text-sm leading-relaxed text-paper-foreground sm:text-[0.9375rem]">
          {study.disclosure}
        </p>
        <AnimatedLink href={`/work/${study.slug}`} className="mt-4">
          {`Read the ${study.client.name} case study`}
        </AnimatedLink>
      </div>
    </article>
  );
}
