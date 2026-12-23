import type { ReactNode } from "react";

/** One titled block of a case-study page: heading left, prose right from `lg`. */
export function StoryBlock({ id, heading, children }: { id: string; heading: string; children: ReactNode }) {
  return (
    <section
      aria-labelledby={id}
      className="grid gap-3 border-t border-neutral-300/70 py-10 sm:py-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-14"
    >
      <h2 id={id} className="font-display text-xl font-semibold tracking-[-0.01em] text-paper-foreground">
        {heading}
      </h2>
      <div className="max-w-[65ch] text-base leading-relaxed text-slate sm:text-[1.0625rem]">{children}</div>
    </section>
  );
}

/** One row of a case-study "at a glance" list. */
export function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[6.5rem_minmax(0,1fr)] gap-4 py-3 sm:grid-cols-[7.5rem_minmax(0,1fr)]">
      <dt className="text-slate-muted">{label}</dt>
      <dd className="font-medium text-paper-foreground">{children}</dd>
    </div>
  );
}

/** A dashed bullet list in the case-study style. */
export function StoryList({ items }: { items: string[] }) {
  return (
    <ul className="space-y-3">
      {items.map((item) => (
        <li key={item} className="relative pl-5">
          <span aria-hidden className="absolute left-0 top-[0.7em] h-px w-2.5 bg-slate-muted" />
          {item}
        </li>
      ))}
    </ul>
  );
}
