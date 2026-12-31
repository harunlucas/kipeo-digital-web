import { getImageProps } from "next/image";
import { Container } from "@/components/layout/container";

/**
 * The /insights hero: the sketchbook illustration with the live HTML
 * heading. On desktop the heading and introduction sit over the plain paper
 * on the left of a wide banner, with the notebook and hand on the right.
 * Below `lg` the text comes first and a crop of the image follows, so the
 * featured article starts within the first screen or two on a phone.
 *
 * Art direction (`<picture>` built with `getImageProps`): each layout gets a
 * file cut to the exact shape of its frame, so no device downloads pixels
 * that `object-cover` would crop away.
 *
 *   ≥1024px  insights-hero-desktop.webp  1920×620  (the whole banner)
 *   640–1023 insights-hero-tablet.webp   1550×620  (5:2, matches `sm:aspect-[5/2]`)
 *   <640px   insights-hero-mobile.webp   1102×620  (16:9, matches `aspect-[16/9]`)
 *
 * The image is decorative behind equivalent text, so `alt=""`. It is the
 * page's LCP element on desktop. Because a different file wins at each
 * breakpoint, it is fetched with `loading="eager"` and `fetchPriority="high"`
 * rather than `preload` (a single head preload would fetch the desktop file
 * on phones too). Each `<source>` carries its own `sizes`, matching the
 * rendered width, so the smallest adequate width is chosen.
 *
 * The frame has a fixed aspect ratio (below `lg`) or a fixed height (from
 * `lg`), so nothing shifts when the image arrives. Until then it shows
 * `#f2ddc8`, the illustration's own paper colour (sampled from its plain
 * left side), which also feeds the short fade that keeps the text area
 * clean where the notebook comes close at narrower desktop widths.
 *
 * The illustration is light paper in both appearances, so where the text
 * sits on it (from `lg`) it keeps the Light charcoal (`#14171a`, ~13.6:1 on
 * the paper; the intro at #2b2f33 is ~10.3:1) even when the rest of the page
 * is dark. In dark mode a faint graphite veil (7%) takes the glare off the
 * paper without changing its character; the heading stays ~11.8:1 and the
 * intro ~8.9:1. Below `lg` the
 * text is on the page itself and follows the theme.
 */
const PAPER = "#f2ddc8";

export function InsightsHero({ intro, compact = false }: { intro: string; compact?: boolean }) {
  return (
    <section aria-labelledby="insights-title" className="pt-6 sm:pt-8 lg:pt-10">
      <Container>
        <div
          className={
            compact
              ? "relative"
              : "relative lg:h-[360px] lg:overflow-hidden lg:rounded-[1.75rem] lg:bg-[#f2ddc8] xl:h-[380px]"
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
            <div className="relative mt-6 aspect-[16/9] overflow-hidden rounded-2xl bg-[#f2ddc8] sm:aspect-[5/2] lg:absolute lg:inset-0 lg:mt-0 lg:aspect-auto lg:rounded-none">
              <HeroPicture />
              {/* Fades the image's left edge into the paper behind the text. */}
              <div
                aria-hidden
                className="pointer-events-none absolute inset-y-0 left-0 hidden w-[30%] lg:block"
                style={{ backgroundImage: `linear-gradient(to right, ${PAPER} 55%, transparent)` }}
              />
              {/* Dark mode only: a faint graphite veil over the bright paper. */}
              <div aria-hidden className="pointer-events-none absolute inset-0 hidden bg-[#0b0d0f]/[0.07] dark:block" />
            </div>
          )}
        </div>
      </Container>
    </section>
  );
}

const common = { alt: "", loading: "eager", fetchPriority: "high" } as const;

function HeroPicture() {
  const {
    props: { srcSet: desktop, sizes: desktopSizes },
  } = getImageProps({
    ...common,
    // Shown 1:1 on most desktops, where fine pencil lines need quality 90.
    quality: 90,
    src: "/images/insights/insights-hero-desktop.webp",
    width: 1920,
    height: 620,
    sizes: "(min-width: 1280px) 1184px, calc(100vw - 96px)",
  });
  const {
    props: { srcSet: tablet, sizes: tabletSizes },
  } = getImageProps({
    ...common,
    // Tablets and phones show these at 2–3× density, where 75 is indistinguishable and half the bytes.
    quality: 75,
    src: "/images/insights/insights-hero-tablet.webp",
    width: 1550,
    height: 620,
    sizes: "calc(100vw - 64px)",
  });
  const { props: mobile } = getImageProps({
    ...common,
    quality: 75,
    src: "/images/insights/insights-hero-mobile.webp",
    width: 1102,
    height: 620,
    sizes: "calc(100vw - 48px)",
  });

  return (
    <picture>
      <source media="(min-width: 1024px)" srcSet={desktop} sizes={desktopSizes} />
      <source media="(min-width: 640px)" srcSet={tablet} sizes={tabletSizes} />
      {/* Props come from next/image's getImageProps (optimised srcSet, eager, high priority). */}
      <img {...mobile} alt="" className="absolute inset-0 h-full w-full object-cover lg:object-[45%_50%]" />
    </picture>
  );
}
