import { cn } from "@/lib/utils";

type SectionProps = {
  id: string;
  /** Kept for compatibility; section numbers are no longer shown. */
  index?: string;
  eyebrow: string;
  title: React.ReactNode;
  intro?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
};

/** Consistent section shell: eyebrow, serif heading, intro, then content. */
export function Section({ id, eyebrow, title, intro, className, children }: SectionProps) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={cn("relative py-16 sm:py-24", className)}>
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <Reveal>
          <p className="flex items-center gap-3 text-sm font-medium uppercase tracking-[0.14em] text-accent">
            <span className="h-px w-8 bg-accent/40" aria-hidden />
            {eyebrow}
          </p>
          <h2 id={`${id}-title`} className="mt-4 max-w-3xl font-display text-[2rem] leading-[1.12] tracking-tight text-balance sm:text-5xl sm:leading-[1.08]">
            {title}
          </h2>
          {intro && <p className="mt-4 max-w-2xl text-lg text-pretty text-muted">{intro}</p>}
        </Reveal>
        <div className="mt-10 sm:mt-14">{children}</div>
      </div>
    </section>
  );
}

/**
 * Fades content up once as it enters the viewport. Pure CSS plus one shared
 * IntersectionObserver (see RevealObserver), so it costs almost no JavaScript.
 * Content stays visible when JavaScript is off or motion is reduced.
 */
export function Reveal({
  children,
  delay = 0,
  className,
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <div className={cn("reveal", className)} style={delay ? { transitionDelay: `${delay}s` } : undefined}>
      {children}
    </div>
  );
}

/** Small pill for technologies and keywords. */
export function Tag({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border border-line bg-elevated px-2.5 py-1 font-mono text-[13px] leading-none text-muted",
        className,
      )}
    >
      {children}
    </span>
  );
}
