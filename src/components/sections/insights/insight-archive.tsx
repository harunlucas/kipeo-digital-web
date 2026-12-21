"use client";

import { useDeferredValue, useEffect, useId, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Search, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { filterInsights } from "@/lib/insight-search";
import { trackEvent } from "@/lib/analytics";
import { insightsPageHref } from "@/lib/insight-paths";
import { INSIGHTS_PAGE_SIZE, type InsightCategory, type InsightCategoryId, type InsightSummary } from "@/content/insights";
import { InsightCard } from "./insight-card";
import { cardGridColumns, cardGridGaps } from "./editorial-styles";

/**
 * Search, category filters, the card grid and pagination for /insights.
 *
 * Default state (no query, no category) is what the server renders: this
 * archive page's cards plus real pagination links, so every article is
 * reachable by crawlable `<a href>`s without JavaScript.
 *
 * Searching or choosing a category switches to results across the whole
 * publication (the featured article included, so it stays findable),
 * filtered instantly in the browser. The state is mirrored into `?q=` and
 * `?category=` with `history.replaceState` so a filtered view can be shared;
 * those URLs canonicalise to /insights and add no indexable pages.
 *
 * The crawlable pages hold INSIGHTS_PAGE_SIZE cards (the desktop grid). On
 * smaller screens the default view pages through the archive in the
 * browser instead: 3 cards on mobile, 4 (a 2×2 grid) on tablet, starting at
 * this URL's first card.
 */

type Props = {
  all: InsightSummary[];
  /** The archive without the featured article: every page's cards. */
  rest: InsightSummary[];
  pageItems: InsightSummary[];
  categories: (InsightCategory & { count: number })[];
  page: number;
  pageCount: number;
};

const pageHref = insightsPageHref;

/** Tailwind's `sm` and `lg` breakpoints. */
const TABLET_QUERY = "(min-width: 640px)";
const DESKTOP_QUERY = "(min-width: 1024px)";
const MOBILE_PAGE_SIZE = 3;
const TABLET_PAGE_SIZE = 4;

function subscribeToViewport(onChange: () => void) {
  const queries = [window.matchMedia(TABLET_QUERY), window.matchMedia(DESKTOP_QUERY)];
  queries.forEach((mql) => mql.addEventListener("change", onChange));
  return () => queries.forEach((mql) => mql.removeEventListener("change", onChange));
}

function viewportPageSize(): number {
  if (window.matchMedia(DESKTOP_QUERY).matches) return INSIGHTS_PAGE_SIZE;
  if (window.matchMedia(TABLET_QUERY).matches) return TABLET_PAGE_SIZE;
  return MOBILE_PAGE_SIZE;
}

/** Cards per page for this screen; the server (and first render) uses the desktop size. */
function usePageSize(): number {
  return useSyncExternalStore(subscribeToViewport, viewportPageSize, () => INSIGHTS_PAGE_SIZE);
}

export function InsightArchive({ all, rest, pageItems, categories, page, pageCount }: Props) {
  const pageSize = usePageSize();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<InsightCategoryId | null>(null);
  /** Search results show this many screens' worth of cards ("Show more results" adds one). */
  const [steps, setSteps] = useState(1);
  /** Index of the first card in the default view; starts at this URL's first card. */
  const [offset, setOffset] = useState((page - 1) * INSIGHTS_PAGE_SIZE);
  const clientPaging = pageSize !== INSIGHTS_PAGE_SIZE;
  const viewPageCount = clientPaging ? Math.max(1, Math.ceil(rest.length / pageSize)) : pageCount;
  const viewPage = clientPaging ? Math.min(Math.floor(offset / pageSize) + 1, viewPageCount) : page;
  const deferredQuery = useDeferredValue(query);
  const inputId = useId();
  const statusId = useId();
  const resultsRef = useRef<HTMLHeadingElement>(null);
  const hydratedFromUrl = useRef(false);

  const goToViewPage = (number: number) => {
    setOffset((number - 1) * pageSize);
    resultsRef.current?.focus({ preventScroll: true });
    resultsRef.current?.scrollIntoView({ block: "start" });
  };

  // Restore a shared filtered view (?q= / ?category=) once, after hydration,
  // so the server HTML always matches the default state.
  useEffect(() => {
    if (hydratedFromUrl.current) return;
    hydratedFromUrl.current = true;
    const params = new URLSearchParams(window.location.search);
    const q = params.get("q") ?? "";
    const c = params.get("category");
    const validCategory = categories.find((item) => item.id === c)?.id ?? null;
    if (q || validCategory) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time sync from the URL after hydration
      setQuery(q);
      setCategory(validCategory);
    }
  }, [categories]);

  const filtering = deferredQuery.trim().length > 0 || category !== null;

  // Mirror state into the URL without adding history entries.
  useEffect(() => {
    if (!hydratedFromUrl.current) return;
    const url = new URL(window.location.href);
    const q = deferredQuery.trim();
    if (q) url.searchParams.set("q", q);
    else url.searchParams.delete("q");
    if (category) url.searchParams.set("category", category);
    else url.searchParams.delete("category");
    if (url.href !== window.location.href) window.history.replaceState(window.history.state, "", url);
  }, [deferredQuery, category]);

  const defaultItems = useMemo(
    () => (clientPaging ? rest.slice((viewPage - 1) * pageSize, viewPage * pageSize) : pageItems),
    [clientPaging, rest, viewPage, pageSize, pageItems],
  );

  const results = useMemo(
    () => (filtering ? filterInsights(all, { query: deferredQuery, category }) : defaultItems),
    [filtering, all, deferredQuery, category, defaultItems],
  );

  // Report a search once typing settles (no query text is sent, only the count).
  useEffect(() => {
    if (!deferredQuery.trim()) return;
    const timer = window.setTimeout(
      () => trackEvent("archive_search", { result_count: results.length, has_category: category !== null }),
      1200,
    );
    return () => window.clearTimeout(timer);
  }, [deferredQuery, category, results.length]);

  const shown = filtering ? results.slice(0, steps * pageSize) : results;
  const categoryLabel = categories.find((item) => item.id === category)?.label;

  const reset = () => {
    setQuery("");
    setCategory(null);
    setSteps(1);
  };

  const status = filtering
    ? `${results.length} ${results.length === 1 ? "article" : "articles"}${
        deferredQuery.trim() ? ` for “${deferredQuery.trim()}”` : ""
      }${categoryLabel ? ` in ${categoryLabel}` : ""}`
    : viewPageCount > 1
      ? `Page ${viewPage} of ${viewPageCount}`
      : `${all.length} ${all.length === 1 ? "article" : "articles"}`;

  return (
    <div>
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between lg:gap-10">
        <div>
          <h2
            id="insights-archive-title"
            ref={resultsRef}
            tabIndex={-1}
            className="font-display text-[1.625rem] font-semibold leading-tight tracking-[-0.012em] text-paper-foreground focus:outline-none sm:text-[1.875rem]"
          >
            {page > 1 ? "More insights" : "Explore insights"}
          </h2>
          <p id={statusId} className="mt-2 text-sm text-slate" aria-live="polite" aria-atomic="true">
            {status}
          </p>
        </div>

        <form role="search" aria-label="Search articles" onSubmit={(event) => event.preventDefault()} className="w-full lg:max-w-sm">
          <label htmlFor={inputId} className="sr-only">
            Search articles
          </label>
          <div className="relative">
            <Search
              aria-hidden
              className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate"
            />
            <input
              id={inputId}
              type="search"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setSteps(1);
              }}
              placeholder="Search articles"
              autoComplete="off"
              enterKeyHint="search"
              aria-describedby={statusId}
              className="h-12 w-full rounded-full border border-neutral-300 bg-field pl-11 pr-12 text-base text-paper-foreground placeholder:text-slate focus:border-teal-strong focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus [&::-webkit-search-cancel-button]:appearance-none"
            />
            {query ? (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setSteps(1);
                  document.getElementById(inputId)?.focus();
                }}
                className="absolute right-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-slate hover:bg-paper-elevated hover:text-paper-foreground"
              >
                <X aria-hidden className="h-4 w-4" />
                <span className="sr-only">Clear search</span>
              </button>
            ) : null}
          </div>
        </form>
      </div>

      {categories.length > 1 ? (
        <div className="relative -mx-6 mt-6 sm:-mx-8 lg:mx-0">
          <div
            role="group"
            aria-label="Filter by category"
            className="relative flex gap-2 overflow-x-auto px-6 pb-2 [scrollbar-width:thin] sm:px-8 lg:flex-wrap lg:overflow-visible lg:px-0 lg:pb-0"
          >
            <FilterChip label="All" count={all.length} pressed={category === null} onClick={() => { setCategory(null); setSteps(1); }} />
            {categories.map((item) => (
              <FilterChip
                key={item.id}
                label={item.label}
                count={item.count}
                pressed={category === item.id}
                onClick={() => {
                  setCategory(category === item.id ? null : item.id);
                  setSteps(1);
                }}
              />
            ))}
          </div>
        </div>
      ) : null}

      {filtering ? (
        <div className="mt-4 flex">
          <button
            type="button"
            onClick={reset}
            className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-teal-strong underline decoration-teal-strong/30 underline-offset-4 hover:text-link-hover"
          >
            <X aria-hidden className="h-4 w-4" />
            Reset search and filters
          </button>
        </div>
      ) : null}

      {shown.length > 0 ? (
        <ul className={cn("grid", cardGridGaps, cardGridColumns(shown.length), filtering ? "mt-8" : "mt-10")}>
          {shown.map((insight) => (
            <li key={insight.slug}>
              <InsightCard insight={insight} />
            </li>
          ))}
        </ul>
      ) : filtering ? (
        <div className="mt-8 rounded-2xl border border-dashed border-neutral-300 px-6 py-10 text-center sm:px-10">
          <p className="font-display text-xl font-semibold text-paper-foreground">No articles match that search</p>
          <p className="mx-auto mt-2 max-w-md text-base leading-relaxed text-slate">
            Try a shorter or more general term, check the spelling, or browse every category.
          </p>
          <button
            type="button"
            onClick={reset}
            className="mt-6 inline-flex min-h-11 items-center justify-center rounded-full bg-button px-6 text-sm font-medium text-button-fg transition-colors hover:bg-button-hover"
          >
            Reset search and filters
          </button>
        </div>
      ) : null}

      {filtering && results.length > shown.length ? (
        <div className="mt-12 flex justify-center">
          <button
            type="button"
            onClick={() => setSteps((value) => value + 1)}
            className="inline-flex min-h-11 items-center justify-center rounded-full border border-neutral-300 px-6 text-sm font-medium text-paper-foreground transition-colors hover:bg-paper-elevated"
          >
            Show more results
          </button>
        </div>
      ) : null}

      {!filtering && viewPageCount > 1 ? (
        <Pagination
          page={viewPage}
          pageCount={viewPageCount}
          onNavigate={clientPaging ? goToViewPage : undefined}
        />
      ) : null}
    </div>
  );
}

function FilterChip({
  label,
  count,
  pressed,
  onClick,
}: {
  label: string;
  count: number;
  pressed: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={cn(
        "inline-flex min-h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-full border px-4 text-sm font-medium transition-colors duration-150 motion-reduce:transition-none",
        pressed
          ? "border-teal-strong bg-teal-strong text-on-accent"
          : "border-neutral-300 text-paper-foreground hover:border-teal-strong hover:text-teal-strong",
      )}
    >
      {label}
      <span aria-hidden className={cn("tabular-nums text-xs", pressed ? "text-on-accent" : "text-slate")}>
        {count}
      </span>
      <span className="sr-only">
        ({count} {count === 1 ? "article" : "articles"})
      </span>
    </button>
  );
}

/**
 * Page links. With `onNavigate` (mobile and tablet paging in the browser)
 * the same controls are buttons that change the cards in place.
 */
function Pagination({
  page,
  pageCount,
  onNavigate,
}: {
  page: number;
  pageCount: number;
  onNavigate?: (page: number) => void;
}) {
  const pages = Array.from({ length: pageCount }, (_, index) => index + 1);
  const linkBase =
    "inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-full px-3 text-sm font-medium transition-colors";

  const control = (to: number, className: string, children: ReactNode, current = false) => {
    const ariaCurrent = current ? ("page" as const) : undefined;
    return onNavigate ? (
      <button type="button" onClick={() => onNavigate(to)} aria-current={ariaCurrent} className={className}>
        {children}
      </button>
    ) : (
      <Link href={pageHref(to)} aria-current={ariaCurrent} className={className}>
        {children}
      </Link>
    );
  };
  const stepClass = cn(linkBase, "text-paper-foreground hover:bg-paper-elevated");

  return (
    <nav aria-label="Archive pages" className="mt-14 flex flex-wrap items-center justify-center gap-2 border-t border-neutral-200 pt-8">
      {page > 1
        ? control(
            page - 1,
            stepClass,
            <>
              <ArrowLeft aria-hidden className="h-4 w-4" />
              Previous
            </>,
          )
        : null}
      <ol className="flex flex-wrap items-center gap-1">
        {pages.map((number) => (
          <li key={number}>
            {control(
              number,
              cn(
                linkBase,
                number === page ? "bg-teal-strong text-on-accent" : "text-paper-foreground hover:bg-paper-elevated",
              ),
              <>
                <span className="sr-only">Page </span>
                {number}
              </>,
              number === page,
            )}
          </li>
        ))}
      </ol>
      {page < pageCount
        ? control(
            page + 1,
            stepClass,
            <>
              Next
              <ArrowRight aria-hidden className="h-4 w-4" />
            </>,
          )
        : null}
    </nav>
  );
}
