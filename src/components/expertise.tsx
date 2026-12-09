import { profile } from "@/content/profile";
import { Reveal, Section, Tag } from "./section";

export function Expertise() {
  return (
    <Section
      id="expertise"
      index="02"
      eyebrow="Expertise"
      title="Where I go deep, and the tools I use to get there."
      intro="The areas I've built depth in through my master's and projects, and the tools I use. I only list what I've actually worked with."
    >
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {profile.specializations.map((s, i) => (
          <Reveal key={i} delay={i * 0.08}>
            <article className="group relative h-full overflow-hidden rounded-2xl border border-line bg-elevated p-7 transition-colors hover:border-accent/60">
              <div
                aria-hidden
                className="absolute -right-10 -top-10 size-32 rounded-full opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-40"
                style={{ background: "var(--accent)" }}
              />
              <p className="font-mono text-xs text-accent">/{String(i + 1).padStart(2, "0")}</p>
              <h3 className="mt-4 text-lg font-medium">{s.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted">{s.description}</p>
              <ul className="mt-6 flex flex-wrap gap-1.5" aria-label="Keywords">
                {s.keywords.map((k, j) => (
                  <li key={j}><Tag>{k}</Tag></li>
                ))}
              </ul>
            </article>
          </Reveal>
        ))}
      </div>

      <Reveal delay={0.1}>
        {profile.skillsNote && <p className="mt-16 text-sm text-subtle">{profile.skillsNote}</p>}
        <div className="mt-4 divide-y divide-line rounded-2xl border border-line">
          {profile.skills.map((group) => (
            <div key={group.group} className="grid gap-3 p-5 sm:grid-cols-[200px_1fr] sm:items-center sm:p-6">
              <h3 className="font-mono text-xs uppercase tracking-[0.16em] text-subtle">{group.group}</h3>
              <ul className="flex flex-wrap gap-2">
                {group.items.map((item, j) => (
                  <li key={j} className="rounded-lg bg-accent-soft/60 px-3 py-1.5 text-sm">
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Reveal>
    </Section>
  );
}
