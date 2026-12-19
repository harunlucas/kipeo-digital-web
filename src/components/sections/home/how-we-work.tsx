import { Container } from "@/components/layout/container";
import { homeProcess } from "@/content/home-process";
import { AnimatedLink } from "./animated-link";
import { ProcessStages } from "./process-stages";

/**
 * "How we work": the four-stage delivery process as an ordered list, then
 * the studio's closing promise (which replaced the separate Studio intro
 * section that used to follow this one).
 *
 * The stages themselves are `ProcessStages`, shared with /about. Static and
 * server-rendered: no client JavaScript.
 */
export function HowWeWork() {
  const { intro, link } = homeProcess;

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

        <ProcessStages className="mt-8 lg:mt-10" />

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
