import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ArrowUp } from "lucide-react";
import { Container } from "@/components/layout/container";
import { InsightMedia } from "@/components/sections/insights/insight-media";
import { InsightCard } from "@/components/sections/insights/insight-card";
import { cardGridColumns, cardGridGaps } from "@/components/sections/insights/editorial-styles";
import { ArticleToc } from "@/components/sections/insights/article-toc";
import { ArticleTocMobile } from "@/components/sections/insights/article-toc-mobile";
import { ArticleShare } from "@/components/sections/insights/article-share";
import { ArticleReadingTracker } from "@/components/sections/insights/article-reading-tracker";
import { RelatedProject, ServiceCTA } from "@/components/sections/insights/article-blocks";
import { getInsightBySlug, getVisibleInsights, toSummary } from "@/lib/insights";
import { relatedInsights } from "@/lib/insight-related";
import { INSIGHTS_FEED_PATH } from "@/lib/insight-paths";
import { analyticsAttributes } from "@/lib/analytics";
import { formatInsightDate } from "@/lib/format-date";
import { buildMetadata } from "@/lib/metadata";
import { blogPostingSchema, breadcrumbListSchema } from "@/lib/schema";
import { siteConfig } from "@/content/site-config";
import { insightImageFor } from "@/content/insights";

/**
 * /insights/[slug] — one article.
 *
 * Desktop: sticky table of contents (left) beside a ~720px reading column.
 * Below `lg`: the contents collapse into a disclosure above the text, and
 * nothing sticks over the article. Everything a reader needs is
 * server-rendered; the client parts are the TOC highlight, the progress bar
 * and the copy/native-share buttons.
 */

export const dynamicParams = false;

export async function generateStaticParams() {
  return (await getVisibleInsights()).map((insight) => ({ slug: insight.slug }));
}

export async function generateMetadata({ params }: PageProps<"/insights/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const result = await getInsightBySlug(slug);
  if (!result) return {};

  const { insight } = result;
  const title = insight.seoTitle ?? insight.title;
  return buildMetadata({
    title: { absolute: `${title} | Kipeo Digital` },
    description: insight.description,
    keywords: insight.tags,
    authors: [{ name: insight.author.name, url: `${siteConfig.url}${insight.author.url}` }],
    alternates: {
      canonical: insight.canonicalUrl ?? insight.url,
      types: { "application/rss+xml": [{ url: INSIGHTS_FEED_PATH, title: "Kipeo Digital Insights" }] },
    },
    openGraph: {
      url: insight.url,
      title: insight.title,
      description: insight.description,
      type: "article",
      publishedTime: insight.publishedAt,
      modifiedTime: insight.updatedAt ?? insight.publishedAt,
      section: insight.category.label,
      tags: insight.tags,
      authors: [`${siteConfig.url}${insight.author.url}`],
    },
    twitter: { title: insight.title, description: insight.description },
    ...(insight.unpublished ? { robots: { index: false, follow: false } } : {}),
  });
}

export default async function InsightArticlePage({ params }: PageProps<"/insights/[slug]">) {
  const { slug } = await params;
  const result = await getInsightBySlug(slug);
  if (!result) notFound();

  const { Content, insight } = result;
  const summary = toSummary(insight);
  const others = (await getVisibleInsights()).map(toSummary);
  const related = relatedInsights(summary, others, 3);
  const absoluteUrl = `${siteConfig.url}${insight.url}`;
  const articleImage = insightImageFor(insight, "article");
  const hasOwnCta = insight.usedComponents.includes("ServiceCTA");
  const hasMedia = Boolean(articleImage || insight.visual);
  // `insight.toc` is already empty when the article is short or has its contents turned off.
  const showToc = insight.toc.length > 0;
  const dateUpdated = insight.updatedAt && insight.updatedAt !== insight.publishedAt ? insight.updatedAt : undefined;

  return (
    <>
      <ArticleReadingTracker
        articleId={insight.id}
        category={insight.category.id}
        primaryService={insight.primaryService}
        targetId="article-body"
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            blogPostingSchema({
              ...insight,
              image: articleImage,
              shareImage: `${absoluteUrl}/opengraph-image`,
            }),
          ),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            breadcrumbListSchema([
              { name: "Home", url: siteConfig.url },
              { name: "Insights", url: `${siteConfig.url}/insights` },
              { name: insight.title, url: absoluteUrl },
            ]),
          ),
        }}
      />

      <article id="top" className="bg-paper pb-16 sm:pb-20">
        {insight.unpublished ? (
          <div className="border-b border-error/40 bg-error-surface py-3 text-center text-sm font-medium text-error-fg">
            Unpublished preview: this article is a {insight.status === "draft" ? "draft" : `scheduled for ${formatInsightDate(insight.publishedAt)}`} and is not public.
          </div>
        ) : null}

        <Container>
          <div className="lg:grid lg:grid-cols-[13.5rem_minmax(0,45rem)] lg:justify-center lg:gap-x-12 xl:grid-cols-[15rem_minmax(0,46rem)] xl:gap-x-20">
            {/* Header */}
            <header className="pt-8 sm:pt-10 lg:col-start-2 lg:pt-14">
              <nav aria-label="Breadcrumb">
                <ol className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-sm text-slate">
                  <li>
                    <Link href="/" className="inline-flex min-h-8 items-center hover:text-teal-strong">
                      Home
                    </Link>
                  </li>
                  <li aria-hidden>/</li>
                  <li>
                    <Link href="/insights" className="inline-flex min-h-8 items-center hover:text-teal-strong">
                      Insights
                    </Link>
                  </li>
                  <li aria-hidden className="hidden sm:block">
                    /
                  </li>
                  <li className="hidden min-w-0 max-w-[28ch] truncate sm:block" aria-current="page">
                    {insight.title}
                  </li>
                </ol>
              </nav>

              <p className="mt-7 text-sm font-medium text-teal-strong">
                <Link href={`/insights?category=${insight.category.id}`} className="hover:text-link-hover hover:underline">
                  {insight.category.label}
                </Link>
              </p>
              <h1 className="mt-3 font-display text-[clamp(2rem,1.5rem+2vw,3rem)] font-semibold leading-[1.12] tracking-[-0.02em] text-paper-foreground [text-wrap:balance]">
                {insight.title}
              </h1>
              <p className="mt-5 text-[1.1875rem] leading-[1.6] text-paper-foreground/80 sm:text-[1.3125rem]">{insight.intro}</p>

              <div className="mt-7 flex flex-col gap-1 border-y border-neutral-200 py-4 text-sm text-slate sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-x-6">
                <p>
                  By{" "}
                  <Link href={insight.author.url} className="font-medium text-paper-foreground hover:text-teal-strong">
                    {insight.author.name}
                  </Link>
                  {insight.author.role ? <span>, {insight.author.role}</span> : null}
                  {insight.reviewer ? (
                    <>
                      {" · Reviewed by "}
                      <Link href={insight.reviewer.url} className="font-medium text-paper-foreground hover:text-teal-strong">
                        {insight.reviewer.name}
                      </Link>
                    </>
                  ) : null}
                </p>
                <p>
                  <time dateTime={insight.publishedAt}>{formatInsightDate(insight.publishedAt)}</time>
                  {dateUpdated ? (
                    <>
                      <span aria-hidden className="mx-2">·</span>
                      Updated <time dateTime={dateUpdated}>{formatInsightDate(dateUpdated)}</time>
                    </>
                  ) : null}
                  <span aria-hidden className="mx-2">·</span>
                  {insight.readingMinutes} min read
                </p>
              </div>
            </header>

            {hasMedia ? (
              <figure className="mt-8 lg:col-start-2">
                <InsightMedia
                  insight={insight}
                  placement="article"
                  priority={Boolean(articleImage)}
                  aspect="natural"
                  visualClassName="sm:scale-125 lg:scale-[1.35]"
                  sizes="(min-width: 1280px) 736px, (min-width: 1024px) 720px, calc(100vw - 48px)"
                />
                {articleImage?.caption ? (
                  <figcaption className="mt-3 text-sm leading-relaxed text-slate">{articleImage.caption}</figcaption>
                ) : null}
              </figure>
            ) : null}

            {/* Desktop sidebar: contents, share, back to top */}
            <aside aria-label="Article tools" className="hidden lg:col-start-1 lg:row-start-3 lg:block lg:pt-10">
              <div className="sticky top-28 flex flex-col gap-8">
                {showToc ? <ArticleToc items={insight.toc} /> : null}
                <div className={showToc ? "border-t border-neutral-200 pt-6" : undefined}>
                  <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.16em] text-slate">Share</p>
                  <div className="mt-3">
                    <ArticleShare url={absoluteUrl} title={insight.title} articleId={insight.id} size="compact" />
                  </div>
                  <a
                    href="#top"
                    className="mt-4 inline-flex min-h-10 w-fit items-center gap-1.5 text-sm font-medium text-slate hover:text-teal-strong"
                  >
                    <ArrowUp aria-hidden className="h-4 w-4" />
                    Back to top
                  </a>
                </div>
              </div>
            </aside>

            {/* Reading column */}
            <div className="mt-8 lg:col-start-2 lg:row-start-3 lg:mt-10">
              {showToc ? (
                <div className="mb-10">
                  <ArticleTocMobile items={insight.toc} />
                </div>
              ) : null}

              <div
                id="article-body"
                className="text-[1.0625rem] leading-[1.8] text-slate [overflow-wrap:break-word] sm:text-[1.125rem]"
              >
                <Content />
              </div>

              {!hasOwnCta ? (
                <ServiceCTA
                  service={insight.primaryService}
                  heading={insight.cta?.heading}
                  body={insight.cta?.body}
                  articleId={insight.id}
                />
              ) : null}

              {insight.relatedProjects.length > 0 ? (
                <section aria-labelledby="related-work" className="mt-12">
                  <h2 id="related-work" className="text-sm font-semibold uppercase tracking-[0.08em] text-slate">
                    Related work
                  </h2>
                  {insight.relatedProjects.map((project) => (
                    <RelatedProject key={project} slug={project} articleId={insight.id} />
                  ))}
                </section>
              ) : null}

              <section aria-label="About the author" className="mt-12 border-t border-neutral-200 pt-8">
                <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.16em] text-slate">Written by</p>
                <p className="mt-2 text-base font-semibold text-paper-foreground">
                  <Link href={insight.author.url} className="hover:text-teal-strong">
                    {insight.author.name}
                  </Link>
                  {insight.author.role ? <span className="font-normal text-slate">, {insight.author.role}</span> : null}
                </p>
                {insight.author.bio ? (
                  <p className="mt-1.5 max-w-[60ch] text-[0.9375rem] leading-relaxed text-slate">{insight.author.bio}</p>
                ) : null}
              </section>

              <footer className="mt-8 flex flex-col gap-6 border-t border-neutral-200 pt-8">
                <div>
                  <p className="text-sm font-semibold text-paper-foreground">Share this article</p>
                  <div className="mt-3">
                    <ArticleShare url={absoluteUrl} title={insight.title} articleId={insight.id} />
                  </div>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <Link
                    href="/insights"
                    className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-teal-strong hover:text-link-hover"
                  >
                    <ArrowLeft aria-hidden className="h-4 w-4" />
                    Back to Insights
                  </Link>
                  <a
                    href="#top"
                    className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-slate hover:text-teal-strong lg:hidden"
                  >
                    <ArrowUp aria-hidden className="h-4 w-4" />
                    Back to top
                  </a>
                </div>
              </footer>
            </div>
          </div>
        </Container>
      </article>

      {related.length > 0 ? (
        <section aria-labelledby="continue-reading" className="border-t border-neutral-200 bg-ivory py-14 sm:py-16 lg:py-20">
          <Container>
            <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
              <h2
                id="continue-reading"
                className="font-display text-[1.75rem] font-semibold leading-tight tracking-[-0.012em] text-paper-foreground sm:text-[2rem]"
              >
                Continue reading
              </h2>
              <Link
                href="/insights"
                className="inline-flex min-h-11 items-center text-sm font-medium text-teal-strong underline decoration-teal-strong/30 underline-offset-4 hover:text-link-hover"
              >
                All insights
              </Link>
            </div>
            <ul className={`mt-10 grid ${cardGridGaps} ${cardGridColumns(related.length)}`}>
              {related.map((item) => (
                <li key={item.slug}>
                  <InsightCard
                    insight={item}
                    linkProps={analyticsAttributes("related_article_click", {
                      article_id: insight.id,
                      target_article_id: item.id,
                    })}
                  />
                </li>
              ))}
            </ul>
          </Container>
        </section>
      ) : null}
    </>
  );
}
