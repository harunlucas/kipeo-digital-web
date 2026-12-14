"use client";

import { useEffect, useRef } from "react";
import { trackEvent, type AnalyticsEventMap, type AnalyticsEventName } from "@/lib/analytics";

/**
 * One small client component per article page that:
 *  - draws the thin reading-progress bar (top of the viewport, decorative,
 *    hidden from assistive technology; it only moves with the reader's own
 *    scroll, so it needs no reduced-motion variant);
 *  - emits `article_view` once and `article_progress` at 25/50/75/100%;
 *  - forwards clicks on links marked with `data-analytics-event` inside the
 *    page (service CTAs, related articles, related projects).
 *
 * `trackEvent` sends nothing off the page (see src/lib/analytics.ts).
 */
export function ArticleReadingTracker({
  articleId,
  category,
  primaryService,
  targetId,
}: {
  articleId: string;
  category: string;
  primaryService: string;
  /** Element whose length defines 0–100% (the article body). */
  targetId: string;
}) {
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    trackEvent("article_view", { article_id: articleId, category, primary_service: primaryService });

    const target = document.getElementById(targetId);
    const bar = barRef.current;
    if (!target || !bar) return;

    const reached = new Set<number>();
    let frame = 0;

    const measure = () => {
      frame = 0;
      const rect = target.getBoundingClientRect();
      const total = rect.height - window.innerHeight * 0.6;
      const progress = total <= 0 ? 1 : Math.min(1, Math.max(0, -rect.top / total));
      bar.style.transform = `scaleX(${progress})`;
      for (const step of [25, 50, 75, 100] as const) {
        if (progress * 100 >= step && !reached.has(step)) {
          reached.add(step);
          trackEvent("article_progress", { article_id: articleId, percent: step });
        }
      }
    };
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(measure);
    };

    const onClick = (event: MouseEvent) => {
      const element = (event.target as HTMLElement | null)?.closest<HTMLElement>("[data-analytics-event]");
      if (!element) return;
      const name = element.dataset.analyticsEvent as AnalyticsEventName;
      let properties: Record<string, unknown> = {};
      try {
        properties = JSON.parse(element.dataset.analyticsProps ?? "{}");
      } catch {
        // ignore malformed attributes
      }
      trackEvent(name, { article_id: articleId, ...properties } as AnalyticsEventMap[typeof name]);
    };

    measure();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    document.addEventListener("click", onClick);
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      document.removeEventListener("click", onClick);
    };
  }, [articleId, category, primaryService, targetId]);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[3px]">
      <div ref={barRef} data-reading-progress="" className="h-full origin-left scale-x-0 bg-teal-strong" />
    </div>
  );
}
