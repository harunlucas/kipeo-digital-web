import { cn } from "@/lib/cn";
import { homeProcess } from "@/content/home-process";

/**
 * The four delivery stages (Discover, Design, Develop, Deliver) as an ordered
 * list, shared by the homepage "How we work" section and /about so the two
 * can't drift apart. Copy comes from `homeProcess`.
 *
 * Each stage is a column under a hairline rule with a teal accent: number
 * and a decorative outline icon in a fixed 44px tile, then title and
 * description. Four columns on desktop, two by two on tablet, one on mobile.
 *
 * Hover (pointer devices only): the teal accent draws across the full rule
 * and the icon tile fills teal and lifts 2px. CSS transitions only, switched
 * off under reduced motion. Server-rendered, no client JavaScript.
 *
 * Stage titles are `h3`: both uses sit under an `h2` section heading.
 */
export function ProcessStages({ className }: { className?: string }) {
  return (
    <ol className={cn("grid gap-x-8 gap-y-10 md:grid-cols-2 lg:grid-cols-4 lg:gap-x-8", className)}>
      {homeProcess.stages.map(({ number, title, description, icon: Icon }) => (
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
  );
}
