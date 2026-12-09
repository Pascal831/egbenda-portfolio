import { profile } from "@/content/profile";
import { Reveal, Section } from "./section";

// Milestones always shown on phones; the rest appear from the small breakpoint up.
const keyYears = new Set(["2007", "2016", "2025", "Now"]);

export function About() {
  const { about } = profile;
  return (
    <Section id="about" eyebrow="About" title="From IT systems to intelligent systems.">
      <div className="grid gap-12 lg:grid-cols-[7fr_5fr] lg:gap-20">
        <Reveal className="space-y-5 text-lg leading-relaxed text-pretty text-muted">
          {about.paragraphs.map((p, i) => (
            <p key={i} className={i === 0 ? "text-fg" : undefined}>
              {p}
            </p>
          ))}
        </Reveal>

        <Reveal delay={0.1}>
          <h3 className="text-sm font-semibold uppercase tracking-[0.14em] text-subtle">Journey</h3>
          <ol className="mt-6 space-y-5 border-l border-line">
            {about.journey.map((step, i) => (
              <li key={i} className={keyYears.has(step.year) ? "relative pl-6" : "relative hidden pl-6 sm:block"}>
                <span className="absolute -left-[4px] top-1.5 size-[7px] rounded-full bg-accent" aria-hidden />
                <p className="font-mono text-sm text-accent">{step.year}</p>
                <p className="mt-0.5 text-muted">{step.text}</p>
              </li>
            ))}
          </ol>
        </Reveal>
      </div>

      <ul className="mt-16 grid gap-8 border-t border-line pt-10 sm:grid-cols-3">
        {about.principles.map((pr, i) => (
          <li key={i}>
            <Reveal delay={i * 0.06}>
              <p className="font-mono text-sm text-accent">0{i + 1}</p>
              <h3 className="mt-2 text-lg font-semibold">{pr.title}</h3>
              <p className="mt-2 text-muted">{pr.body}</p>
            </Reveal>
          </li>
        ))}
      </ul>
    </Section>
  );
}
