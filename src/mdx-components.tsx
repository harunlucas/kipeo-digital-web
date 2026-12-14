import type { ComponentPropsWithoutRef } from "react";
import Link from "next/link";
import type { MDXComponents } from "mdx/types";
import {
  ArticleImage,
  Callout,
  Checklist,
  ComparisonTable,
  ExternalMark,
  FAQ,
  FAQItem,
  KeyTakeaways,
  PracticalExample,
  References,
  RelatedProject,
  ServiceCTA,
} from "@/components/sections/insights/article-blocks";

/**
 * Markdown → Kipeo editorial typography for Insights articles, plus the
 * article components writers can use in MDX (see
 * docs/insights/ARTICLE_TEMPLATE.md). No typography plugin: base size and
 * line height come from the article body wrapper (17px / 18px, 1.8), and
 * each element below sets only its rhythm and emphasis.
 *
 * Heading ids are added at compile time (`rehype-insight-outline`), so the
 * h2–h4 renderers just keep them. `scroll-mt-6` (24px) adds to the global
 * `scroll-padding-top` (88px): a linked heading lands 112px from the top,
 * clear of the sticky header and on the table of contents' reading line.
 */

const heading = {
  h2: "mt-14 scroll-mt-6 font-display text-[1.5rem] font-semibold leading-[1.2] tracking-[-0.012em] text-paper-foreground first:mt-0 sm:text-[1.875rem]",
  h3: "mt-10 scroll-mt-6 font-display text-[1.25rem] font-semibold leading-snug tracking-[-0.008em] text-paper-foreground sm:text-[1.375rem]",
  h4: "mt-8 scroll-mt-6 text-[1.0625rem] font-semibold text-paper-foreground sm:text-lg",
};

function MarkdownLink({ href = "", children, ...props }: ComponentPropsWithoutRef<"a">) {
  const className =
    "font-medium text-teal-strong underline decoration-teal-strong/35 decoration-1 underline-offset-[3px] transition-colors hover:text-link-hover hover:decoration-current";

  if (/^https?:\/\//.test(href)) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={className} {...props}>
        {children}
        <ExternalMark />
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    );
  }
  if (href.startsWith("/")) {
    return (
      <Link href={href} className={className} {...props}>
        {children}
      </Link>
    );
  }
  return (
    <a href={href} className={className} {...props}>
      {children}
    </a>
  );
}

const components: MDXComponents = {
  h2: (props) => <h2 className={heading.h2} {...props} />,
  h3: (props) => <h3 className={heading.h3} {...props} />,
  h4: (props) => <h4 className={heading.h4} {...props} />,
  p: (props) => <p className="mt-5 first:mt-0" {...props} />,
  ul: (props) => (
    <ul
      className="mt-5 list-disc space-y-2 pl-6 marker:text-teal-strong [&_ol]:mt-2 [&_ul]:mt-2 [&.contains-task-list]:list-none [&.contains-task-list]:pl-1"
      {...props}
    />
  ),
  ol: (props) => (
    <ol
      className="mt-5 list-decimal space-y-2 pl-6 marker:font-mono marker:text-[0.875em] marker:text-teal-strong [&_ol]:mt-2 [&_ul]:mt-2"
      {...props}
    />
  ),
  li: (props) => (
    <li
      className="pl-1.5 [&>p]:mt-2 [&>p:first-child]:mt-0 [&>input]:mr-2 [&>input]:accent-[var(--color-teal-strong)]"
      {...props}
    />
  ),
  a: MarkdownLink,
  strong: (props) => <strong className="font-semibold text-paper-foreground" {...props} />,
  em: (props) => <em className="italic" {...props} />,
  blockquote: (props) => (
    <blockquote
      className="my-8 border-l-2 border-teal-strong pl-5 text-paper-foreground sm:pl-6 [&>p]:mt-3 [&>p:first-child]:mt-0"
      {...props}
    />
  ),
  hr: (props) => <hr className="my-12 border-neutral-200" {...props} />,
  code: (props) => (
    <code
      className="rounded-md border border-neutral-200 bg-paper-elevated px-1.5 py-0.5 font-mono text-[0.875em] text-paper-foreground"
      {...props}
    />
  ),
  pre: (props) => (
    <pre
      tabIndex={0}
      className="my-8 overflow-x-auto rounded-2xl bg-ink p-5 font-mono text-[0.875rem] leading-relaxed text-ink-foreground sm:p-6 [&>code]:border-0 [&>code]:bg-transparent [&>code]:p-0 [&>code]:text-[1em] [&>code]:text-inherit"
      {...props}
    />
  ),
  table: (props) => (
    <div
      role="region"
      aria-label="Table"
      tabIndex={0}
      className="my-8 overflow-x-auto rounded-2xl border border-neutral-300"
    >
      <table className="w-full min-w-[32rem] border-collapse text-left text-[0.9375rem] leading-relaxed" {...props} />
    </div>
  ),
  thead: (props) => <thead className="bg-paper-elevated" {...props} />,
  th: (props) => <th className="px-4 py-3 align-bottom font-semibold text-paper-foreground" {...props} />,
  td: (props) => <td className="border-t border-neutral-200 px-4 py-3 align-top" {...props} />,
  // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text -- Markdown images have no dimensions; <ArticleImage> is the preferred, optimised path
  img: (props) => <img loading="lazy" decoding="async" className="my-8 h-auto max-w-full rounded-2xl" {...props} />,

  ArticleImage,
  Callout,
  Checklist,
  ComparisonTable,
  FAQ,
  FAQItem,
  KeyTakeaways,
  PracticalExample,
  References,
  RelatedProject,
  ServiceCTA,
};

export function useMDXComponents(): MDXComponents {
  return components;
}
