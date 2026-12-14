/**
 * Analytics readiness — a typed event vocabulary with NO collection.
 *
 * The Cookie Policy states that this site runs no analytics and sets no
 * tracking cookies, so `trackEvent` sends nothing anywhere. It only
 * dispatches a `kipeo:analytics` DOM event in the visitor's own browser,
 * which nothing listens to today. When analytics is approved (policy
 * update, consent mechanism, GA4 property — see
 * docs/insights/ANALYTICS_READINESS.md), a single listener can forward these
 * events, and no component has to change.
 *
 * Rules:
 *  - Identifiers only (article id, service id, slugs). Never names, emails,
 *    form contents or anything else that identifies a person.
 *  - A CTA click is `enquiry_cta_click` / `enquiry_start`, never a lead.
 *    Only `enquiry_submitted` (after the server accepted the form) means an
 *    enquiry was sent; "qualified lead" is decided later, by a person, and
 *    is not a website event.
 */

export type AnalyticsEventMap = {
  article_view: { article_id: string; category: string; primary_service: string };
  article_progress: { article_id: string; percent: 25 | 50 | 75 | 100 };
  service_link_click: { article_id?: string; service_id: string; placement: string };
  related_article_click: { article_id: string; target_article_id: string };
  related_project_click: { article_id: string; project_slug: string };
  share_click: { article_id: string; method: "copy" | "linkedin" | "whatsapp" | "email" | "native" };
  enquiry_cta_click: { article_id?: string; service_id?: string; placement: string };
  enquiry_start: { service_id?: string; page_path: string };
  enquiry_submitted: { service_id?: string; page_path: string };
  archive_search: { result_count: number; has_category: boolean };
};

export type AnalyticsEventName = keyof AnalyticsEventMap;

export const ANALYTICS_DOM_EVENT = "kipeo:analytics";

export function trackEvent<N extends AnalyticsEventName>(name: N, properties: AnalyticsEventMap[N]): void {
  if (typeof window === "undefined") return;
  try {
    window.dispatchEvent(new CustomEvent(ANALYTICS_DOM_EVENT, { detail: { name, properties } }));
  } catch {
    // Never let measurement break the page.
  }
}

/**
 * Server-rendered links declare their event with data attributes, and the
 * article page's tracker forwards clicks on them (one delegated listener, no
 * per-link client components):
 *
 *   <a data-analytics-event="service_link_click" data-analytics-props='{"service_id":"…"}'>
 */
export function analyticsAttributes<N extends AnalyticsEventName>(
  name: N,
  properties: Partial<AnalyticsEventMap[N]>,
): Record<string, string> {
  return { "data-analytics-event": name, "data-analytics-props": JSON.stringify(properties) };
}
