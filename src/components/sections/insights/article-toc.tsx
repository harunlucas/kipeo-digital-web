"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { groupToc } from "@/lib/insight-toc";
import type { InsightTocItem } from "@/content/insights";

/**
 * Desktop table of contents, sticky beside the article.
 *
 * Design: a quiet uppercase "On this page" label, numbered sections (01,
 * 02…) on a hairline track, and a teal bar plus teal number marking the
 * section being read. Wrapped labels hang under their first line. `###`
 * subsections appear only under the active section, so long articles stay
 * uncrowded. The list scrolls on its own (thin scrollbar) only when it is
 * taller than the space available.
 *
 * Behaviour: the active section is the last heading that has passed the
 * reading line, measured from the real bottom edge of the sticky header.
 * Clicking an entry highlights it immediately and keeps it highlighted until
 * the reader scrolls by hand, so a short last section that cannot reach the
 * reading line still shows as chosen. The list is server-rendered from the
 * compile-time outline; this component only adds the highlight.
 */

/** Gap between the bottom of the sticky header and the reading line. Matches the heading scroll offset. */
const READING_GAP = 40;
const FALLBACK_LINE = 112;

function readingLine(): number {
  const header = document.querySelector("body header");
  const bottom = header ? header.getBoundingClientRect().bottom : 0;
  return bottom > 0 ? bottom + READING_GAP : FALLBACK_LINE;
}

export function ArticleToc({ items }: { items: InsightTocItem[] }) {
  const [active, setActive] = useState<string | null>(null);
  const lockRef = useRef<string | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const groups = useMemo(() => groupToc(items), [items]);

  // h3 id → its h2 id, to expand the right group.
  const parentOf = useMemo(() => {
    const map = new Map<string, string>();
    for (const { item, children } of groups) {
      map.set(item.id, item.id);
      for (const child of children) map.set(child.id, item.id);
    }
    return map;
  }, [groups]);

  useEffect(() => {
    const headings = items
      .map((item) => document.getElementById(item.id))
      .filter((element): element is HTMLElement => element !== null);
    if (headings.length === 0) return;

    let frame = 0;
    const update = () => {
      frame = 0;
      if (lockRef.current) return;
      const line = readingLine();
      let current: string | null = null;
      for (const heading of headings) {
        if (heading.getBoundingClientRect().top - line <= 1) current = heading.id;
        else break;
      }
      setActive(current);
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    const release = () => {
      lockRef.current = null;
    };
    const onKey = (event: KeyboardEvent) => {
      if (["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End", " "].includes(event.key)) release();
    };

    const hash = decodeURIComponent(window.location.hash.slice(1));
    if (hash && headings.some((heading) => heading.id === hash)) {
      lockRef.current = hash;
      setActive(hash);
    } else {
      update();
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    window.addEventListener("wheel", release, { passive: true });
    window.addEventListener("touchstart", release, { passive: true });
    window.addEventListener("keydown", onKey);
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.removeEventListener("wheel", release);
      window.removeEventListener("touchstart", release);
      window.removeEventListener("keydown", onKey);
    };
  }, [items]);

  // Keep the highlighted entry visible inside the list's own scroll area,
  // without moving the page.
  useEffect(() => {
    const list = listRef.current;
    if (!list || !active || list.scrollHeight <= list.clientHeight) return;
    const link = list.querySelector<HTMLElement>(`[data-toc-id="${CSS.escape(active)}"]`);
    if (!link) return;
    const top = link.offsetTop - list.offsetTop;
    if (top < list.scrollTop + 24 || top > list.scrollTop + list.clientHeight - 56) {
      list.scrollTo({ top: Math.max(0, top - list.clientHeight / 3) });
    }
  }, [active]);

  const activeGroup = active ? parentOf.get(active) : undefined;
  const choose = (id: string) => () => {
    lockRef.current = id;
    setActive(id);
  };

  return (
    <nav aria-labelledby="toc-heading-desktop">
      <p id="toc-heading-desktop" className="text-[0.6875rem] font-semibold uppercase tracking-[0.16em] text-slate">
        On this page
      </p>
      <div ref={listRef} className="toc-scroll mt-4 max-h-[calc(100vh-19rem)] overflow-y-auto overscroll-contain pr-1">
        <ol className="relative border-l border-neutral-200">
          {groups.map(({ item, children }, index) => {
            const isActive = item.id === active;
            const inGroup = activeGroup === item.id;
            return (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  data-toc-id={item.id}
                  aria-current={isActive ? "location" : undefined}
                  onClick={choose(item.id)}
                  className={cn(
                    "-ml-px grid grid-cols-[1.75rem_minmax(0,1fr)] border-l-2 py-2 pl-3.5 pr-2 text-[0.875rem] leading-snug transition-colors motion-reduce:transition-none",
                    isActive ? "border-teal-strong" : inGroup ? "border-teal-strong/40" : "border-transparent",
                    isActive || inGroup ? "font-medium text-paper-foreground" : "text-slate hover:text-paper-foreground",
                  )}
                >
                  <span
                    aria-hidden
                    className={cn(
                      "font-mono text-[0.75rem] leading-[1.6] tabular-nums",
                      isActive || inGroup ? "text-teal-strong" : "text-slate",
                    )}
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span>{item.label ?? item.text}</span>
                </a>
                {children.length > 0 && inGroup ? (
                  <ol className="pb-1">
                    {children.map((child) => {
                      const childActive = child.id === active;
                      return (
                        <li key={child.id}>
                          <a
                            href={`#${child.id}`}
                            data-toc-id={child.id}
                            aria-current={childActive ? "location" : undefined}
                            onClick={choose(child.id)}
                            className={cn(
                              "-ml-px block border-l-2 py-1.5 pl-[3.25rem] pr-2 text-[0.8125rem] leading-snug transition-colors motion-reduce:transition-none",
                              childActive
                                ? "border-teal-strong font-medium text-teal-strong"
                                : "border-transparent text-slate hover:text-paper-foreground",
                            )}
                          >
                            {child.label ?? child.text}
                          </a>
                        </li>
                      );
                    })}
                  </ol>
                ) : null}
              </li>
            );
          })}
        </ol>
      </div>
    </nav>
  );
}
