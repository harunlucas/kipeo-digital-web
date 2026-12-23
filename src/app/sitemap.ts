import type { MetadataRoute } from "next";
import { siteConfig } from "@/content/site-config";
import { getPublicArchivePageCount, getPublicInsights } from "@/lib/insights";
import { insightsPageHref } from "@/lib/insight-paths";
import { impactBuildConfig } from "@/content/impact-build";
import { publishedCaseStudies } from "@/lib/work-visibility";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Public articles only: drafts and future-dated articles never appear,
  // even on a preview deployment. Article dates come from their own
  // metadata, so a rebuild never changes them.
  const insights = await getPublicInsights();
  const archivePages = await getPublicArchivePageCount();
  const latestInsightDate = insights.reduce<string | undefined>((latest, insight) => {
    const date = insight.updatedAt ?? insight.publishedAt;
    return !latest || date > latest ? date : latest;
  }, undefined);

  // Only listed once the programme is publicly visible — excluded entirely
  // while status is "draft". The apply form is additionally excluded unless
  // a cycle is actually open, since there's nothing to index otherwise.
  const impactBuildIsPublic = impactBuildConfig.status !== "draft";
  const impactBuildRoutes: MetadataRoute.Sitemap = impactBuildIsPublic
    ? [
        {
          url: `${siteConfig.url}/impact-build`,
          lastModified: new Date(),
          changeFrequency: "monthly",
          priority: 0.5,
        },
        {
          url: `${siteConfig.url}/impact-build/terms`,
          lastModified: new Date(),
          changeFrequency: "yearly",
          priority: 0.3,
        },
        ...(impactBuildConfig.status === "open"
          ? [
              {
                url: `${siteConfig.url}/impact-build/apply`,
                lastModified: new Date(),
                changeFrequency: "monthly" as const,
                priority: 0.4,
              },
            ]
          : []),
      ]
    : [];

  return [
    {
      url: siteConfig.url,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 1,
    },
    {
      url: `${siteConfig.url}/services`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${siteConfig.url}/work`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.9,
    },
    // Published case studies only: drafts awaiting client approval never appear, even under work preview.
    ...publishedCaseStudies().map((study) => ({
      url: `${siteConfig.url}/work/${study.slug}`,
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
    {
      url: `${siteConfig.url}/about`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${siteConfig.url}/insights`,
      lastModified: latestInsightDate ? new Date(latestInsightDate) : new Date(),
      changeFrequency: "weekly",
      priority: 0.8,
    },
    ...Array.from({ length: archivePages - 1 }, (_, index) => ({
      url: `${siteConfig.url}${insightsPageHref(index + 2)}`,
      lastModified: latestInsightDate ? new Date(latestInsightDate) : new Date(),
      changeFrequency: "weekly" as const,
      priority: 0.4,
    })),
    {
      url: `${siteConfig.url}/studio`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${siteConfig.url}/contact`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.9,
    },
    ...insights.map((insight) => ({
      url: `${siteConfig.url}/insights/${insight.slug}`,
      lastModified: new Date(insight.updatedAt ?? insight.publishedAt),
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
    {
      url: `${siteConfig.url}/privacy-policy`,
      lastModified: new Date(),
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${siteConfig.url}/terms`,
      lastModified: new Date(),
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${siteConfig.url}/cookie-policy`,
      lastModified: new Date(),
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${siteConfig.url}/accessibility`,
      lastModified: new Date(),
      changeFrequency: "yearly",
      priority: 0.3,
    },
    ...impactBuildRoutes,
  ];
}
