# Analytics readiness (Insights and enquiries)

**Current state: no analytics.** The Cookie Policy states that Kipeo Digital
runs no analytics and sets no tracking cookies. Nothing in this branch sends
data anywhere. `trackEvent` in `src/lib/analytics.ts` only dispatches a
`kipeo:analytics` DOM event inside the visitor's own browser, and nothing
listens to it.

## Events already emitted (locally)

| Event | When | Properties (identifiers only) |
|---|---|---|
| `article_view` | Article page loads | `article_id`, `category`, `primary_service` |
| `article_progress` | 25 / 50 / 75 / 100 % of the article body read | `article_id`, `percent` |
| `service_link_click` | "Explore …" in a service CTA | `article_id`, `service_id`, `placement` |
| `enquiry_cta_click` | "Start a project" in an article CTA | `article_id`, `service_id`, `placement` |
| `related_article_click` | Card in "Continue reading" | `article_id`, `target_article_id` |
| `related_project_click` | Related project card | `article_id`, `project_slug` |
| `share_click` | Copy / LinkedIn / WhatsApp / email / native share | `article_id`, `method` |
| `archive_search` | Search settles on /insights | `result_count`, `has_category` (no query text) |
| `enquiry_start` | Enquiry panel opens (any page) | `service_id`, `page_path` |
| `enquiry_submitted` | Server accepted an enquiry | `service_id`, `page_path` |

Rules: no names, emails, phone numbers, message text or search terms. A CTA
click or panel open is **not** a lead. Only `enquiry_submitted` means an
enquiry was sent. "Qualified lead" is a judgement made later by the team (in
the inbox or a CRM) and is not a website event; record it there and join on
date/service if needed.

## To enable Google Analytics 4 later

1. **Decide and document.** Update the Privacy Policy and Cookie Policy
   (what is collected, purpose, retention, processors, visitor rights). This is a
   change of a public promise, so agree it before any code ships.
2. **Consent.** GA4 sets cookies, so it needs consent under GDPR/UK GDPR and
   Kenya's Data Protection Act. Add a consent control (accept/reject with
   equal prominence, choice remembered, withdrawable from the Cookie Policy page).
   Use Google Consent Mode v2 with `analytics_storage` defaulting to `denied`.
   Alternatively, choose a cookieless, privacy-first tool and document that.
3. **Property.** Create a GA4 property and web data stream for
   `https://kipeodigital.com`; enable IP-anonymous defaults, set data
   retention, disable Google Signals and ads personalisation unless agreed.
   Store the measurement id as `NEXT_PUBLIC_GA_MEASUREMENT_ID` (public by
   design; it is not a secret, but never commit other credentials).
4. **Loader.** Load `gtag.js` with `next/script` (`strategy="afterInteractive"`)
   only after consent, and only when the env var is set.
5. **Bridge.** One client listener forwards local events:
   `window.addEventListener("kipeo:analytics", (e) => gtag("event", e.detail.name, e.detail.properties))`.
   No component changes are needed.
6. **Key events.** Mark `enquiry_submitted` as a key event (conversion);
   keep `enquiry_cta_click`/`enquiry_start` as funnel steps.
7. **Custom dimensions.** Register `article_id`, `category`,
   `primary_service`, `service_id`, `placement` as event-scoped dimensions.
8. **Verify** in GA4 DebugView on a Preview deployment before Production.

## Google Search Console

Search Console needs no code or cookies and can be set up now:

1. Add a **Domain property** for `kipeodigital.com` (DNS TXT verification at
   the domain registrar), so every subdomain and protocol is covered.
2. Submit `https://kipeodigital.com/sitemap.xml`.
3. Watch Pages (indexing), Performance (queries per `/insights/*` URL),
   Enhancements (structured data) and Core Web Vitals (field data).
4. Optionally link Search Console to GA4 once GA4 exists.

No credentials, tokens or verification files are added to the repository
for either service.
