# Work page: sources for every claim

Where each project, credit and feature on `/work` and its case studies comes
from. Copy lives in `src/content/case-studies.ts`. Checked on 2026-11-20.

## BushLite WiFi (feature)

- **Features**: voucher authentication, internet packages, active-session
  monitoring and shared bandwidth across multiple access points. From
  https://harunlucas.com/projects/bushlite-wifi (Objectives, Approach,
  Development).
- **Credit**: "Built by the Kipeo Digital team", per the site owner's instruction (2026-11-20) that projects are credited to the Kipeo team, not to individuals. The published write-up lives on HarunLucas.com.
- **Status**: the case study says "completed, working Version 1.0 system, in
  active use". The Work page shows only "Version 1.0". It does not repeat "in
  active use" because of the conflict below.
- **Integrations, and a conflict**: the case study describes a "MikroTik
  integration layer". The portal screenshot it publishes says "This is a
  simulation. No real internet access is provided. MikroTik integration
  coming soon." The case-study page states both. The index makes no MikroTik
  claim, and the "MikroTik integration" tag was removed. No payment provider
  is documented anywhere, so none is named.
- **Image**: `bushlite-wifi-portal-voucher.webp` is a crop (x872 y292,
  552×590) of `bushlite-wifi-login-portal.webp`, which came from the
  HarunLucas.com case study. It shows the guest view, not an operator
  dashboard. `bushlite-wifi-dashboard.webp` was not used: it is a
  promotional composite (laptop mockup, marketing headline, sample figures
  such as "$512.00 revenue"), not a clean operator screen.

## SafetyOS / HSE Management System

- **Credit**: "Built by the Kipeo Digital team", per the site owner's instruction (2026-11-20). The project's repository history is under an individual team member's account, and its public write-up is on CynthiaMueni.com.
- **Workflow**: the six stages are copied verbatim from
  `client/src/components/corrective-actions/CorrectiveActionWorkflowStepper.tsx`.
  The owners and the closure rules come from `docs/PRODUCT_REQUIREMENTS.md`.
- **Roles**: Worker, Supervisor, EHS Officer, Manager and Admin, each with
  permission checks, from `client/src/lib/roles.ts` (checked 2026-12-20).
- **Capabilities** (checked against the source 2026-12-20): hazard reports
  (`server/src/modules/hazards`), inspections from templates with a Submitted
  → Reviewed step (`inspections`, `inspectionTemplates`), findings,
  corrective actions with verification, risk assessments with Draft → Under
  Review → Approved (`riskAssessments`), and three reports (open items by
  workplace, overdue corrective actions, risk-assessment summary,
  `client/src/pages/ReportsPage.tsx`). There is no incidents module
  ("Incident" is only a corrective-action source and a risk-assessment type),
  so the site does not claim incident management. The dashboard page has no
  role-specific logic, so the site claims role-based permissions, not
  per-role dashboards.
- **Status**: "Nearing completion", per the site owner (2026-12-20). Not
  presented as a commercial deployment.
- **Stack**: React and TypeScript (client), Express with Prisma and PostgreSQL
  (server), from the project's package.json files.
- **Screens**: the Work pair uses two illustrative dashboard previews with
  demonstration data (see `docs/image-assets.md`), captioned "Illustrative
  previews". The captured sign-in screen is not used because it shows the
  shared demo password.

## CNC learning system

- **Credit**: "Research and engineering by the Kipeo Digital team", per the site owner's instruction (2026-11-20).
- **Example**: produced by running `python -m cnc_engine.sample_gcode` from
  the project's backend, on its documented demo task. The drilling
  operation's inputs, formulas, results and G-code lines are copied from
  that output. The engine labels its cutting data "illustrative test data"
  and its G-code "educational"; the page repeats this.
- **Status**: "Research prototype". The README describes a Phase 8A audit,
  and HarunLucas.com says "In Development".

## Not on the index

- **CynthiaMueni.com** and **HarunLucas.com** keep their `/work/[slug]` pages
  and sitemap entries. Neither the CynthiaMueni.com source (local copy in
  `Desktop/Cynthiamueni dev`, no git history) nor the live site says who
  designed or built it, so its contributor credit can't be stated.
- **Homepage automation images** (`/images/automation/*`) are labelled
  illustrative previews. They are not used on /work.

## Work index image pairs

Each indexed project shows two generated interface concepts on /work, captioned "Interface concepts". The genuine evidence (the BushLite portal screenshot, the SafetyOS workflow and the CNC engine output) stays on each case-study page. See `docs/asset-sources.md`.

## SEO & Digital Growth engagements (added 2026-12-23)

Two ongoing client engagements. Both clients approved their case studies on
2026-12-23 (per the site owner), and both are `publication: "published"`.
If an entry is ever set back to `"draft"`, it is hidden as follows. Drafts are hidden from
/work, the homepage, /services Related Work, the sitemap and their own URL
unless `WORK_PREVIEW_DRAFTS=true` on a non-production build
(`src/lib/work-visibility.ts`). Previewed drafts carry `noindex` and an
"Unpublished preview" notice. The homepage keeps its existing line-up
(BushLite, SafetyOS, CNC) until every slug in the new line-up (SafetyOS,
Safetec, BushLite) is published (`src/content/home-work.ts`).

### Lorex Enterprises Limited (`/work/lorex-enterprises`)

- **Engagement**: ongoing digital marketing and SEO, per the site owner
  (2026-12-23). No start date, deliverables, objectives or results have been
  confirmed, so none are shown.
- **Credit**: Kipeo is credited with digital marketing and SEO only. The
  client's website carries no designer/developer credit; the case study says
  its design and development are "not credited to Kipeo Digital".
- **Client overview**: from https://lorex.co.ke and https://lorex.co.ke/about
  (read 2026-12-23): "headquartered in Nairobi, Kenya", "registered as a
  Kenyan company", "primarily consultancy services, complemented by robust
  expertise in construction"; the services list (HSE training, risk
  assessments and OHS compliance audits, road works, civil and structural
  engineering, general construction, construction-materials supply).
- **Not used**: the partner logos on the client's site (they are not
  described as clients), and the homepage counters (all show 0).

### Safetec Solutions Limited (`/work/safetec-solutions`)

- **Engagement**: ongoing digital marketing and SEO, per the site owner
  (2026-12-23). Nothing further confirmed, so nothing further shown.
- **Credit**: as above. The client's footer credits no agency.
- **Client overview**: from https://safetec.co.ke (read 2026-12-23):
  "incorporated in Kenya in 2008", the EHS service list and the "Industries
  We Serve" list.
- **Not used**: years of experience (the site says both "Over 17 Years" and
  "more than 18 years"), the partner/affiliate logos, ISO and regulator
  references (no accreditation is explicitly claimed), and the counters
  (all show 0).

### Before publishing either case study

Set `publication: "published"` only once the client has approved, in
writing, the wording on the page, any metrics (with source and measurement
period, `verified: true`), any testimonial (`approved: true`) and any
gallery images or logos. See the asset requirements below.

### Asset requirements (none supplied yet)

Nothing for Lorex or Safetec was in `public/images/draft images/`; until
assets arrive, the cards show a typographic panel built from confirmed facts.
Put approved files in `public/images/projects/<slug>/` as lossless WebP and
add them to `growth.gallery` (the first item becomes the card image).

| File | Size | Placement |
| --- | --- | --- |
| `<slug>-cover.webp` | 1536×1024 (3:2) | Work index, homepage card, first gallery item |
| `<slug>-campaign-<n>.webp` | 1080×1080 or 1080×1350 | Campaign and creative gallery |
| `<slug>-search-console.webp` | 1600×1000, client data, approved | Verified results / gallery |
| `<slug>-analytics.webp` | 1600×1000, client data, approved | Verified results / gallery |
| `<slug>-logo.svg` or `.webp` | ≥ 400px wide, transparent | `client.logo` (with permission) |
| `<slug>-og.png` | 1200×630 | `seo.ogImage` (optional; one is generated otherwise) |
