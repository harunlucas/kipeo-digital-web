import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, ChevronRight } from "lucide-react";
import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";
import { AnimatedLink } from "@/components/sections/home/animated-link";
import {
  engagementStatusLabels,
  portfolioGroupLabels,
  type GrowthCaseStudy,
} from "@/content/case-studies";
import { serviceGroups } from "@/content/service-groups";
import { getPublicInsights } from "@/lib/insights";
import { formatInsightDate } from "@/lib/format-date";
import { isPublished } from "@/lib/work-visibility";
import { Fact, StoryBlock, StoryList } from "./story-block";

/**
 * A digital-marketing and SEO case study (`group: "growth"`).
 *
 * Built so that only confirmed material appears: the hero, client overview
 * (from the client's own website, with the source linked), engagement facts
 * and services always render; objectives, approach, work delivered, gallery,
 * results, testimonial and dates render only when their field is filled in.
 * Results show only metrics marked `verified`, always with their source and
 * measurement period; the testimonial only when `approved`. Kipeo is credited
 * with marketing and SEO alone, never with the client's website.
 */
export async function GrowthCaseStudyView({ study }: { study: GrowthCaseStudy }) {
  const { client, engagement, growth } = study;

  const publicInsights = await getPublicInsights();
  const relatedInsights = (growth.relatedInsights ?? [])
    .map((slug) => publicInsights.find((insight) => insight.slug === slug))
    .filter((insight) => insight !== undefined);

  const relatedServices = serviceGroups.filter((group) => engagement.serviceGroups.includes(group.id));
  const verifiedMetrics = growth.results?.metrics.filter((metric) => metric.verified) ?? [];
  const testimonial = growth.testimonial?.approved ? growth.testimonial : undefined;
  const primaryService = engagement.serviceGroups[0];

  return (
    <div className="bg-ivory">
      <Container className="pt-8 sm:pt-10">
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-1 text-sm text-slate">
            <li>
              <Link href="/" className="inline-flex min-h-11 items-center hover:text-teal-strong">
                Home
              </Link>
            </li>
            <li aria-hidden>
              <ChevronRight className="h-3.5 w-3.5 text-slate-muted" />
            </li>
            <li>
              <Link href="/work" className="inline-flex min-h-11 items-center hover:text-teal-strong">
                Work
              </Link>
            </li>
            <li aria-hidden>
              <ChevronRight className="h-3.5 w-3.5 text-slate-muted" />
            </li>
            <li>
              <span aria-current="page" className="font-medium text-paper-foreground">
                {client.name}
              </span>
            </li>
          </ol>
        </nav>

        {!isPublished(study) ? (
          <p
            role="note"
            className="mt-4 rounded-xl border border-error/40 bg-error-surface px-4 py-3 text-sm font-medium text-error-fg"
          >
            Unpublished preview: this case study is a draft awaiting client approval. It is not listed publicly and
            is not indexed.
          </p>
        ) : null}

        <header className="mt-4 grid gap-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end lg:gap-16">
          <div>
            <p className="text-sm text-slate-muted">
              {portfolioGroupLabels.growth} · {client.legalName}
            </p>
            <h1 className="mt-3 font-display text-[clamp(2.125rem,1.5rem+2.4vw,3.375rem)] font-semibold leading-[1.06] tracking-[-0.02em] text-paper-foreground [text-wrap:balance]">
              {study.title}
            </h1>
            <p className="mt-5 max-w-[42rem] text-lg leading-relaxed text-slate sm:text-xl">{study.summary}</p>
            <div className="mt-8 flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:gap-7">
              {primaryService ? (
                <Button enquiry={primaryService} variant="primary" size="lg">
                  Discuss your SEO and marketing
                </Button>
              ) : null}
              {client.website ? (
                <AnimatedLink href={client.website.href} externalHost={client.website.host}>
                  {`Visit ${client.website.host}`}
                </AnimatedLink>
              ) : null}
            </div>
          </div>

          <div className="rounded-2xl border border-neutral-300 bg-paper-elevated p-5 sm:p-6">
            {client.logo ? (
              <Image
                src={client.logo.src}
                alt={client.logo.alt}
                width={client.logo.width}
                height={client.logo.height}
                sizes="160px"
                className="mb-4 h-10 w-auto"
              />
            ) : null}
            <p className="font-serif-display text-[clamp(1.5rem,1.2rem+1.2vw,2rem)] italic leading-tight text-teal-strong [overflow-wrap:anywhere]">
              {client.website?.host ?? client.name}
            </p>
            <dl aria-label="Engagement at a glance" className="mt-4 divide-y divide-neutral-300/70 border-t border-neutral-300 text-sm">
              <Fact label="Client">{client.legalName}</Fact>
              {client.industry ? <Fact label="Industry">{client.industry}</Fact> : null}
              {client.location ? <Fact label="Location">{client.location}</Fact> : null}
              <Fact label="Engagement">
                <span className="inline-flex items-center gap-2">
                  <span aria-hidden className="inline-flex h-2 w-2 rounded-full bg-teal" />
                  {engagementStatusLabels[engagement.status]}
                </span>
              </Fact>
              {engagement.startDate ? <Fact label="Since">{formatInsightDate(engagement.startDate)}</Fact> : null}
              {engagement.endDate ? <Fact label="Until">{formatInsightDate(engagement.endDate)}</Fact> : null}
              <Fact label="Our role">{engagement.services.join(", ")}</Fact>
            </dl>
          </div>
        </header>
      </Container>

      <Container className="pb-20 sm:pb-24">
        <div className="mt-12 sm:mt-14">
          <StoryBlock id="client-overview" heading="Client overview">
            <p>{growth.overview}</p>
            <p className="mt-4 text-[0.9375rem] text-slate-muted">{study.disclosure}</p>
            <div className="mt-5">
              <AnimatedLink href={growth.overviewSource.href} externalHost={growth.overviewSource.host}>
                {growth.overviewSource.label}
              </AnimatedLink>
            </div>
          </StoryBlock>

          <StoryBlock id="services-provided" heading="Services provided">
            <StoryList items={engagement.services} />
          </StoryBlock>

          {growth.objectives?.length ? (
            <StoryBlock id="objectives" heading="Business objectives">
              <StoryList items={growth.objectives} />
            </StoryBlock>
          ) : null}

          {growth.approach?.length ? (
            <StoryBlock id="approach" heading="Our approach">
              <StoryList items={growth.approach} />
            </StoryBlock>
          ) : null}

          {growth.delivered?.length ? (
            <StoryBlock id="delivered" heading="Work delivered">
              <StoryList items={growth.delivered} />
            </StoryBlock>
          ) : null}

          {growth.gallery?.length ? (
            <section aria-labelledby="gallery" className="border-t border-neutral-300/70 py-10 sm:py-12">
              <h2 id="gallery" className="font-display text-xl font-semibold tracking-[-0.01em] text-paper-foreground">
                Campaign and creative work
              </h2>
              <ul className="mt-8 grid gap-8 sm:grid-cols-2">
                {growth.gallery.map((item) => (
                  <li key={item.src}>
                    <figure>
                      <Image
                        src={item.src}
                        alt={item.alt}
                        width={item.width}
                        height={item.height}
                        sizes="(min-width: 1280px) 600px, (min-width: 640px) 50vw, calc(100vw - 48px)"
                        quality={90}
                        loading="lazy"
                        className="h-auto w-full rounded-xl shadow-[0_0_0_1px_rgb(13_17_23/0.06),0_16px_32px_-24px_rgb(13_17_23/0.45)]"
                      />
                      {item.caption ? (
                        <figcaption className="mt-3 text-sm leading-relaxed text-slate">{item.caption}</figcaption>
                      ) : null}
                    </figure>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {growth.results && verifiedMetrics.length > 0 ? (
            <section aria-labelledby="results" className="border-t border-neutral-300/70 py-10 sm:py-12">
              <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-14">
                <h2 id="results" className="font-display text-xl font-semibold tracking-[-0.01em] text-paper-foreground">
                  Verified results
                </h2>
                <p className="text-sm text-slate-muted">
                  {growth.results.period.label ??
                    `${formatInsightDate(growth.results.period.start)} to ${formatInsightDate(growth.results.period.end)}`}
                </p>
              </div>
              <dl className="mt-8 grid gap-x-10 sm:grid-cols-2 lg:ml-[calc((100%-3.5rem)/3+3.5rem)] lg:grid-cols-3">
                {verifiedMetrics.map((metric) => (
                  <div key={metric.label} className="border-t border-neutral-300 pb-6 pt-4">
                    <dt className="text-sm text-slate">{metric.label}</dt>
                    <dd className="mt-1 font-display text-3xl font-semibold tracking-[-0.02em] text-paper-foreground">
                      {metric.value}
                    </dd>
                    {metric.change ? <dd className="mt-1 text-sm font-medium text-teal-strong">{metric.change}</dd> : null}
                    <dd className="mt-1 text-xs text-slate-muted">Source: {metric.source}</dd>
                  </div>
                ))}
              </dl>
              {growth.results.note ? (
                <p className="mt-4 max-w-[65ch] text-sm text-slate-muted lg:ml-[calc((100%-3.5rem)/3+3.5rem)]">
                  {growth.results.note}
                </p>
              ) : null}
            </section>
          ) : null}

          {testimonial ? (
            <section aria-labelledby="testimonial" className="border-t border-neutral-300/70 py-10 sm:py-12">
              <h2 id="testimonial" className="sr-only">
                Client testimonial
              </h2>
              <figure className="lg:ml-[calc((100%-3.5rem)/3+3.5rem)]">
                <blockquote className="max-w-[40ch] font-serif-display text-[clamp(1.5rem,1.2rem+1.2vw,2.125rem)] italic leading-[1.3] text-paper-foreground">
                  <p>“{testimonial.quote}”</p>
                </blockquote>
                <figcaption className="mt-5 text-sm text-slate">
                  <span className="font-medium text-paper-foreground">{testimonial.name}</span>
                  {testimonial.role ? `, ${testimonial.role}` : null}
                </figcaption>
              </figure>
            </section>
          ) : null}

          {relatedServices.length > 0 ? (
            <StoryBlock id="related-services" heading="Related services">
              <ul className="space-y-1">
                {relatedServices.map((group) => (
                  <li key={group.id}>
                    <AnimatedLink href={group.href}>{group.title}</AnimatedLink>
                    <p className="text-[0.9375rem] text-slate-muted">{group.description}</p>
                  </li>
                ))}
              </ul>
            </StoryBlock>
          ) : null}

          {relatedInsights.length > 0 ? (
            <StoryBlock id="related-insights" heading="Related reading">
              <ul className="divide-y divide-neutral-300/70 border-y border-neutral-300/70">
                {relatedInsights.map((insight) => (
                  <li key={insight.slug}>
                    <Link
                      href={insight.url}
                      className="group flex items-start justify-between gap-4 py-4 text-paper-foreground transition-colors hover:text-teal-strong"
                    >
                      <span>
                        <span className="block font-medium">{insight.title}</span>
                        <span className="mt-1 block text-sm text-slate">{insight.excerpt}</span>
                      </span>
                      <ArrowUpRight
                        aria-hidden
                        className="mt-1 h-4 w-4 shrink-0 transition-transform duration-200 group-hover:-translate-y-[2px] group-hover:translate-x-[2px] motion-reduce:transition-none"
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            </StoryBlock>
          ) : null}
        </div>

        <div className="border-t border-neutral-300 pt-12 sm:pt-14">
          <div className="flex flex-col items-start gap-6 sm:flex-row sm:items-center sm:justify-between">
            <p className="max-w-xl font-display text-2xl font-semibold leading-snug tracking-[-0.01em] text-paper-foreground">
              Want more of the right people to find you?{" "}
              <span className="font-serif-display text-[1.08em] font-normal italic text-teal-strong">Let’s talk it through.</span>
            </p>
            <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:gap-7">
              {primaryService ? (
                <Button enquiry={primaryService} variant="primary" size="lg">
                  Discuss SEO and marketing
                </Button>
              ) : null}
              <AnimatedLink href="/work">More work</AnimatedLink>
            </div>
          </div>
        </div>
      </Container>
    </div>
  );
}
