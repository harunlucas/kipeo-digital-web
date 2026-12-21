import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";
import { AnimatedLink } from "@/components/sections/home/animated-link";
import { getInsightArchive } from "@/lib/insights";
import { insightsPageHref, INSIGHTS_FEED_PATH } from "@/lib/insight-paths";
import { buildMetadata } from "@/lib/metadata";
import { blogSchema, breadcrumbListSchema } from "@/lib/schema";
import { siteConfig } from "@/content/site-config";
import { InsightsHero } from "./insights-hero";
import { InsightFeature } from "./insight-feature";
import { InsightArchive } from "./insight-archive";

export const INSIGHTS_INTRO =
  "Practical guides on building better software, improving websites and connecting the systems businesses rely on.";

const BASE_TITLE = "Software and Digital Strategy Insights | Kipeo Digital";
const BASE_DESCRIPTION =
  "Practical guides from Kipeo Digital on planning and building business software, improving websites and connecting the systems businesses rely on.";

/** Unique title, description and self-canonical for each archive page. */
export function insightsArchiveMetadata(page: number, pageCount: number): Metadata {
  const href = insightsPageHref(page);
  const title = page > 1 ? `Insights — Page ${page} of ${pageCount} | Kipeo Digital` : BASE_TITLE;
  const description = page > 1 ? `${BASE_DESCRIPTION} Page ${page} of ${pageCount}.` : BASE_DESCRIPTION;

  return buildMetadata({
    title: { absolute: title },
    description,
    alternates: {
      canonical: href,
      types: { "application/rss+xml": [{ url: INSIGHTS_FEED_PATH, title: "Kipeo Digital Insights" }] },
    },
    openGraph: { url: href, title, description },
    twitter: { title, description },
  });
}

/**
 * /insights and /insights/page/<n>, in reading order: hero → featured article
 * → search, filters and card grid → pagination → closing invitation.
 *
 * Page 1 carries the full hero and the featured article; later pages use a
 * compact heading so their cards start at the top. The featured article is
 * left out of the default grid (it sits directly above) but is included in
 * search and category results.
 */
export async function InsightsArchivePage({ page }: { page: number }) {
  const archive = await getInsightArchive(page);
  if (!archive) notFound();

  const { featured, all, rest, pageItems, pageCount, categories } = archive;
  const isFirst = page === 1;
  const url = `${siteConfig.url}${insightsPageHref(page)}`;
  const listed = isFirst && featured ? [featured, ...pageItems] : pageItems;

  return (
    <div className="bg-ivory">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            blogSchema({
              url,
              description: BASE_DESCRIPTION,
              posts: listed.map((item) => ({
                url: item.url,
                title: item.title,
                publishedAt: item.publishedAt,
                updatedAt: item.updatedAt,
              })),
            }),
          ),
        }}
      />
      {!isFirst ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(
              breadcrumbListSchema([
                { name: "Home", url: siteConfig.url },
                { name: "Insights", url: `${siteConfig.url}/insights` },
                { name: `Page ${page}`, url },
              ]),
            ),
          }}
        />
      ) : null}

      <InsightsHero intro={isFirst ? INSIGHTS_INTRO : `Page ${page} of ${pageCount}.`} compact={!isFirst} />

      {isFirst ? (
        <section aria-label="Featured article" className="pb-14 pt-10 sm:pb-16 sm:pt-12 lg:pb-20 lg:pt-14">
          <Container>
            {featured ? (
              <InsightFeature insight={featured} />
            ) : (
              <p className="text-base text-slate">New articles are on the way.</p>
            )}
          </Container>
        </section>
      ) : null}

      {all.length > 1 ? (
        <section
          aria-labelledby="insights-archive-title"
          className={isFirst ? "border-t border-neutral-200 pb-16 pt-12 sm:pb-20 sm:pt-14" : "pb-16 pt-10 sm:pb-20"}
        >
          <Container>
            <InsightArchive all={all} rest={rest} pageItems={pageItems} categories={categories} page={page} pageCount={pageCount} />
          </Container>
        </section>
      ) : null}

      <section aria-labelledby="insights-next" className="border-t border-neutral-200 py-12 sm:py-14">
        <Container>
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between lg:gap-12">
            <div>
              <h2
                id="insights-next"
                className="font-display text-2xl font-semibold leading-tight tracking-[-0.01em] text-paper-foreground sm:text-[1.75rem]"
              >
                Have a system in mind?
              </h2>
              <p className="mt-2 max-w-lg text-base leading-relaxed text-slate">
                Tell us who will use it and what they need to get done.
              </p>
            </div>
            <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:gap-8">
              <Button enquiry variant="primary" size="lg">
                Start a project
              </Button>
              <AnimatedLink href="/services">Explore services</AnimatedLink>
            </div>
          </div>
        </Container>
      </section>
    </div>
  );
}
