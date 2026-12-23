import type { Metadata } from "next";
import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";
import { AnimatedLink } from "@/components/sections/home/animated-link";
import { WorkEntry } from "@/components/sections/work/work-entry";
import { GrowthEntry } from "@/components/sections/work/growth-entry";
import { growthCaseStudies, indexedCaseStudies, portfolioGroupLabels } from "@/content/case-studies";
import { siteConfig } from "@/content/site-config";
import { buildMetadata } from "@/lib/metadata";
import { isVisible } from "@/lib/work-visibility";

const title = "Selected Work | Kipeo Digital";
const softwareDescription =
  "Real projects from the team behind Kipeo Digital: BushLite WiFi hotspot management, the SafetyOS occupational health and safety platform and a Python CNC learning system, each with who built what.";
const groupedDescription =
  "Kipeo Digital’s portfolio: software and digital products such as SafetyOS, BushLite WiFi and a CNC learning system, and ongoing SEO and digital marketing for Kenyan consultancies.";

function visibleGroups() {
  return {
    software: indexedCaseStudies.filter(isVisible),
    growth: growthCaseStudies.filter(isVisible),
  };
}

export function generateMetadata(): Metadata {
  const description = visibleGroups().growth.length > 0 ? groupedDescription : softwareDescription;
  return buildMetadata({
    title: { absolute: title },
    description,
    keywords: [
      "software development portfolio",
      "hotspot management system",
      "HSE software",
      "corrective action tracking",
      "engineering education software",
      "custom software Nairobi",
      "SEO case study Kenya",
      "digital marketing case study",
    ],
    alternates: { canonical: "/work" },
    openGraph: {
      url: "/work",
      title,
      description,
    },
    twitter: {
      title,
      description,
    },
  });
}

/**
 * The Work index. Projects, copy and media all come from
 * `src/content/case-studies.ts`.
 *
 * With only software projects visible it is one featured project in the
 * first screen, then "More documented work". Once marketing/SEO engagements
 * are visible (published, or drafts under work preview), the page splits
 * into two sections, "Software & Digital Products" and "SEO & Digital
 * Growth", each with its own h2, and project names become h3s.
 */
export default function WorkPage() {
  const { software, growth } = visibleGroups();
  const [feature, ...rest] = software;
  const grouped = growth.length > 0;

  return (
    <div className="bg-ivory">
      <section aria-labelledby="work-title" className="pb-16 pt-8 sm:pb-20 sm:pt-10 lg:pb-24 lg:pt-10">
        <Container>
          <h1 id="work-title" className="section-headline">
            <span className="font-display font-semibold text-paper-foreground">Selected</span>{" "}
            <span className="font-serif-display italic text-teal-strong">work</span>
          </h1>

          {grouped ? (
            <GroupHeading id="work-software" label={portfolioGroupLabels.software}>
              Systems and products designed and built by the Kipeo Digital team.
            </GroupHeading>
          ) : null}

          {feature ? (
            <div className="mt-7 sm:mt-8">
              <WorkEntry study={feature} variant="feature" headingLevel={grouped ? "h3" : undefined} />
            </div>
          ) : null}
        </Container>
      </section>

      {rest.length > 0 && grouped ? (
        // Continues the "Software & Digital Products" group above, so no heading of its own.
        <div className="pb-20 sm:pb-24">
          <Container>
            {rest.map((study, index) => (
              <div key={study.slug} className={index > 0 ? "mt-20 sm:mt-24" : undefined}>
                <WorkEntry study={study} variant="row" />
              </div>
            ))}
          </Container>
        </div>
      ) : null}

      {rest.length > 0 && !grouped ? (
        <section aria-labelledby="more-work" className="pb-20 sm:pb-24">
          <Container>
            <h2
              id="more-work"
              className="border-t border-neutral-300 pt-6 text-sm font-medium text-slate-muted"
            >
              More documented work
            </h2>
            <div className="mt-8 sm:mt-10">
              {rest.map((study, index) => (
                <div
                  key={study.slug}
                  className={index > 0 ? "mt-20 sm:mt-24" : undefined}
                >
                  <WorkEntry study={study} variant="row" />
                </div>
              ))}
            </div>
          </Container>
        </section>
      ) : null}

      {grouped ? (
        <section aria-labelledby="work-growth" className="pb-20 sm:pb-24">
          <Container>
            <GroupHeading id="work-growth" label={portfolioGroupLabels.growth}>
              Ongoing digital marketing and SEO for client businesses. Our role is search and marketing; we
              don’t take credit for our clients’ websites.
            </GroupHeading>
            <div className="mt-8 sm:mt-10">
              {growth.map((study, index) => (
                <div key={study.slug} className={index > 0 ? "mt-20 sm:mt-24" : undefined}>
                  <GrowthEntry study={study} />
                </div>
              ))}
            </div>
            <div className="mt-12">
              <AnimatedLink href="/services#seo-and-digital-growth">SEO and digital growth services</AnimatedLink>
            </div>
          </Container>
        </section>
      ) : null}

      <section aria-labelledby="work-next" className="pb-24 pt-16 sm:pb-28 sm:pt-20">
        <Container>
          <div className="max-w-2xl">
            <h2 id="work-next" className="section-headline">
              <span className="font-display font-semibold text-paper-foreground">
                {grouped ? "Have a project like these" : "Have a system like these"}
              </span>{" "}
              <span className="font-serif-display italic text-teal-strong">in mind?</span>
            </h2>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate sm:text-lg">
              Tell us who will use it and what they need to get done. We’ll help you shape a practical first
              version.
            </p>
            <div className="mt-8 flex flex-col items-start gap-5 sm:flex-row sm:items-center sm:gap-8">
              <Button enquiry variant="primary" size="lg">
                Start a project
              </Button>
              <AnimatedLink href="/services">Explore services</AnimatedLink>
            </div>
            <p className="mt-8 text-sm text-slate-muted">
              Or email{" "}
              <a
                href={`mailto:${siteConfig.email}`}
                className="font-medium text-paper-foreground underline decoration-paper-foreground/30 underline-offset-4 transition-colors hover:text-teal-strong hover:decoration-teal-strong/50"
              >
                {siteConfig.email}
              </a>
            </p>
          </div>
        </Container>
      </section>
    </div>
  );
}

function GroupHeading({ id, label, children }: { id: string; label: string; children: React.ReactNode }) {
  return (
    <div className="mt-8 flex flex-col gap-2 border-t border-neutral-300 pt-6 sm:mt-10 lg:flex-row lg:items-baseline lg:justify-between lg:gap-10">
      <h2 id={id} className="font-display text-xl font-semibold tracking-[-0.01em] text-paper-foreground sm:text-2xl">
        {label}
      </h2>
      <p className="max-w-xl text-sm leading-relaxed text-slate-muted lg:text-right">{children}</p>
    </div>
  );
}
