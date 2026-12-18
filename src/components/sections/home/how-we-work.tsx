import { Container } from "@/components/layout/container";
import { homeProcess } from "@/content/home-process";
import { AnimatedLink } from "./animated-link";

/**
 * "How we work": the four-stage delivery process as an ordered list, then
 * the studio's closing promise (which replaced the separate Studio intro
 * section that used to follow this one).
 *
 * Each stage is a column under a hairline rule with a teal accent: number
 * and a decorative outline icon in a fixed 44px tile (so it sits the same at
 * every column width), then title and description. Four columns on desktop,
 * two by two on tablet, one on mobile.
 *
 * Hover (pointer devices only, via Tailwind's `hover:` variant): the teal
 * accent draws across the full rule and the icon tile fills teal and lifts
 * 2px. CSS transitions only, switched off under reduced motion. Static and
 * server-rendered: no client JavaScript.
 */
export function HowWeWork() {
  const { intro, link, stages } = homeProcess;

  return (
    <section aria-labelledby="how-we-work-heading" className="bg-ivory pb-12 pt-8 sm:pb-14 sm:pt-10 lg:pb-16 lg:pt-12">
      <Container>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between lg:gap-8">
          <div>
            <h2 id="how-we-work-heading" className="section-headline">
              <span className="font-display font-semibold text-paper-foreground">How we</span>{" "}
              <span className="font-serif-display italic text-teal-strong">work</span>
            </h2>
            <p className="mt-3 max-w-xl text-base leading-relaxed text-slate sm:text-lg">{intro}</p>
          </div>
          <AnimatedLink href={link.href} className="self-start lg:self-auto">
            {link.label}
          </AnimatedLink>
        </div>

        <ol className="mt-8 grid gap-x-8 gap-y-10 lg:mt-10 md:grid-cols-2 lg:grid-cols-4 lg:gap-x-8">
          {stages.map(({ number, title, description, icon: Icon }) => (
            <li key={number} className="group relative pt-6">
              {/* Top rule: a neutral hairline with a short teal accent that
                  draws across the full width on hover. */}
              <span aria-hidden className="absolute inset-x-0 top-0 h-px bg-neutral-300" />
              <span
                aria-hidden
                className="absolute left-0 top-0 h-0.5 w-full origin-left scale-x-[0.18] bg-teal-strong transition-transform duration-500 ease-out group-hover:scale-x-100 motion-reduce:transition-none"
              />
              <div className="flex items-center justify-between gap-4">
                <span className="font-mono text-sm font-medium tabular-nums text-teal-strong">{number}</span>
                <span
                  aria-hidden
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-teal-strong/20 bg-teal-tint/50 text-teal-strong transition-[background-color,color,border-color,transform] duration-300 ease-out group-hover:-translate-y-0.5 group-hover:border-teal-strong group-hover:bg-teal-strong group-hover:text-paper motion-reduce:transition-none motion-reduce:group-hover:translate-y-0"
                >
                  <Icon focusable="false" className="h-5 w-5" strokeWidth={1.75} />
                </span>
              </div>
              <h3 className="mt-4 text-xl font-semibold text-paper-foreground sm:text-2xl">{title}</h3>
              <p className="mt-2 max-w-sm text-sm leading-relaxed text-slate sm:text-base">{description}</p>
            </li>
          ))}
        </ol>

        <div className="mt-10 flex flex-col gap-3 border-t border-neutral-300/70 pt-6 sm:pt-8 lg:mt-12 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
          <p className="text-balance font-display text-xl font-semibold leading-snug text-paper-foreground sm:text-2xl">
            Work directly with the people{" "}
            <span className="font-serif-display font-normal italic text-teal-strong">designing and building</span>{" "}
            your solution.
          </p>
          <AnimatedLink href="/about" className="shrink-0 self-start lg:self-auto">
            About Kipeo
          </AnimatedLink>
        </div>
      </Container>
    </section>
  );
}
