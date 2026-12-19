import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, MapPin } from "lucide-react";
import { Container } from "@/components/layout/container";
import { Reveal } from "@/components/motion/reveal";
import { Button } from "@/components/ui/button";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Headline } from "@/components/ui/headline";
import { AnimatedLink } from "@/components/sections/home/animated-link";
import { ProcessStages } from "@/components/sections/home/process-stages";
import {
  aboutCta,
  aboutExpertise,
  aboutHero,
  aboutLocation,
  aboutPurpose,
  aboutReasons,
  aboutServiceLabels,
  aboutStory,
  aboutValues,
} from "@/content/about";
import { homeProcess } from "@/content/home-process";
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
 * `src/content/about.ts`; services come from `serviceGroups` (so links match
 * the menus, footer and /services anchors) and the process from
 * `homeProcess` via the shared `ProcessStages`, as on the homepage.
 *
 * Most sections share one grid — a narrower heading column and a wider
 * content column — so their content starts on a common edge. Where the
 * content column runs well past the heading (story, services, values,
 * reasons), the heading column carries `.about-sticky`: from `lg` on a
 * window tall enough, it stays in view while its own section scrolls, then
 * leaves with it (a sticky box can't outrun its grid). The content column
 * stays in normal flow. Short or balanced sections don't stick.
 *
 * Each column reveals once, with at most a 0.05s offset, rather than item
 * by item, so nothing waits on a long stagger.
 */
const grid = "grid gap-y-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-x-20";
const sectionY = "py-12 sm:py-14 lg:py-16";
/** The heading column of a sticky section: `self-start` so it has room to move. */
const stickyAside = "about-sticky lg:self-start";

const inkLink =
  "font-medium text-ink-foreground underline decoration-ink-muted/50 underline-offset-4 transition-colors hover:text-teal-200 hover:decoration-teal-200/60";

function SectionTitle({ id, lead, accent, stacked = false }: { id: string; lead: string; accent: string; stacked?: boolean }) {
  return (
    <h2 id={id} className="section-headline">
      <Headline lead={lead} accent={accent} stacked={stacked} />
    </h2>
  );
}

export default function AboutPage() {
  const services = serviceGroups.filter((group) => group.published);

  return (
    <div className="bg-ivory">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema()) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(aboutPageSchema()) }} />

      {/* 1. Hero */}
      <section aria-labelledby="about-title" className="pb-12 pt-8 sm:pb-14 sm:pt-10 lg:pb-16 lg:pt-12">
        <Container>
          <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-16">
            <Reveal immediate>
              <Eyebrow>About Kipeo</Eyebrow>
              <h1 id="about-title" className="hero-headline mt-5">
                <Headline stacked lead={aboutHero.lead} accent={aboutHero.accent} />
              </h1>
              <p className="mt-6 max-w-xl text-base leading-relaxed text-slate sm:text-lg">{aboutHero.intro}</p>
              <p className="mt-8 flex max-w-xl items-center gap-2.5 border-t border-neutral-300 pt-5 text-sm font-medium text-paper-foreground sm:text-base">
                <MapPin aria-hidden focusable="false" className="h-4 w-4 shrink-0 text-teal-strong" strokeWidth={1.75} />
                {aboutHero.location}
              </p>
            </Reveal>
            {/* Not animated: it's the page's largest paint, so it renders in place. */}
            <Image
              src={aboutHero.image.src}
              alt={aboutHero.image.alt}
              width={aboutHero.image.width}
              height={aboutHero.image.height}
              sizes="(min-width: 1280px) 610px, (min-width: 1024px) 48vw, calc(100vw - 3rem)"
              preload
              className="block h-auto w-full rounded-xl bg-paper-elevated shadow-[0_0_0_1px_rgb(13_17_23/0.08),0_22px_44px_-30px_rgb(13_17_23/0.45)]"
            />
          </div>
        </Container>
      </section>

      {/* 2. Our story */}
      <section aria-labelledby="about-story" className={sectionY}>
        <Container>
          <div className={grid}>
            <div className={stickyAside}>
              <Reveal>
                <Eyebrow>Our story</Eyebrow>
                <div className="mt-4">
                  <SectionTitle id="about-story" lead="Built for the work" accent="between the tools" stacked />
                </div>
              </Reveal>
            </div>
            <Reveal delay={0.05}>
              <div className="max-w-2xl space-y-5 text-base leading-relaxed text-slate sm:text-lg">
                {aboutStory.paragraphs.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
              <div className="mt-8 max-w-2xl border-l border-teal-strong/40 pl-5 sm:pl-7">
                <p className="font-serif-display text-2xl italic text-teal-strong sm:text-3xl">Kipeo</p>
                <p className="mt-2 text-base leading-relaxed text-paper-foreground">{siteConfig.originStory}</p>
              </div>
            </Reveal>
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
          <dl className="mt-10 grid gap-10 md:grid-cols-2 md:gap-14">
            {[
              { label: "Mission", text: aboutPurpose.mission },
              { label: "Vision", text: aboutPurpose.vision },
            ].map((item, index) => (
              <Reveal key={item.label} delay={index * 0.05}>
                <dt className="font-mono text-xs uppercase tracking-[0.2em] text-teal">{item.label}</dt>
                <dd className="mt-4 text-xl leading-snug text-ink-foreground sm:text-2xl">{item.text}</dd>
              </Reveal>
            ))}
          </dl>
        </Container>
      </section>

      {/* 4. The expertise behind Kipeo */}
      <section aria-labelledby="about-expertise" className={sectionY}>
        <Container>
          <div className={grid}>
            <Reveal>
              <SectionTitle id="about-expertise" lead={aboutExpertise.lead} accent={aboutExpertise.accent} stacked />
              <p className="mt-5 max-w-md text-base leading-relaxed text-slate sm:text-lg">{aboutExpertise.intro}</p>
            </Reveal>
            <Reveal delay={0.05}>
              <ul className="grid gap-x-10 gap-y-9 sm:grid-cols-2">
                {aboutExpertise.disciplines.map(({ title, text, icon: Icon }) => (
                  <li key={title} className="border-t border-teal-strong/50 pt-5">
                    <Icon aria-hidden focusable="false" className="h-5 w-5 text-teal-strong" strokeWidth={1.5} />
                    <h3 className="mt-4 text-lg font-semibold leading-snug text-paper-foreground">{title}</h3>
                    <p className="mt-2 max-w-sm text-base leading-relaxed text-slate">{text}</p>
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
          <Reveal>
            <p className="mt-12 border-t border-neutral-300 pt-8 text-balance font-display text-xl font-semibold leading-snug text-paper-foreground sm:text-2xl lg:mt-14">
              {aboutExpertise.closing.lead}{" "}
              <span className="font-serif-display font-normal italic text-teal-strong">{aboutExpertise.closing.accent}</span>
            </p>
          </Reveal>
        </Container>
      </section>

      {/* 5. What we do */}
      <section aria-labelledby="about-services" className="bg-paper-elevated">
        <Container className={sectionY}>
          <div className={grid}>
            <div className={stickyAside}>
              <Reveal>
                <SectionTitle id="about-services" lead="What" accent="we do" />
                <p className="mt-5 max-w-sm text-base leading-relaxed text-slate sm:text-lg">
                  Five areas of work, often combined in a single project.
                </p>
                <AnimatedLink href="/services" className="mt-4">
                  Explore our services
                </AnimatedLink>
              </Reveal>
            </div>
            <Reveal delay={0.05}>
              <ul className="border-b border-neutral-300">
                {services.map((group) => (
                  <li key={group.id} className="border-t border-neutral-300">
                    <Link
                      href={group.href}
                      className="group flex items-baseline gap-4 rounded-sm py-5 focus-visible:outline-offset-4 sm:gap-6"
                    >
                      <span aria-hidden className="w-6 shrink-0 font-mono text-sm text-teal-strong/70">
                        {group.number}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-lg font-semibold leading-snug text-paper-foreground transition-colors group-hover:text-teal-strong sm:text-xl">
                          {aboutServiceLabels[group.id]}
                        </span>
                        <span className="mt-1 block text-sm leading-relaxed text-slate sm:text-base">
                          {group.description}
                        </span>
                      </span>
                      <ArrowRight
                        aria-hidden
                        className="h-4 w-4 shrink-0 self-center text-slate-muted transition-[color,transform] duration-200 ease-out group-hover:translate-x-0.5 group-hover:text-teal-strong motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </Container>
      </section>

      {/* 6. What we stand by */}
      <section aria-labelledby="about-values" className={sectionY}>
        <Container>
          <div className={grid}>
            <div className={stickyAside}>
              <Reveal>
                <SectionTitle id="about-values" lead="What we" accent="stand by" />
                <p className="mt-5 max-w-sm text-base leading-relaxed text-slate sm:text-lg">
                  The principles we apply to every project, whatever its size.
                </p>
              </Reveal>
            </div>
            <Reveal delay={0.05}>
              <dl className="border-b border-neutral-300">
                {aboutValues.map((value) => (
                  <div
                    key={value.title}
                    className="border-t border-neutral-300 py-5 sm:grid sm:grid-cols-[minmax(0,13rem)_minmax(0,1fr)] sm:gap-8 sm:py-6"
                  >
                    <dt className="font-display text-lg font-semibold leading-snug text-paper-foreground">{value.title}</dt>
                    <dd className="mt-1.5 text-base leading-relaxed text-slate sm:mt-0">{value.text}</dd>
                  </div>
                ))}
              </dl>
            </Reveal>
          </div>
        </Container>
      </section>

      {/* 7. Why work with Kipeo */}
      <section aria-labelledby="about-why" className="bg-paper-elevated">
        <Container className={sectionY}>
          <div className={grid}>
            <div className={stickyAside}>
              <Reveal>
                <SectionTitle id="about-why" lead="Why work" accent="with Kipeo" />
                <p className="mt-5 max-w-sm text-base leading-relaxed text-slate sm:text-lg">
                  What you can expect, in practice, when we work together.
                </p>
              </Reveal>
            </div>
            <Reveal delay={0.05}>
              <ol className="grid gap-x-10 sm:grid-cols-2">
                {aboutReasons.map((reason, index) => (
                  <li
                    key={reason.title}
                    className={`border-t border-neutral-300 py-6 ${index === aboutReasons.length - 1 ? "sm:col-span-2" : ""}`}
                  >
                    <span aria-hidden className="font-mono text-sm tabular-nums text-teal-strong/70">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <h3 className="mt-2 text-lg font-semibold leading-snug text-paper-foreground">{reason.title}</h3>
                    <p className="mt-2 max-w-xl text-base leading-relaxed text-slate">{reason.text}</p>
                  </li>
                ))}
              </ol>
            </Reveal>
          </div>
        </Container>
      </section>

      {/* 8. How we work: the homepage's four stages */}
      <section aria-labelledby="about-process" className={sectionY}>
        <Container>
          <Reveal>
            <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between lg:gap-8">
              <div>
                <SectionTitle id="about-process" lead="How we" accent="work" />
                <p className="mt-3 max-w-xl text-base leading-relaxed text-slate sm:text-lg">{homeProcess.intro}</p>
              </div>
              <AnimatedLink href={homeProcess.link.href} className="self-start lg:self-auto">
                {homeProcess.link.label}
              </AnimatedLink>
            </div>
          </Reveal>
          <Reveal delay={0.05}>
            <ProcessStages className="mt-8 lg:mt-10" />
          </Reveal>
        </Container>
      </section>

      {/* 9. Closing CTA, with where we work, on the homepage's Ink close */}
      <section aria-labelledby="about-next" className="final-cta bg-ink text-ink-foreground">
        <Container>
          <div className="grid gap-10 border-b border-ink-muted/20 py-12 sm:py-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] lg:items-end lg:gap-16 lg:py-16">
            <div className="max-w-2xl">
              <h2
                id="about-next"
                className="text-balance font-display text-[clamp(2rem,1.35rem+2.4vw,3rem)] font-semibold leading-[1.1] tracking-[-0.015em]"
              >
                {aboutCta.lead}{" "}
                <span className="font-serif-display font-normal italic tracking-normal text-teal-200">{aboutCta.accent}</span>
              </h2>
              <p className="mt-4 max-w-xl text-pretty text-base leading-relaxed text-ink-muted sm:text-lg">{aboutCta.text}</p>
              <div className="mt-8">
                <Button
                  enquiry
                  variant="accent"
                  size="lg"
                  tone="ink"
                  className="group px-5 hover:bg-teal-200 hover:brightness-100 sm:px-7"
                >
                  Start a project
                  <ArrowRight
                    aria-hidden
                    className="-mr-1 h-4 w-4 transition-transform duration-200 ease-out group-hover:translate-x-0.5 group-focus-visible:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0 motion-reduce:group-focus-visible:translate-x-0"
                  />
                </Button>
              </div>
              <p className="mt-6 text-sm leading-relaxed text-ink-muted sm:text-base">
                Or email{" "}
                <a
                  href={`mailto:${siteConfig.email}`}
                  className={inkLink}
                >
                  {siteConfig.email}
                </a>{" "}
                or{" "}
                <a
                  href={siteConfig.whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={inkLink}
                >
                  message us on WhatsApp
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
                .
              </p>
            </div>

            <div className="border-t border-ink-muted/25 pt-8 lg:border-l lg:border-t-0 lg:pl-10 lg:pt-0">
              <h3 className="font-mono text-xs uppercase tracking-[0.2em] text-teal">Where we work</h3>
              <p className="mt-4 flex items-center gap-2 text-lg font-semibold text-ink-foreground">
                <MapPin aria-hidden focusable="false" className="h-4 w-4 shrink-0 text-teal-200" strokeWidth={1.75} />
                {siteConfig.location}
              </p>
              <p className="mt-3 text-base leading-relaxed text-ink-foreground/90">{aboutLocation.statement}</p>
              <p className="mt-3 text-sm leading-relaxed text-ink-muted">{aboutLocation.detail}</p>
            </div>
          </div>
        </Container>
      </section>
    </div>
  );
}
