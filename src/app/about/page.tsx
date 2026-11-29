import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/layout/container";
import { Reveal } from "@/components/motion/reveal";
import { Button } from "@/components/ui/button";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Headline } from "@/components/ui/headline";
import { AnimatedLink } from "@/components/sections/home/animated-link";
import {
  aboutCta,
  aboutHero,
  aboutLocation,
  aboutProcess,
  aboutPurpose,
  aboutReasons,
  aboutStory,
  aboutValues,
} from "@/content/about";
import { serviceGroups } from "@/content/service-groups";
import { siteConfig } from "@/content/site-config";
import { buildMetadata } from "@/lib/metadata";
import { organizationSchema, aboutPageSchema } from "@/lib/schema";

const title = "About Kipeo Digital | Software Development Company in Nairobi";
const description =
  "Kipeo Digital is a Nairobi-based software development and digital solutions company building websites, web applications and business systems for organisations locally and internationally.";

export const metadata: Metadata = buildMetadata({
  title: { absolute: title },
  description,
  keywords: [
    "about Kipeo Digital",
    "software development company Nairobi",
    "digital solutions company Kenya",
    "custom software development",
    "business systems",
  ],
  alternates: { canonical: "/about" },
  openGraph: { url: "/about", title, description },
  twitter: { title, description },
});

/**
 * /about introduces Kipeo Digital as a company. Copy lives in
 * `src/content/about.ts`; services come from `serviceGroups` so the list
 * matches the menus, footer and /services anchors.
 *
 * Most sections share one grid — a narrower heading column and a wider
 * content column — so their content starts on a common edge. Mission and
 * vision sit on the ink band, as the /studio feature sections do, to break
 * up the ivory without adding dividers. Values, reasons and process each use
 * a different arrangement (two-column list, lead-in sentences, numbered
 * track) so the page doesn't read as a stack of identical cards.
 */
const grid = "grid gap-y-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-x-20";
const sectionY = "py-14 sm:py-16 lg:py-20";

function SectionTitle({
  id,
  lead,
  accent,
  stacked = false,
}: {
  id: string;
  lead: string;
  accent: string;
  /** Put the accent on its own line, for headings long enough to wrap mid-phrase on mobile. */
  stacked?: boolean;
}) {
  return (
    <Reveal>
      <h2 id={id} className="section-headline">
        <Headline lead={lead} accent={accent} stacked={stacked} />
      </h2>
    </Reveal>
  );
}

export default function AboutPage() {
  return (
    <div className="bg-ivory">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema()) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(aboutPageSchema()) }} />

      {/* 1. Hero */}
      <section aria-labelledby="about-title" className="pb-12 pt-8 sm:pb-16 sm:pt-10 lg:pb-20 lg:pt-14">
        <Container>
          <div className="max-w-3xl">
            <Reveal immediate>
              <Eyebrow>About Kipeo</Eyebrow>
            </Reveal>
            <Reveal immediate delay={0.06}>
              <h1 id="about-title" className="hero-headline mt-5">
                <Headline stacked lead={aboutHero.lead} accent={aboutHero.accent} />
              </h1>
            </Reveal>
            <Reveal immediate delay={0.12}>
              <p className="mt-6 max-w-2xl text-base leading-relaxed text-slate sm:text-lg">{aboutHero.intro}</p>
            </Reveal>
          </div>
        </Container>
      </section>

      {/* 2. Our story */}
      <section aria-labelledby="about-story" className={sectionY}>
        <Container>
          <div className={grid}>
            <div>
              <Reveal>
                <Eyebrow>Our story</Eyebrow>
              </Reveal>
              <div className="mt-4">
                <SectionTitle id="about-story" lead="Built for the work" accent="between the tools" stacked />
              </div>
            </div>
            <div>
              <Reveal delay={0.06}>
                <div className="max-w-2xl space-y-5 text-base leading-relaxed text-slate sm:text-lg">
                  {aboutStory.paragraphs.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </div>
              </Reveal>
              <Reveal delay={0.1}>
                <div className="mt-8 max-w-2xl border-l border-teal-strong/40 pl-5 sm:pl-7">
                  <p className="font-serif-display text-2xl italic text-teal-strong sm:text-3xl">Kipeo</p>
                  <p className="mt-2 text-base leading-relaxed text-paper-foreground">{siteConfig.originStory}</p>
                </div>
              </Reveal>
            </div>
          </div>
        </Container>
      </section>

      {/* 3. Mission and vision */}
      <section
        aria-labelledby="about-purpose"
        className="bg-grid-ink relative overflow-hidden bg-ink text-ink-foreground"
      >
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_60%_at_20%_0%,color-mix(in_srgb,var(--color-teal)_12%,transparent),transparent)]"
        />
        <Container className={`relative ${sectionY}`}>
          <Reveal>
            <h2 id="about-purpose" className="section-headline">
              <Headline tone="ink" lead="Our mission" accent="and vision" />
            </h2>
          </Reveal>
          <dl className="mt-10 grid gap-10 md:grid-cols-2 md:gap-14 lg:mt-12">
            {[
              { label: "Mission", text: aboutPurpose.mission },
              { label: "Vision", text: aboutPurpose.vision },
            ].map((item, index) => (
              <Reveal key={item.label} delay={0.06 + index * 0.06}>
                <dt className="font-mono text-xs uppercase tracking-[0.2em] text-teal">{item.label}</dt>
                <dd className="mt-4 text-xl leading-snug text-ink-foreground sm:text-2xl">{item.text}</dd>
              </Reveal>
            ))}
          </dl>
        </Container>
      </section>

      {/* 4. What we do */}
      <section aria-labelledby="about-services" className={sectionY}>
        <Container>
          <div className={grid}>
            <div>
              <SectionTitle id="about-services" lead="What" accent="we do" />
              <Reveal delay={0.06}>
                <p className="mt-5 max-w-sm text-base leading-relaxed text-slate">
                  Five areas of work, often combined in a single project.
                </p>
              </Reveal>
              <Reveal delay={0.08}>
                <AnimatedLink href="/services" className="mt-4">
                  Explore our services
                </AnimatedLink>
              </Reveal>
            </div>
            <Reveal delay={0.08}>
              <ul className="border-b border-neutral-300">
                {serviceGroups.map((group) => (
                  <li key={group.id} className="border-t border-neutral-300">
                    <Link
                      href={group.href}
                      className="group flex items-baseline gap-4 rounded-sm py-5 focus-visible:outline-offset-4 sm:gap-6"
                    >
                      <span aria-hidden className="w-6 shrink-0 font-mono text-sm text-teal-strong/70">
                        {group.number}
                      </span>
                      <span>
                        <span className="block text-lg font-semibold leading-snug text-paper-foreground transition-colors group-hover:text-teal-strong sm:text-xl">
                          {group.title}
                        </span>
                        <span className="mt-1 block text-sm leading-relaxed text-slate sm:text-base">
                          {group.description}
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </Container>
      </section>

      {/* 5. Our values */}
      <section aria-labelledby="about-values" className="bg-paper-elevated">
        <Container className={sectionY}>
          <div className={grid}>
            <div>
              <SectionTitle id="about-values" lead="What we" accent="stand by" />
            </div>
            <dl className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
              {aboutValues.map((value, index) => (
                <Reveal key={value.title} delay={Math.min(index * 0.04, 0.16)}>
                  <dt className="font-display text-lg font-semibold text-paper-foreground">{value.title}</dt>
                  <dd className="mt-2 text-base leading-relaxed text-slate">{value.text}</dd>
                </Reveal>
              ))}
            </dl>
          </div>
        </Container>
      </section>

      {/* 6. Why Kipeo */}
      <section aria-labelledby="about-why" className={sectionY}>
        <Container>
          <div className={grid}>
            <div>
              <SectionTitle id="about-why" lead="Why work" accent="with Kipeo" />
            </div>
            <Reveal delay={0.06}>
              <ul className="max-w-2xl space-y-5">
                {aboutReasons.map((reason) => (
                  <li key={reason.title} className="text-base leading-relaxed text-slate sm:text-lg">
                    <span className="font-semibold text-paper-foreground">{reason.title}.</span> {reason.text}
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </Container>
      </section>

      {/* 7. How we work */}
      <section aria-labelledby="about-process" className="pb-14 sm:pb-16 lg:pb-20">
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
            <SectionTitle id="about-process" lead="How we" accent="work" />
            <Reveal delay={0.06}>
              <AnimatedLink href="/studio">See the full process</AnimatedLink>
            </Reveal>
          </div>
          <ol className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-10">
            {aboutProcess.map((step, index) => (
              <li key={step.title}>
                <Reveal delay={Math.min(index * 0.05, 0.15)} className="h-full border-t border-neutral-300 pt-5">
                  <span aria-hidden className="font-mono text-sm text-teal-strong/70">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <h3 className="mt-3 text-lg font-semibold text-paper-foreground">{step.title}</h3>
                  <p className="mt-2 text-base leading-relaxed text-slate">{step.text}</p>
                </Reveal>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      {/* 8. Where we work */}
      <section aria-labelledby="about-location" className="bg-paper-elevated">
        <Container className={sectionY}>
          <div className={grid}>
            <div>
              <SectionTitle id="about-location" lead="Where" accent="we work" />
            </div>
            <Reveal delay={0.06}>
              <div className="max-w-2xl">
                <p className="text-lg leading-snug text-paper-foreground sm:text-xl">{aboutLocation.statement}</p>
                <p className="mt-4 text-base leading-relaxed text-slate">{aboutLocation.detail}</p>
              </div>
            </Reveal>
          </div>
        </Container>
      </section>

      {/* 9. Contact */}
      <section aria-labelledby="about-next" className={sectionY}>
        <Container>
          <div className="max-w-2xl">
            <SectionTitle id="about-next" lead={aboutCta.lead} accent={aboutCta.accent} />
            <Reveal delay={0.06}>
              <p className="mt-5 text-base leading-relaxed text-slate sm:text-lg">{aboutCta.text}</p>
            </Reveal>
            <Reveal delay={0.1}>
              <div className="mt-8">
                <Button enquiry variant="primary" size="lg">
                  Start a project
                </Button>
              </div>
              <p className="mt-8 text-sm text-slate-muted">
                Or email{" "}
                <a
                  href={`mailto:${siteConfig.email}`}
                  className="font-medium text-paper-foreground underline decoration-paper-foreground/30 underline-offset-4 transition-colors hover:text-teal-strong hover:decoration-teal-strong/50"
                >
                  {siteConfig.email}
                </a>{" "}
                or{" "}
                <a
                  href={siteConfig.whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-paper-foreground underline decoration-paper-foreground/30 underline-offset-4 transition-colors hover:text-teal-strong hover:decoration-teal-strong/50"
                >
                  message us on WhatsApp
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
                .
              </p>
            </Reveal>
          </div>
        </Container>
      </section>
    </div>
  );
}
