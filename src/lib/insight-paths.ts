/** Archive page URL: page 1 is /insights itself, later pages /insights/page/<n>. */
export function insightsPageHref(page: number): string {
  return page <= 1 ? "/insights" : `/insights/page/${page}`;
}

export const INSIGHTS_FEED_PATH = "/insights/feed.xml";
