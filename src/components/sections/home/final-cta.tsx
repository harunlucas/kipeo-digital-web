import { ArrowRight } from "lucide-react";
import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";

/**
 * The homepage's closing question, on the Ink surface it shares with the
 * footer. Left-aligned like every other homepage section header, with the
 * headline one step above `.section-headline` so the close reads as the
 * page's last word without outsizing the rest of the site.
 *
 * Buttons are the site's own `Button`, tuned for the dark surface:
 * "Start a project" (accent; opens the enquiry panel over a real
 * `/contact#enquiry-form` link) brightens to mint and its arrow steps
 * forward; "Get in touch" (outline, `/contact`) takes a mint edge and text.
 * Colour and a 2px arrow move only, disabled under reduced motion. Contact
 * details stay in the footer.
 *
 * From `lg`, `PeakSurvey` sits on the right; below `lg` it is left out so
 * the section stays compact. Static: no client JavaScript, no animation.
 */
export function FinalCta() {
  return (
    <section aria-labelledby="final-cta-heading" className="final-cta bg-ink text-ink-foreground">
      <Container>
        <div className="grid items-center gap-12 border-b border-ink-muted/20 py-12 sm:py-14 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-16 lg:py-16">
          <div className="max-w-3xl">
            <h2
              id="final-cta-heading"
              className="text-balance font-display text-[clamp(2rem,1.35rem+2.4vw,3rem)] font-semibold leading-[1.1] tracking-[-0.015em]"
            >
              What would you like to
              <br className="hidden sm:inline" />{" "}
              <span className="font-serif-display font-normal italic tracking-normal text-teal-200">
                build or improve?
              </span>
            </h2>
            <p className="mt-4 max-w-xl text-pretty text-base leading-relaxed text-ink-muted sm:text-lg">
              Whether you&rsquo;re starting something new or improving an existing system, let&rsquo;s find the right
              way forward.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button
                enquiry
                variant="accent"
                size="lg"
                tone="ink"
                className="group px-5 hover:bg-teal-200 hover:brightness-100 sm:px-7"
              >
                Start a project
                <ArrowRight
                  aria-hidden
                  className="-mr-1 h-4 w-4 transition-transform duration-200 ease-out group-hover:translate-x-0.5 group-focus-visible:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0 motion-reduce:group-focus-visible:translate-x-0"
                />
              </Button>
              <Button
                href="/contact"
                variant="outline"
                size="lg"
                tone="ink"
                className="border-ink-muted/45 px-5 hover:border-teal-200 sm:px-7 hover:bg-ink-elevated hover:text-teal-200"
              >
                Get in touch
              </Button>
            </div>
          </div>

          <PeakSurvey />
        </div>
      </Container>
    </section>
  );
}

/* The brand mark's silhouette and opening (`brand-mark.tsx`, 32-unit
   square) scaled ×10 and offset by (0, 5). */
const PEAK = "M15 290 L110 145 L145 185 L195 40 L305 290 Z";
const OPENING = "M195 145 L243 240 L147 240 Z";

/**
 * Decorative line drawing of the Kipeo peak, read like a survey sheet:
 * the mark's own silhouette as a solid form, sliced by faint horizontal
 * elevation lines, standing on a horizon that runs off both edges. The
 * opening is cut through (Ink fill, so the lines stop at it) and outlined
 * in mint, and a mint marker sits on the summit. Hidden from assistive
 * technology.
 */
function PeakSurvey() {
  const elevations = Array.from({ length: 12 }, (_, i) => 62 + i * 20);

  return (
    <svg
      aria-hidden
      focusable="false"
      viewBox="0 0 320 300"
      className="hidden h-auto w-[clamp(13rem,18vw,16.5rem)] lg:block"
      fill="none"
    >
      <defs>
        <clipPath id="final-cta-peak">
          <path d={PEAK} />
        </clipPath>
      </defs>

      <line x1="0" y1="290" x2="320" y2="290" className="stroke-ink-muted/25" strokeWidth={1} vectorEffect="non-scaling-stroke" />

      <path d={PEAK} className="fill-ink-elevated" />
      <g clipPath="url(#final-cta-peak)">
        {elevations.map((y) => (
          <line key={y} x1="0" y1={y} x2="320" y2={y} className="stroke-ink-muted/15" strokeWidth={1} vectorEffect="non-scaling-stroke" />
        ))}
      </g>
      <path d={PEAK} className="stroke-ink-muted/50" strokeWidth={1.25} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />

      <path d={OPENING} className="fill-ink stroke-teal-200" strokeWidth={1.5} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />

      <circle cx="195" cy="40" r="10" className="stroke-teal-200/35" strokeWidth={1} vectorEffect="non-scaling-stroke" />
      <circle cx="195" cy="40" r="3.5" className="fill-teal-200" />
    </svg>
  );
}
