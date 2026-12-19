# Kipeo Digital — website

Marketing site for [Kipeo Digital](https://kipeodigital.com), a software and digital-product studio in Nairobi. Deployed on Vercel; `main` is production.

## Stack

- Next.js 16 (App Router) + React 19 + TypeScript
- Tailwind CSS v4 (design tokens in `src/app/globals.css`)
- MDX for Insights articles
- `motion` for animation, `lucide-react` for icons, `zod` for form validation
- Brevo transactional email for forms; Cloudflare Turnstile (required in production) for bot protection

> This Next.js version has breaking changes from older releases. Check the guides in `node_modules/next/dist/docs/` before relying on familiar APIs (see `AGENTS.md`).

## Getting started

```bash
npm install
cp .env.example .env.local   # fill in the values you need
npm run dev                  # http://localhost:3000
```

The site runs without any environment variables; only the contact and Impact Build forms need the Brevo settings to actually send email.

| Script | What it does |
|---|---|
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run lint` | ESLint |
| `npm test` | Unit tests (Node test runner) |
| `npm run verify:insights` | Post-build Insights checks against a running server (`BASE_URL`, default `http://localhost:3000`) |

## Project layout

```
src/
  app/          Routes (App Router), API routes, sitemap, robots, OG images
  components/   layout/, sections/<page>/, ui/, motion/, enquiry/, theme/
  content/      Site copy and data as typed TS modules; insights/*.mdx articles
  lib/          Form schemas, email delivery, rate limiting, request guards,
                metadata and JSON-LD helpers, theme logic
public/images/  Project, service and article imagery
docs/           Internal operating notes (see below)
```

Most copy changes happen in `src/content/` — components read from there rather than hard-coding text.

## Common tasks

- **Publish an Insights article** — follow `docs/insights/PUBLISHING_GUIDE.md`: one `src/content/insights/<slug>.mdx` file (template in `docs/insights/ARTICLE_TEMPLATE.md`). The archive, search, related articles, sitemap and RSS feed pick it up automatically; metadata is validated at build time.
- **Change Impact Build status or dates** — edit `src/content/impact-build.ts` (the single source of truth). See `docs/impact-build-operations.md`.
- **Add or edit a case study** — `src/content/case-studies.ts`. Every claim and image must be real; record sources in `docs/work-page-sources.md` and `docs/asset-sources.md`.
- **Site-wide contact details** — `src/content/site-config.ts`.

## Theming

Light, Dark and System appearances. Colours are purpose tokens (`--kd-*`) in `globals.css`; an inline script in `layout.tsx` sets `data-theme` before first paint. Details in `src/lib/theme.ts`.

## Forms

`/api/contact` and `/api/impact-build` share the same guards: origin check, per-IP rate limit, body-size cap, honeypot, zod validation, optional Turnstile, then Brevo delivery. The rate limiter is in-memory, so it applies per serverless instance rather than globally — it is one layer of defence, not the only one.

## Docs

| File | Covers |
|---|---|
| `docs/contact-form-setup.md` | Email, Turnstile and rate-limit setup; environment variables |
| `docs/impact-build-operations.md` | Running an Impact Build cycle |
| `docs/impact-build-review-template.md` | Template for reviewing applications |
| `docs/image-assets.md` | Image conventions |
| `docs/asset-sources.md` | Image provenance |
| `docs/work-page-sources.md` | Sources for claims on the Work pages |
| `docs/insights/` | Insights publishing guide, article template, SEO checklist, editorial standards, analytics readiness and dashboard roadmap |
