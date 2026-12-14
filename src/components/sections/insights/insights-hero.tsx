import Image from "next/image";
import { Container } from "@/components/layout/container";

/**
 * The /insights hero: the sketchbook illustration with the live HTML
 * heading. On desktop the heading and introduction sit over the open paper
 * on the left of the image, with the hand and pencil kept on the right. Below
 * `lg` the text comes first and a shorter crop of the image follows, so the
 * featured article starts within the first screen or two on a phone.
 *
 * The image is decorative behind equivalent text, so `alt=""`. It is the
 * page's LCP element on desktop, so it is preloaded; `sizes` matches the
 * rendered width at every breakpoint so the smallest adequate file is used.
 *
 * `#e6ccad` is the illustration's own paper colour (sampled from its plain
 * left edge). On desktop the image is narrowed and anchored right so the
 * text keeps clear of the notebook; the panel fills the gap in the same
 * colour and a short fade hides the join.
 *
 * The illustration is light paper in both appearances, so where the text
 * sits on it (from `lg`) it keeps the Light charcoal (`#14171a`, ~11:1 on
 * the paper; the intro at #2b2f33 is ~9:1) even when the rest of the page is
 * dark. Below `lg` the text is on the page itself and follows the theme.
 */
export function InsightsHero({ intro, compact = false }: { intro: string; compact?: boolean }) {
  return (
    <section aria-labelledby="insights-title" className="pt-6 sm:pt-8 lg:pt-10">
      <Container>
        <div
          className={
            compact
              ? "relative"
              : "relative lg:h-[360px] lg:overflow-hidden lg:rounded-[1.75rem] lg:bg-[#e6ccad] xl:h-[380px]"
          }
        >
          <div
            className={
              compact
                ? "relative"
                : "relative lg:absolute lg:inset-y-0 lg:left-0 lg:z-10 lg:flex lg:flex-col lg:justify-center lg:pl-10 xl:pl-14"
            }
          >
            <h1
              id="insights-title"
              className={
                compact
                  ? "section-headline font-display font-semibold text-paper-foreground"
                  : "hero-headline font-display font-semibold text-paper-foreground lg:text-[#14171a]"
              }
            >
              Insights
            </h1>
            <p
              className={
                compact
                  ? "mt-3 max-w-xl text-base leading-relaxed text-slate"
                  : "mt-4 max-w-md text-base leading-relaxed text-slate sm:text-lg lg:mt-5 lg:max-w-[20rem] lg:text-[1.0625rem] lg:text-[#2b2f33]"
              }
            >
              {intro}
            </p>
          </div>

          {compact ? null : (
            <div className="relative mt-6 aspect-[16/9] overflow-hidden rounded-2xl bg-[#e6ccad] sm:aspect-[5/2] lg:absolute lg:inset-y-0 lg:right-0 lg:mt-0 lg:aspect-auto lg:w-[86%] lg:rounded-none xl:w-[88%]">
              <Image
                src="/images/insights/insights-sketchbook-hero.webp"
                alt=""
                fill
                preload
                quality={90}
                sizes="(min-width: 1280px) 1042px, (min-width: 1024px) calc(86vw - 82px), (min-width: 640px) calc(100vw - 64px), calc(100vw - 48px)"
                className="object-cover object-[80%_55%] sm:object-[72%_48%] lg:object-[50%_42%]"
              />
              {/* Softens the image's left edge into the panel's matching paper colour. */}
              <div
                aria-hidden
                className="pointer-events-none absolute inset-y-0 left-0 hidden w-1/5 bg-gradient-to-r from-[#e6ccad] to-transparent lg:block"
              />
            </div>
          )}
        </div>
      </Container>
    </section>
  );
}
