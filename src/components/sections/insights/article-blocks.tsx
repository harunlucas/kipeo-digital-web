import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { AlertTriangle, ArrowRight, ArrowUpRight, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/button";
import { analyticsAttributes } from "@/lib/analytics";
import { serviceGroups, type ServiceGroupId } from "@/content/service-groups";
import { serviceNavLabels } from "@/content/navigation";
import { caseStudies, displayNameFor, statusLabelFor } from "@/content/case-studies";
import { isVisible } from "@/lib/work-visibility";
import { titleLinkClass } from "./editorial-styles";
import { slugify } from "@/lib/mdx/rehype-insight-outline.mjs";

/**
 * Editorial building blocks for Insights articles. All are Server
 * Components (no client JavaScript), registered for MDX in
 * `src/mdx-components.tsx` and documented with examples in
 * docs/insights/ARTICLE_TEMPLATE.md. Use plain Markdown wherever it is
 * enough; reach for these only when the content calls for them.
 */

/* ------------------------------------------------------------------ */
/* Service call to action                                              */
/* ------------------------------------------------------------------ */

const defaultCtaCopy: Record<ServiceGroupId, { heading: string; body: string }> = {
  "software-and-business-systems": {
    heading: "Planning a system for your business?",
    body: "If manual processes or disconnected tools are slowing your team down, we can help you scope a system around how you actually work.",
  },
  "operational-and-technical-software": {
    heading: "Bringing an operational workflow online?",
    body: "If inspections, maintenance or corrective actions still live on paper or in spreadsheets, we can help you plan a structured system for them.",
  },
  "websites-and-commerce": {
    heading: "Improving your website or online store?",
    body: "Tell us what your site needs to do for your customers, and we can help you plan the right build before any development starts.",
  },
  "seo-and-digital-growth": {
    heading: "Want your website to be easier to find?",
    body: "If a useful site isn't being found or measured properly, we can review the technical foundations and the paths that lead to enquiries.",
  },
  "integration-deployment-and-support": {
    heading: "Connecting or launching a system?",
    body: "If your tools need to share data, or a system needs reliable deployment and support, we can help you plan the integration work.",
  },
};

/**
 * Closing call to action tied to the article's service. The article
 * template adds one automatically for `primaryService`; place
 * `<ServiceCTA />` in the MDX only to position it yourself (the automatic
 * one is then skipped, so there is never a duplicate).
 */
export function ServiceCTA({
  service,
  heading,
  body,
  articleId,
}: {
  service: ServiceGroupId;
  heading?: string;
  body?: string;
  articleId?: string;
}) {
  const group = serviceGroups.find((item) => item.id === service);
  if (!group) return null;
  const copy = defaultCtaCopy[service];
  const label = serviceNavLabels[service];

  return (
    <aside
      aria-label={`${label} service`}
      className="my-12 rounded-3xl border border-neutral-300 bg-paper-elevated p-6 sm:p-8"
    >
      <p className="text-[0.8125rem] font-medium text-teal-strong">{label}</p>
      <p className="mt-2 font-display text-[1.375rem] font-semibold leading-snug tracking-[-0.01em] text-paper-foreground sm:text-[1.5rem]">
        {heading ?? copy.heading}
      </p>
      <p className="mt-3 max-w-[60ch] text-base leading-relaxed text-slate">{body ?? copy.body}</p>
      <div className="mt-6 flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:gap-6">
        <Button
          enquiry={service}
          variant="primary"
          {...analyticsAttributes("enquiry_cta_click", { article_id: articleId, service_id: service, placement: "article_service_cta" })}
        >
          Start a project
        </Button>
        <Link
          href={group.href}
          className="group inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-paper-foreground hover:text-teal-strong"
          {...analyticsAttributes("service_link_click", { article_id: articleId, service_id: service, placement: "article_service_cta" })}
        >
          <span className="headline-underline">Explore {label.toLowerCase()}</span>
          <ArrowRight aria-hidden className="h-4 w-4 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" />
        </Link>
      </div>
    </aside>
  );
}

/* ------------------------------------------------------------------ */
/* Related project                                                     */
/* ------------------------------------------------------------------ */

/**
 * A card for a real case study, with its documented status and disclosure
 * exactly as on /work ("In development", "Not a Kipeo Digital client
 * project"…), so a prototype is never presented as a delivered client system.
 */
export function RelatedProject({ slug, note, articleId }: { slug: string; note?: string; articleId?: string }) {
  const study = caseStudies.find((item) => item.slug === slug);
  if (!study) {
    if (process.env.NODE_ENV !== "production") throw new Error(`RelatedProject: unknown case study "${slug}"`);
    return null;
  }
  // A draft case study has no public page yet: show nothing rather than a link that 404s.
  if (!isVisible(study)) return null;

  return (
    <aside aria-label={`Related project: ${displayNameFor(study)}`} className="group relative my-10 flex gap-5 rounded-2xl border border-neutral-300 p-5 sm:p-6">
      {study.image ? (
        <div className="relative hidden aspect-[4/3] w-36 shrink-0 overflow-hidden rounded-xl bg-mist sm:block">
          <Image src={study.image} alt="" fill sizes="144px" className="object-cover object-top" />
        </div>
      ) : null}
      <div className="min-w-0">
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[0.8125rem] text-slate">
          <span className="font-medium text-teal-strong">Related project</span>
          <span aria-hidden>·</span>
          <span>{study.category}</span>
          <span aria-hidden>·</span>
          <span className="rounded-full border border-neutral-300 px-2 py-px text-xs text-paper-foreground">{statusLabelFor(study)}</span>
        </p>
        <p className="mt-2 text-lg font-semibold text-paper-foreground">
          <Link
            href={`/work/${study.slug}`}
            className={titleLinkClass}
            {...analyticsAttributes("related_project_click", { article_id: articleId, project_slug: study.slug })}
          >
            {displayNameFor(study)}
          </Link>
        </p>
        <p className="mt-1.5 text-[0.9375rem] leading-relaxed text-slate">{note ?? study.summary}</p>
        <p className="mt-2 text-xs leading-relaxed text-slate">{study.disclosure}</p>
      </div>
    </aside>
  );
}

/* ------------------------------------------------------------------ */
/* Key takeaways, callouts, practical examples                         */
/* ------------------------------------------------------------------ */

export function KeyTakeaways({ title = "Key takeaways", children }: { title?: string; children: ReactNode }) {
  return (
    <section
      aria-label={title}
      className="my-10 rounded-r-2xl border-l-2 border-teal-strong bg-paper-elevated px-6 py-5 sm:px-7 [&_li]:text-paper-foreground [&>ol]:mt-3 [&>ul]:mt-3"
    >
      <p className="text-[0.75rem] font-semibold uppercase tracking-[0.14em] text-teal-strong">{title}</p>
      {children}
    </section>
  );
}

/**
 * Restrained callouts: a left accent, a quiet background and a small label.
 * Only warnings carry an icon, where it adds meaning.
 */
const calloutStyles = {
  note: { label: "Note", className: "border-neutral-300 bg-paper-elevated", labelClass: "text-slate" },
  tip: { label: "Tip", className: "border-teal-strong/50 bg-paper-elevated", labelClass: "text-teal-strong" },
  important: { label: "Important", className: "border-teal-strong bg-teal-tint", labelClass: "text-teal-strong" },
  warning: { label: "Warning", className: "border-error bg-error-surface", labelClass: "text-error-fg" },
} as const;

export function Callout({
  type = "note",
  title,
  children,
}: {
  type?: keyof typeof calloutStyles;
  title?: string;
  children: ReactNode;
}) {
  const style = calloutStyles[type] ?? calloutStyles.note;
  return (
    <aside
      aria-label={title ?? style.label}
      className={cn("my-8 rounded-r-2xl border-l-2 px-5 py-4 sm:px-6 [&>p:first-of-type]:mt-2", style.className)}
    >
      <p className={cn("flex items-center gap-1.5 text-[0.75rem] font-semibold uppercase tracking-[0.14em]", style.labelClass)}>
        {type === "warning" ? <AlertTriangle aria-hidden className="h-3.5 w-3.5" /> : null}
        {title ?? style.label}
      </p>
      {children}
    </aside>
  );
}

export function PracticalExample({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <figure className="my-10 rounded-2xl border border-neutral-300 px-5 pb-5 pt-4 sm:px-7 sm:pb-6">
      <figcaption className="text-[0.8125rem] font-medium text-teal-strong">
        Practical example{title ? <span className="text-paper-foreground">: {title}</span> : null}
      </figcaption>
      <div className="[&>*:first-child]:mt-3">{children}</div>
    </figure>
  );
}

/* ------------------------------------------------------------------ */
/* Images, diagrams                                                    */
/* ------------------------------------------------------------------ */

/**
 * An article image or diagram with reserved dimensions (no layout shift)
 * and an optional caption.
 *
 *  - `variant="diagram"` shows the whole image on a plain light panel
 *    (never cropped), for charts and technical drawings.
 *  - `size="wide"` lets an illustration run edge to edge on phones and a
 *    little past the text column on large screens.
 *  - `enlarge` adds a "View full size" caption link to the full-resolution
 *    file (new tab) for detailed diagrams; no script, works everywhere.
 */
export function ArticleImage({
  src,
  alt,
  width,
  height,
  caption,
  variant = "photo",
  size = "column",
  enlarge = false,
}: {
  src: string;
  alt: string;
  width: number;
  height: number;
  caption?: string;
  variant?: "photo" | "diagram";
  size?: "column" | "wide";
  enlarge?: boolean;
}) {
  const wide = size === "wide";
  const image = (
    <Image
      src={src}
      alt={alt}
      width={width}
      height={height}
      sizes={wide ? "(min-width: 1024px) 800px, 100vw" : "(min-width: 1024px) 736px, calc(100vw - 48px)"}
      className="h-auto w-full"
    />
  );

  return (
    <figure className={cn("my-10", wide && "-mx-6 sm:-mx-8 lg:mx-0 xl:-mr-16")}>
      <div
        className={cn(
          "overflow-hidden ring-1 ring-black/5 dark:ring-white/10",
          wide ? "sm:rounded-2xl" : "rounded-2xl",
          variant === "diagram" ? "bg-white p-4 sm:p-6" : "bg-mist",
        )}
      >
        {image}
      </div>
      {caption || enlarge ? (
        <figcaption className={cn("mt-3 text-sm leading-relaxed text-slate", wide && "px-6 sm:px-0")}>
          {caption}
          {enlarge ? (
            <>
              {caption ? " " : null}
              <a href={src} target="_blank" rel="noopener" className="font-medium text-teal-strong underline decoration-teal-strong/35 underline-offset-2 hover:text-link-hover">
                View full size
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </>
          ) : null}
        </figcaption>
      ) : null}
    </figure>
  );
}

/* ------------------------------------------------------------------ */
/* Comparison table                                                    */
/* ------------------------------------------------------------------ */

/**
 * A comparison with a caption. On wide screens a real table; on phones each
 * row becomes a labelled card, so nothing scrolls sideways. (Plain Markdown
 * tables also work: they scroll inside their own box on small screens.)
 */
export function ComparisonTable({
  caption,
  columns,
  rows,
}: {
  caption: string;
  columns: string[];
  rows: (string | number)[][];
}) {
  const [rowHeader, ...valueColumns] = columns;
  return (
    <figure className="my-10">
      <figcaption className="mb-3 text-sm font-semibold text-paper-foreground">{caption}</figcaption>
      <div className="hidden overflow-hidden rounded-2xl border border-neutral-300 sm:block">
        <table className="w-full border-collapse text-left text-[0.9375rem]">
          <thead className="bg-paper-elevated">
            <tr>
              {columns.map((column) => (
                <th key={column} scope="col" className="px-4 py-3 font-semibold text-paper-foreground">
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr key={index} className="border-t border-neutral-200 align-top">
                {row.map((cell, cellIndex) =>
                  cellIndex === 0 ? (
                    <th key={cellIndex} scope="row" className="px-4 py-3 font-medium text-paper-foreground">
                      {cell}
                    </th>
                  ) : (
                    <td key={cellIndex} className="px-4 py-3 leading-relaxed text-slate">
                      {cell}
                    </td>
                  ),
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ul className="flex flex-col gap-3 sm:hidden">
        {rows.map((row, index) => (
          <li key={index} className="rounded-2xl border border-neutral-300 p-4">
            <p className="font-semibold text-paper-foreground">
              <span className="sr-only">{rowHeader}: </span>
              {row[0]}
            </p>
            <dl className="mt-2 flex flex-col gap-2">
              {valueColumns.map((column, columnIndex) => (
                <div key={column}>
                  <dt className="text-[0.8125rem] font-medium text-slate">{column}</dt>
                  <dd className="text-[0.9375rem] leading-relaxed text-slate">{row[columnIndex + 1]}</dd>
                </div>
              ))}
            </dl>
          </li>
        ))}
      </ul>
    </figure>
  );
}

/* ------------------------------------------------------------------ */
/* Checklist, FAQ, references                                          */
/* ------------------------------------------------------------------ */

export function Checklist({ title, items }: { title?: string; items: string[] }) {
  return (
    <section aria-label={title ?? "Checklist"} className="my-10 rounded-2xl border border-neutral-300 px-5 py-5 sm:px-7">
      {title ? <p className="text-base font-semibold text-paper-foreground">{title}</p> : null}
      <ul className={cn("flex flex-col gap-3", title && "mt-4")}>
        {items.map((item) => (
          <li key={item} className="flex items-start gap-3 text-base leading-relaxed text-slate">
            <CheckCircle2 aria-hidden className="mt-1 h-4 w-4 shrink-0 text-teal-strong" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/**
 * Visible questions and answers. Rendered as headings + text, not a
 * collapsed accordion, so readers and search engines see the same thing.
 * No FAQPage structured data is emitted (it is not used for rich results on
 * this kind of site and would only duplicate the page).
 *
 * Put a normal Markdown heading (`## Frequently asked questions`) above it:
 * Markdown headings get their anchor id and table-of-contents entry at
 * compile time, headings rendered inside components do not.
 */
export function FAQ({ children }: { children: ReactNode }) {
  return <div className="mt-4 divide-y divide-neutral-200 border-y border-neutral-200">{children}</div>;
}

/**
 * Each question gets a linkable id (`faq-` + the heading slug), so every
 * heading in an article body has an anchor. The prefix keeps it clear of the
 * ids the outline plugin gives `##`/`###` headings; FAQ questions are not
 * listed in the table of contents.
 */
export function FAQItem({ question, children }: { question: string; children: ReactNode }) {
  return (
    <div className="py-5 [&>p:first-child]:mt-2">
      <h3 id={`faq-${slugify(question)}`} className="scroll-mt-6 text-lg font-semibold leading-snug text-paper-foreground">
        {question}
      </h3>
      {children}
    </div>
  );
}

export function References({ title = "References and further reading", children }: { title?: string; children: ReactNode }) {
  return (
    <section aria-label={title} className="mt-14 border-t border-neutral-200 pt-8 [&_li]:text-[0.9375rem] [&_ol]:mt-4 [&_ul]:mt-4">
      <p className="text-sm font-semibold uppercase tracking-[0.08em] text-slate">{title}</p>
      {children}
    </section>
  );
}

/** Small "external link" mark used by the Markdown link renderer. */
export function ExternalMark() {
  return <ArrowUpRight aria-hidden className="ml-0.5 inline h-3.5 w-3.5 align-[-0.1em]" />;
}
