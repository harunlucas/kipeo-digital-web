"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { CSSProperties, FocusEvent, KeyboardEvent } from "react";
import Image from "next/image";
import { Pause, Play } from "lucide-react";
import { Container } from "@/components/layout/container";
import { cn } from "@/lib/cn";
import { homeServices } from "@/content/home-services";
import type { ServiceGroupId } from "@/content/service-groups";
import { AnimatedLink } from "./animated-link";

/**
 * "What we build": the five service groups as a showcase. A vertical
 * tablist of compact rows on the left, and one shared preview panel on the
 * right (illustrative 4:3 image, then title, summary and a link to that
 * service's section on /services). Below `lg` the same two pieces stack, list
 * first, so a phone shows all five names but only the selected preview.
 *
 * The panel never changes size between services: all five images sit stacked
 * in one fixed 4:3 frame and all five text blocks share one grid cell, so the
 * cell is always as tall as the longest summary. Only opacity changes, which
 * is what keeps switching free of layout shift and blank frames (the outgoing
 * image stays fully visible underneath until the incoming one has faded in).
 * Inactive text is `invisible`, which also takes it out of the tab order and
 * the accessibility tree.
 *
 * Copy, images and links come from `homeServices` (`src/content/home-services.ts`),
 * which is keyed by the canonical `serviceGroups` ids.
 *
 * No `scroll-mt` here: `html` already carries `scroll-padding-top: 88px`,
 * which clears the 72px sticky header, and the section's own top padding
 * puts the heading comfortably below it when the hero's "Explore services"
 * link jumps to `#what-we-build`.
 */

/*
 * AUTO-ROTATION. The services advance every `ROTATE_MS`, in list order,
 * looping. The "Switch to manual" control stops it; selecting a service jumps
 * to it and its time restarts from there, still in auto.
 *
 * `ROTATE_MS` was 4s with three services. Each step now asks the reader to
 * take in an image plus a title and a 11–16 word summary (about 4–5s of
 * reading at an average pace before looking at the image), so 4s cut most
 * readers off mid-sentence; 6s gives that reading time with a beat to spare.
 *
 * - `autoplay`: derived from `choice`. By default it is on for desktop
 *   without reduced motion. Mobile and reduced motion start manual; either
 *   can opt in with the control.
 * - The clock is suspended (not reset) while the section is fully off-screen,
 *   the browser tab is hidden, the pointer is over the showcase, or keyboard
 *   focus is inside it, so a visitor who is reading or choosing is never
 *   switched away from, and nobody returns to find it mid-way through a
 *   service they never saw.
 *
 * There is only ever one `setTimeout`, owned by one effect. Its cleanup runs
 * on every suspension, selection and advance, so a stale timer can never
 * fire a late switch after a rapid selection. On a suspension the cleanup
 * banks the time already served, so resuming finishes the same segment. The
 * active row's progress line is a CSS animation whose duration comes from
 * `ROTATE_MS` (the `--wwb-rotate` custom property), paused and resumed with
 * the timer and restarted per segment by a key change. The timer only ever
 * changes `activeId`; it never moves focus.
 */
const ROTATE_MS = 6000;

const DESKTOP_QUERY = "(min-width: 1024px)";
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

/** Rendered image width at each breakpoint: full container width below `lg`,
 *  the 7/12 column beside the list above it (664px at the 1280px container). */
const IMAGE_SIZES = "(min-width: 1280px) 664px, (min-width: 1024px) 52vw, calc(100vw - 3rem)";

/** `null` during server render and hydration, so both start manual. */
function useMediaQuery(query: string): boolean | null {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const mql = window.matchMedia(query);
      mql.addEventListener("change", onChange);
      return () => mql.removeEventListener("change", onChange);
    },
    [query],
  );
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => null,
  );
}

function subscribeVisibility(onChange: () => void) {
  document.addEventListener("visibilitychange", onChange);
  return () => document.removeEventListener("visibilitychange", onChange);
}

function useTabVisible(): boolean {
  return useSyncExternalStore(
    subscribeVisibility,
    () => document.visibilityState === "visible",
    () => true,
  );
}

/**
 * "default" follows the starting rule (rotate on desktop without reduced
 * motion); "play" and "stopped" are the visitor's explicit choices.
 */
type RotationChoice = "default" | "play" | "stopped";

const tabId = (id: ServiceGroupId) => `wwb-tab-${id}`;
const PANEL_ID = "wwb-panel";

export function WhatWeBuild() {
  const [activeId, setActiveId] = useState<ServiceGroupId>(homeServices[0].id);

  const isDesktop = useMediaQuery(DESKTOP_QUERY);
  const prefersReducedMotion = useMediaQuery(REDUCED_MOTION_QUERY);
  const tabVisible = useTabVisible();
  const [choice, setChoice] = useState<RotationChoice>("default");
  const [inView, setInView] = useState(false);
  const [pointerInside, setPointerInside] = useState(false);
  const [keyboardInside, setKeyboardInside] = useState(false);
  /** Bumped by a selection or a switch to auto, so the current service gets
   *  a fresh, full segment. */
  const [segmentKey, setSegmentKey] = useState(0);

  const sectionRef = useRef<HTMLElement>(null);
  const tabRefs = useRef(new Map<ServiceGroupId, HTMLButtonElement>());
  const segment = useRef({ id: activeId, key: segmentKey, remaining: ROTATE_MS });

  const autoplay =
    choice === "play" ||
    (choice === "default" && isDesktop === true && prefersReducedMotion === false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const running = autoplay && inView && tabVisible && !pointerInside && !keyboardInside;

  useEffect(() => {
    if (segment.current.id !== activeId || segment.current.key !== segmentKey) {
      segment.current = { id: activeId, key: segmentKey, remaining: ROTATE_MS };
    }
    if (!running) return;

    const current = segment.current;
    const startedAt = performance.now();
    const timer = window.setTimeout(() => {
      setActiveId((id) => {
        const index = homeServices.findIndex((service) => service.id === id);
        return homeServices[(index + 1) % homeServices.length].id;
      });
    }, current.remaining);

    return () => {
      window.clearTimeout(timer);
      current.remaining = Math.max(0, current.remaining - (performance.now() - startedAt));
    };
  }, [running, activeId, segmentKey]);

  function select(id: ServiceGroupId) {
    setActiveId(id);
    setSegmentKey((key) => key + 1);
  }

  function toggleAutoplay() {
    if (autoplay) {
      setChoice("stopped");
    } else {
      setSegmentKey((key) => key + 1);
      setChoice("play");
    }
  }

  /** Tabs pattern with automatic activation: arrows move and select,
   *  Home/End jump to the ends. Up/down and left/right both work, since the
   *  list is a column at every width. */
  function onTabKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const last = homeServices.length - 1;
    const next =
      event.key === "ArrowDown" || event.key === "ArrowRight"
        ? (index + 1) % homeServices.length
        : event.key === "ArrowUp" || event.key === "ArrowLeft"
          ? (index - 1 + homeServices.length) % homeServices.length
          : event.key === "Home"
            ? 0
            : event.key === "End"
              ? last
              : null;
    if (next === null) return;
    event.preventDefault();
    const id = homeServices[next].id;
    select(id);
    tabRefs.current.get(id)?.focus();
  }

  /** Only keyboard focus suspends the rotation: a mouse click also focuses
   *  the row it lands on, and that focus would otherwise hold the rotation
   *  paused long after the pointer has left. */
  function onShowcaseFocus(event: FocusEvent<HTMLDivElement>) {
    setKeyboardInside(event.target.matches(":focus-visible"));
  }

  function onShowcaseBlur(event: FocusEvent<HTMLDivElement>) {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setKeyboardInside(false);
  }

  return (
    <section
      ref={sectionRef}
      id="what-we-build"
      className="bg-ivory py-8 sm:py-10 lg:py-12"
      style={{ "--wwb-rotate": `${ROTATE_MS}ms` } as CSSProperties}
    >
      <Container>
        <div className="wwb-layout">
          <h2 className="wwb-heading section-headline">
            <span className="font-display font-semibold text-paper-foreground">What we</span>{" "}
            <span className="font-serif-display italic text-teal-strong">build</span>
          </h2>

          <AnimatedLink href="/services" className="wwb-link">
            Explore all services
          </AnimatedLink>

          <div
            className="wwb-grid grid gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-12 xl:gap-16"
            onPointerEnter={() => setPointerInside(true)}
            onPointerLeave={() => setPointerInside(false)}
            onFocus={onShowcaseFocus}
            onBlur={onShowcaseBlur}
          >
            <div>
              {/* The one control that stops the rotation. While auto runs,
                  its light glows and pulses (`.wwb-mode-light`) so it's easy
                  to spot; in manual it goes still and grey. */}
              <div className="mb-5 flex lg:mb-6">
                <button
                  type="button"
                  onClick={toggleAutoplay}
                  className={cn(
                    "inline-flex min-h-11 cursor-pointer items-center gap-2.5 rounded-full border px-4 text-sm font-medium transition-colors",
                    autoplay
                      ? "border-teal-strong/40 bg-teal-tint/70 text-teal-foreground hover:border-teal-strong dark:text-fg"
                      : "border-neutral-300 text-slate hover:border-teal-strong/50 hover:text-paper-foreground",
                  )}
                >
                  <span aria-hidden className={cn("wwb-mode-light", autoplay && "is-on")} />
                  {autoplay ? (
                    <>
                      <span className="text-teal-strong">Auto</span>
                      <span aria-hidden className="text-teal-strong/40">
                        ·
                      </span>
                      Switch to manual
                      <Pause className="h-3.5 w-3.5" aria-hidden />
                    </>
                  ) : (
                    <>
                      <span>Manual</span>
                      <span aria-hidden className="text-neutral-300">
                        ·
                      </span>
                      Switch to auto
                      <Play className="h-3.5 w-3.5" aria-hidden />
                    </>
                  )}
                </button>
              </div>

              <div
                role="tablist"
                aria-label="Services"
                aria-orientation="vertical"
                className="border-b border-neutral-300/70"
              >
                {homeServices.map(({ id, number, title }, index) => {
                  const isActive = id === activeId;
                  return (
                    <button
                      key={id}
                      ref={(el) => {
                        if (el) tabRefs.current.set(id, el);
                        else tabRefs.current.delete(id);
                      }}
                      type="button"
                      role="tab"
                      id={tabId(id)}
                      aria-selected={isActive}
                      aria-controls={PANEL_ID}
                      tabIndex={isActive ? 0 : -1}
                      onClick={() => select(id)}
                      onKeyDown={(event) => onTabKeyDown(event, index)}
                      className="group relative flex min-h-14 w-full cursor-pointer items-center gap-4 border-t border-neutral-300/70 py-3 pl-4 pr-2 text-left sm:min-h-16"
                    >
                      <span
                        aria-hidden
                        className={cn(
                          "absolute inset-y-3 left-0 w-[3px] rounded-full transition-colors duration-200",
                          isActive ? "bg-teal-strong" : "bg-transparent",
                        )}
                      />
                      <span
                        aria-hidden
                        className={cn(
                          "w-6 shrink-0 text-sm font-medium tabular-nums transition-colors duration-200",
                          isActive ? "text-teal-strong" : "text-slate",
                        )}
                      >
                        {number}
                      </span>
                      <span
                        className={cn(
                          "text-base font-semibold leading-snug transition-colors duration-200 sm:text-lg",
                          isActive
                            ? "text-paper-foreground"
                            : "text-slate group-hover:text-paper-foreground",
                        )}
                      >
                        {/* While rotating, the active underline is a progress
                            line filling over the segment; otherwise it's the
                            static drawn underline. */}
                        <span
                          key={isActive && autoplay ? `${id}-${segmentKey}` : id}
                          className={cn(
                            "home-underline",
                            isActive && (autoplay ? "wwb-progress" : "is-active"),
                          )}
                          style={
                            isActive && autoplay
                              ? { animationPlayState: running ? "running" : "paused" }
                              : undefined
                          }
                        >
                          {title}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div id={PANEL_ID} role="tabpanel" aria-labelledby={tabId(activeId)}>
              {/* All five images stacked in one fixed 4:3 frame. The active
                  one fades in on top; the one it replaces drops beneath it but
                  stays opaque until that fade has finished, so there is never
                  an empty frame. They all sit at the same position, so lazy
                  loading fetches all five together as the section nears the
                  viewport, before any switch. */}
              <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-neutral-300 bg-paper">
                {homeServices.map(({ id, image }) => {
                  const isActive = id === activeId;
                  return (
                    <Image
                      key={id}
                      src={image.src}
                      alt={isActive ? image.alt : ""}
                      aria-hidden={isActive ? undefined : true}
                      fill
                      sizes={IMAGE_SIZES}
                      className={cn(
                        "object-cover transition-opacity ease-out motion-reduce:transition-none",
                        isActive
                          ? "z-10 opacity-100 duration-300"
                          : "z-0 opacity-0 delay-300 duration-0",
                      )}
                    />
                  );
                })}
              </div>

              {/* All five text blocks share one grid cell, so its height is
                  always the longest summary's and switching never moves the
                  page. */}
              <div className="mt-5 grid sm:mt-6">
                {homeServices.map(({ id, title, summary, href }) => {
                  const isActive = id === activeId;
                  return (
                    <div
                      key={id}
                      className={cn(
                        "[grid-area:1/1] transition-[opacity,visibility] duration-300 ease-out motion-reduce:transition-none",
                        isActive ? "visible opacity-100" : "invisible opacity-0",
                      )}
                    >
                      <h3 className="font-display text-xl font-semibold leading-snug text-paper-foreground sm:text-2xl">
                        {title}
                      </h3>
                      <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate sm:text-base">{summary}</p>
                      <AnimatedLink href={href} className="mt-2">
                        View service<span className="sr-only">: {title}</span>
                      </AnimatedLink>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
