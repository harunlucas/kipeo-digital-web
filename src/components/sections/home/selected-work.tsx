import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Container } from "@/components/layout/container";
import { displayNameFor, isGrowthStudy, pairLabelFor, statusLabelFor } from "@/content/case-studies";
import { cn } from "@/lib/cn";
import { getFeaturedWork } from "@/content/home-work";
import { GrowthPanel } from "@/components/sections/work/growth-panel";
import { AnimatedLink } from "./animated-link";

/**
 * Same companion placement for every project, so the three compositions
 * line up: the companion hangs slightly past the main image's lower-right
 * edge and covers only its bottom ~15%, clear of the interface content.
 * Read by `.work-pair` (globals.css), the Work page's image-pair geometry;
 * desktop values apply from `lg`, the `-sm` ones below it.
 *
 * The widths are for a 3:2 companion. A companion of another shape is
 * widened or narrowed to the same height, so every composition reserves the
 * same space and the project names stay level across the row.
 */
const PIN_BASE_RATIO = 1024 / 1536;

function pinStyleFor(pinned: { width: number; height: number }): React.CSSProperties {
  const ratio = pinned.height / pinned.width;
  const scale = PIN_BASE_RATIO / ratio;
  return {
    "--pin-inset": "-3%",
    "--pin-width": `${(40 * scale).toFixed(2)}%`,
    "--pin-overlap": 0.4,
    "--pin-inset-sm": "-2%",
    "--pin-width-sm": `${(42 * scale).toFixed(2)}%`,
    "--pin-overlap-sm": 0.4,
    "--pin-ratio": ratio,
  } as React.CSSProperties;
}

/* Matches `.sw-entry`: three columns from lg, a two-column row on tablet,
   full width on mobile. The masters are lossless; `next/image` serves a
   resized variant at the Work page's quality. */
const MAIN_SIZES = "(min-width: 1280px) 376px, (min-width: 1024px) 29vw, (min-width: 768px) 52vw, calc(100vw - 48px)";
/* Sized for the widest companion (a 16:9 one, about 47% of the main image). */
const PINNED_SIZES = "(min-width: 1280px) 180px, (min-width: 1024px) 14vw, (min-width: 768px) 26vw, 50vw";

/**
 * "Selected work": up to three featured projects (`src/content/home-work.ts`),
 * each drawn from its Work page entry: category, image pair, linked name,
 * one-line teaser, and status with the image label (`pairLabelFor`). A
 * marketing/SEO engagement shows its `GrowthPanel` in place of the pair,
 * the client's name, the case-study title and "Client engagement".
 *
 * The project name is the link; its `::after` stretches over the whole entry
 * so the images are clickable too, while the accessible name stays the
 * project name. Hover (pointer devices only) colours the name, nudges its
 * arrow and lifts the companion 4px, all off under reduced motion. No client
 * JavaScript; width/height on every image reserve its space.
 */
export function SelectedWork() {
  const featuredWork = getFeaturedWork();

  return (
    <section aria-labelledby="selected-work-heading" className="bg-ivory py-8 sm:py-10 lg:py-12">
      <Container>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between lg:gap-8">
          <h2 id="selected-work-heading" className="section-headline">
            <span className="font-display font-semibold text-paper-foreground">Selected</span>{" "}
            <span className="font-serif-display italic text-teal-strong">work</span>
          </h2>
          <AnimatedLink href="/work" className="self-start lg:self-auto">
            Explore all work
          </AnimatedLink>
        </div>

        <ul className="sw-list mt-8 grid gap-y-10 lg:mt-10 lg:grid-cols-3 lg:gap-x-8 lg:gap-y-0">
          {featuredWork.map((study) => {
            const headingId = `selected-work-${study.slug}`;
            const growth = isGrowthStudy(study) ? study : undefined;
            const listing = study.listing;

            return (
              <li key={study.slug}>
                <article aria-labelledby={headingId} className="sw-entry group relative border-t border-neutral-300 pt-5">
                  <p className="sw-entry-category text-sm text-slate">{study.category}</p>

                  {growth ? (
                    <div className="sw-entry-media pb-5">
                      <div className="transition-transform duration-300 ease-out group-hover:-translate-y-1 motion-reduce:transition-none motion-reduce:group-hover:translate-y-0">
                        <GrowthPanel study={growth} sizes={MAIN_SIZES} variant="compact" />
                      </div>
                    </div>
                  ) : listing ? (
                    <figure
                      className={cn(
                        "sw-entry-media work-pair work-pair--right",
                        listing.pair.mainOnlyOnPhones && "work-pair--main-only-phone",
                      )}
                      style={pinStyleFor(listing.pair.pinned)}
                    >
                      <div className="work-pair-stage">
                        <Image
                          src={listing.pair.main.src}
                          alt={listing.pair.main.alt}
                          width={listing.pair.main.width}
                          height={listing.pair.main.height}
                          sizes={MAIN_SIZES}
                          quality={90}
                          loading="lazy"
                          className="work-pair-main"
                        />
                        <div className="work-pair-pin">
                          <div className="transition-transform duration-300 ease-out group-hover:-translate-y-1 motion-reduce:transition-none motion-reduce:group-hover:translate-y-0">
                            <div className="work-pair-frame">
                              <Image
                                src={listing.pair.pinned.src}
                                alt={listing.pair.pinned.alt}
                                width={listing.pair.pinned.width}
                                height={listing.pair.pinned.height}
                                sizes={PINNED_SIZES}
                                quality={90}
                                loading="lazy"
                                className="block h-auto w-full rounded-[6px]"
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    </figure>
                  ) : null}

                  <div className="sw-entry-body">
                    <h3 id={headingId} className="font-display text-xl font-semibold leading-snug sm:text-2xl">
                      <Link
                        href={`/work/${study.slug}`}
                        className="inline-flex items-center gap-1.5 text-paper-foreground transition-colors after:absolute after:inset-0 after:content-[''] hover:text-teal-strong"
                      >
                        {displayNameFor(study)}
                        <ArrowUpRight
                          aria-hidden
                          className="h-5 w-5 shrink-0 text-teal-strong transition-transform duration-200 ease-out group-hover:-translate-y-[2px] group-hover:translate-x-[2px] motion-reduce:transition-none motion-reduce:group-hover:translate-x-0 motion-reduce:group-hover:translate-y-0"
                        />
                      </Link>
                    </h3>
                    <p className="mt-2 max-w-md text-sm leading-relaxed text-slate sm:text-base">
                      {growth ? (growth.growth.teaser ?? growth.title) : listing?.teaser}
                    </p>
                    <p className="mt-3 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-slate">
                      <span className="font-medium text-paper-foreground">{statusLabelFor(study)}</span>
                      <span aria-hidden className="text-neutral-300">
                        ·
                      </span>
                      <span>{growth ? "Client engagement" : listing ? pairLabelFor(listing.pair) : null}</span>
                    </p>
                  </div>
                </article>
              </li>
            );
          })}
        </ul>
      </Container>
    </section>
  );
}
