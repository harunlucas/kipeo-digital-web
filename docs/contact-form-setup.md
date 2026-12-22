# /contact form — setup and configuration

Internal record only. Covers what's implemented, what still needs manual
provider/Vercel configuration, and the environment variables involved. See
`.env.example` for the copy-pasteable list.

## How a submission is handled

All three forms (the /contact enquiry form, the site-wide Start a Project
panel and the Impact Build application) go through one pipeline,
`src/lib/form-route.ts`, used by `/api/contact` and `/api/impact-build`:

1. Origin check (production: kipeodigital.com, www.kipeodigital.com, and on
   Vercel Preview that deployment's own URL).
2. Applications-open check (Impact Build only).
3. Per-IP rate limit (`src/lib/rate-limit.ts`; 5 per 10 min for enquiries,
   2 per 10 min for applications).
4. Body size cap, JSON parse, honeypot.
5. Strict Zod validation (`src/lib/contact-schema.ts`,
   `src/lib/impact-build-schema.ts`).
6. Duplicate guard (`src/lib/submission-guard.ts`): the browser sends a
   `submissionId` it reuses until a send succeeds. A repeat of a delivered
   submission gets the original success back and nothing is sent again;
   a concurrent repeat is refused as in progress.
7. Turnstile Siteverify (`src/lib/turnstile.ts`), with the form's `action`
   (`contact` / `impact-build`) checked.
8. Email delivery (`src/lib/email/deliver-form-emails.ts`).

Every failure returns a `kind` (`src/lib/form-response.ts`) that the forms
turn into a specific message. Visitors' entries are never cleared on
failure, and every failure message offers hello@kipeodigital.com directly.

## Email delivery (Brevo)

Brevo's transactional HTTP API, called directly with `fetch`
(`src/lib/email/brevo-client.ts`), with a 10-second timeout.

| Variable | Value | Purpose |
|---|---|---|
| `BREVO_API_KEY` | (secret) | Brevo API key. Server-only. |
| `CONTACT_FROM_EMAIL` | `hello@kipeodigital.com` | Sender of both emails. Must be a verified sender on the authenticated kipeodigital.com domain in Brevo. |
| `CONTACT_TO_EMAIL` | `hello@kipeodigital.com` | Inbox for notifications. |
| `CONTACT_FROM_NAME` | `Kipeo Digital` | Sender display name (falls back to the site name). |

Two emails per submission, both from `CONTACT_FROM_EMAIL`:

1. **Internal notification** to `CONTACT_TO_EMAIL`, Reply-To set to the
   visitor's validated address. If Brevo doesn't accept it, the submission
   fails (`kind: "delivery"`) and no acknowledgement is sent.
   - Enquiries: `New Project Enquiry (<Contact page | Start a Project>) | <Service> | <Name> | KD-XXXXXX`
     (no source tag if an old cached page sent it without one)
   - Applications: `New Impact Build Application | <Organisation> | KIB-XXXXXX`
2. **Acknowledgement** to the visitor, Reply-To `CONTACT_TO_EMAIL`. Sent only
   after the internal notification was accepted. If it fails, the
   submission still succeeds with `acknowledgementSent: false`, and the form
   tells the visitor their submission arrived and needn't be resent.
   - Enquiries: `We've received your enquiry (Ref. KD-XXXXXX)`
   - Applications: `Application received | Kipeo Impact Build (Ref. KIB-XXXXXX)`

Each submission gets one random, non-sequential reference
(`src/lib/generate-reference.ts`), quoted in both emails and returned to the
form as `reference`. The enquiry form also sends `source`
(`contact-page` or `start-project-panel`) so the notification names the form
it came from.

The templates render from a normalised submission record
(`src/lib/submission-record.ts`): reference, kind, source, ISO timestamp and
the submitted answers, never tokens or IPs. That shape is meant to be reused
as-is if submissions are later stored in a CRM or dashboard.

Templates (`src/lib/email/*-email-templates.ts`, layout in
`template-helpers.ts`) are table-based HTML with inline styles plus a
plain-text part. All visitor content is HTML-escaped; subjects and display
names have line breaks and control characters stripped
(`header-safety.ts`). The logo is a PNG served from `/email/logo.png`
(`src/app/email/logo.png/route.tsx`), because most clients block SVG.

To review the designs without sending anything, run
`node scripts/preview-emails.mjs` and open `.email-previews/index.html`
(gitignored): every email rendered from fictional submissions at desktop and
phone widths, with subjects and plain-text parts.

Server logs name what failed (e.g. `internal notification failed
(status=401 code=unauthorized)`), never keys, tokens or form contents.

## Cloudflare Turnstile (required in production)

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Public site key, inlined into the browser bundle **at build time**: redeploy after changing it. |
| `TURNSTILE_SECRET_KEY` | Server-only secret for Siteverify. |

- **Production builds always require a valid token** (`NODE_ENV=production`:
  Vercel Production, Vercel Preview and a local `next start`). If the
  secret is missing, the server refuses submissions (`verification-unavailable`)
  and logs it. It never skips the check. Only `next dev` without keys skips
  verification.
- The widget (`src/components/ui/turnstile.tsx`) loads `api.js?render=explicit`
  once per page and renders each widget explicitly, so the /contact form and
  the panel can each have one. It shows a loading state, a "Security check
  complete" confirmation, and for errors a message, a **Retry security check**
  button and the email fallback. It retries a failed script load
  automatically (and again when the connection returns), refreshes expired
  tokens itself, follows the site's light/dark theme, and logs the
  Cloudflare error code to the browser console.
- Tokens are single-use. After any failed submission the form resets the
  widget, so the next attempt always has a fresh token.

**"Unable to connect to website" / error 110200** is a dashboard setting,
not code: the hostname the page is served from isn't in the widget's
allowed hostnames. In Cloudflare → Turnstile → the widget → Settings →
Hostname Management, add `kipeodigital.com` (this covers `www.`). Errors
`110100`/`110110` mean the site key is wrong or not the one in Vercel.

**Testing keys** (work on any hostname, protect nothing):

| Site key | Secret | Behaviour |
|---|---|---|
| `1x00000000000000000000AA` | `1x0000000000000000000000000000000AA` | Always passes |
| `2x00000000000000000000AB` | `2x0000000000000000000000000000000AA` | Always fails |
| `3x00000000000000000000FF` | | Forces an interactive challenge |

Use them in `.env.local` and on the Vercel **Preview** environment. Real
keys go on **Production** only.

## Vercel configuration checklist

- [ ] Production: `BREVO_API_KEY`, `CONTACT_FROM_EMAIL=hello@kipeodigital.com`,
      `CONTACT_TO_EMAIL=hello@kipeodigital.com`, `CONTACT_FROM_NAME=Kipeo Digital`,
      `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` (the pair from
      the same Cloudflare widget).
- [ ] Preview: the Turnstile testing keys above. Add the Brevo variables
      only if previews should send real email.
- [ ] Redeploy after any change (the site key is a build-time value).

## Rate limiting: a known limitation

`src/lib/rate-limit.ts` and the duplicate guard are in memory: each
serverless instance keeps its own state, and a cold start resets it. They
are layers alongside the honeypot, origin check, validation and
Turnstile, not hard guarantees. Vercel KV or Upstash Redis would make them
global; neither is configured.

## Project enquiry panel and form fields (November 2026)

The enquiry form is now one shared component
(`src/components/enquiry/enquiry-form.tsx`) used in two places: inline on
`/contact`, and in the site-wide right-side panel
(`src/components/enquiry/project-enquiry-panel.tsx`) opened by every
"Start a project" and service-specific "Discuss …" CTA. Both post to the
same `/api/contact` route with the same spam protection.

- **Fields:** name, email, service of interest (optional; the five service
  families plus "I'm not sure yet") and project details. The schema in
  `src/lib/contact-schema.ts` is `.strict()` and was trimmed to match; the
  old optional company/phone/stage/timeline/budget fields and the required
  privacy checkbox were removed (a privacy notice and link sit under the
  submit button instead).
- **CTAs** are real links to `/contact#enquiry-form` (with `?service=<id>`
  for service-specific CTAs), so new-tab and no-JS use land on the full
  form with the service preselected. A plain click opens the panel; on
  `/contact` it scrolls to the inline form instead.
- **Draft:** held in React state only (`EnquiryProvider`), never in browser
  storage; cleared after a successful send.
- **Success copy** mentions an emailed confirmation only when the API
  reports `acknowledgementSent: true`. No response time is promised.
- **Analytics:** none exist on the site, so none were added.
- **Chat:** no provider is configured. The bottom-left corner is reserved
  for a future launcher. While either overlay (the mobile menu or the
  enquiry panel) is open, `<html data-overlay-open>` is set by the shared
  scroll lock (`src/lib/scroll-lock.ts`), so a launcher can hide itself with
  CSS and reappears once both are closed.

## Mobile navigation (November 2026)

`src/components/layout/mobile-menu.tsx` is a full-height modal `<dialog>`
below the 1200px desktop breakpoint. Its top row redraws the header in
place (logo left, close button where the hamburger was). Services is an
inline disclosure ("Explore all services", the five families, then "How we
work"); it opens automatically on `/services` and `/studio`, and the family
matching the URL hash is marked `aria-current="location"`. The footer's
"Start a project" closes the menu first, then uses the shared enquiry
trigger, and the panel returns focus to the hamburger. Both overlays share
one counted scroll lock, so the handoff never unlocks the page.
