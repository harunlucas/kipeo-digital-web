"use client";

import { useRef, type MouseEvent } from "react";
import { ChevronDown } from "lucide-react";
import { groupToc } from "@/lib/insight-toc";
import type { InsightTocItem } from "@/content/insights";

/**
 * Table of contents below `lg`: a native `<details>` disclosure at the start
 * of the article, closed by default, so nothing floats over the text. Works
 * without JavaScript (plain anchor links).
 *
 * With JavaScript, choosing a section closes the panel *first* and then
 * scrolls, so the collapsing list can't shift the target out of place; the
 * URL hash is updated and focus moves to the heading for screen-reader and
 * keyboard users. Scroll offset comes from the heading's `scroll-margin`
 * plus the page's `scroll-padding-top`, which clear the sticky header.
 */
export function ArticleTocMobile({ items }: { items: InsightTocItem[] }) {
  const detailsRef = useRef<HTMLDetailsElement>(null);

  const go = (id: string) => (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
    const target = document.getElementById(id);
    if (!target) return;
    event.preventDefault();
    if (detailsRef.current) detailsRef.current.open = false;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.requestAnimationFrame(() => {
      target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
      window.history.pushState(null, "", `#${id}`);
      if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
      target.focus({ preventScroll: true });
    });
  };

  return (
    <details ref={detailsRef} className="group/toc rounded-2xl border border-neutral-300 bg-paper lg:hidden">
      <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 rounded-2xl px-5 py-3 [&::-webkit-details-marker]:hidden">
        <span className="text-[0.75rem] font-semibold uppercase tracking-[0.16em] text-paper-foreground">On this page</span>
        <span className="flex items-center gap-2 text-[0.8125rem] text-slate">
          <span className="group-open/toc:hidden">Show</span>
          <span className="hidden group-open/toc:inline">Hide</span>
          <ChevronDown
            aria-hidden
            className="h-4 w-4 shrink-0 transition-transform group-open/toc:rotate-180 motion-reduce:transition-none"
          />
        </span>
      </summary>
      <nav aria-label="On this page" className="border-t border-neutral-200 px-5 pb-4 pt-2">
        <ol className="flex flex-col">
          {groupToc(items).map(({ item, children }, index) => (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                onClick={go(item.id)}
                className="grid grid-cols-[1.75rem_minmax(0,1fr)] py-2 text-[0.9375rem] leading-snug text-paper-foreground hover:text-teal-strong"
              >
                <span aria-hidden className="font-mono text-[0.75rem] leading-[1.7] tabular-nums text-teal-strong">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span>{item.label ?? item.text}</span>
              </a>
              {children.length > 0 ? (
                <ol className="mb-1 ml-7">
                  {children.map((child) => (
                    <li key={child.id}>
                      <a
                        href={`#${child.id}`}
                        onClick={go(child.id)}
                        className="block py-1.5 text-sm leading-snug text-slate hover:text-teal-strong"
                      >
                        {child.label ?? child.text}
                      </a>
                    </li>
                  ))}
                </ol>
              ) : null}
            </li>
          ))}
        </ol>
      </nav>
    </details>
  );
}
