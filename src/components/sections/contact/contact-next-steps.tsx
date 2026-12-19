import { Container } from "@/components/layout/container";
import { Headline } from "@/components/ui/headline";
import { contactNextSteps } from "@/content/contact";

/**
 * "What happens next?" on /contact: three short stages, one column on
 * phones and three from `md`. No response-time promise.
 *
 * Same interaction as the homepage process (`ProcessStages`): each stage
 * sits under a neutral hairline with a short teal accent; on hover the
 * accent draws across the full rule and the icon tile fills teal and lifts
 * 2px. CSS transitions only, off under reduced motion. Server-rendered, no
 * client JavaScript.
 */
export function ContactNextSteps() {
  const { heading, steps } = contactNextSteps;

  return (
    <section aria-labelledby="contact-next-heading" className="border-t border-neutral-200 bg-paper">
      <Container className="py-10 sm:py-12 lg:py-14">
        <h2 id="contact-next-heading" className="section-headline">
          <Headline lead={heading.lead} accent={heading.accent} />
        </h2>
        <ol className="mt-7 grid gap-x-10 gap-y-8 md:grid-cols-3 lg:mt-8">
          {steps.map(({ number, title, text, icon: Icon }) => (
            <li key={number} className="group relative pt-5">
              <span aria-hidden className="absolute inset-x-0 top-0 h-px bg-neutral-300" />
              <span
                aria-hidden
                className="absolute left-0 top-0 h-0.5 w-full origin-left scale-x-[0.18] bg-teal-strong transition-transform duration-500 ease-out group-hover:scale-x-100 motion-reduce:transition-none"
              />
              <div className="flex items-center justify-between gap-4">
                <span className="font-mono text-sm font-medium tabular-nums text-teal-strong">{number}</span>
                <span
                  aria-hidden
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-teal-strong/20 bg-teal-tint/50 text-teal-strong transition-[background-color,color,border-color,transform] duration-300 ease-out group-hover:-translate-y-0.5 group-hover:border-teal-strong group-hover:bg-teal-strong group-hover:text-paper motion-reduce:transition-none motion-reduce:group-hover:translate-y-0"
                >
                  <Icon focusable="false" className="h-[1.125rem] w-[1.125rem]" strokeWidth={1.75} />
                </span>
              </div>
              <h3 className="mt-3 text-lg font-semibold text-paper-foreground sm:text-xl">{title}</h3>
              <p className="mt-1.5 max-w-xs text-base leading-relaxed text-slate">{text}</p>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}
