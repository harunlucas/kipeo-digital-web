import { getPublicInsights } from "@/lib/insights";
import { siteConfig } from "@/content/site-config";

/**
 * RSS 2.0 feed of public Insights articles, generated at build time from
 * the same repository as the pages — nothing to maintain by hand. Drafts
 * and scheduled articles are never included (strict public list, even on a
 * preview deployment).
 */
export const dynamic = "force-static";

const escapeXml = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");

/** RFC 822 date at 00:00 East Africa Time (the calendar day shown on the page). */
const rfc822 = (day: string) => new Date(`${day}T00:00:00+03:00`).toUTCString();

export async function GET() {
  const insights = await getPublicInsights();
  const feedUrl = `${siteConfig.url}/insights/feed.xml`;
  const lastBuild = insights[0] ? rfc822(insights[0].updatedAt ?? insights[0].publishedAt) : new Date(0).toUTCString();

  const items = insights
    .map((insight) => {
      const url = `${siteConfig.url}${insight.url}`;
      return `    <item>
      <title>${escapeXml(insight.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <pubDate>${rfc822(insight.publishedAt)}</pubDate>
      <description>${escapeXml(insight.excerpt)}</description>
      <category>${escapeXml(insight.category.label)}</category>
    </item>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(`${siteConfig.name} Insights`)}</title>
    <link>${siteConfig.url}/insights</link>
    <description>${escapeXml("Practical guides on building better software, improving websites and connecting the systems businesses rely on.")}</description>
    <language>en</language>
    <lastBuildDate>${lastBuild}</lastBuildDate>
    <atom:link href="${feedUrl}" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>
`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
