import { profile } from "@/content/profile";
import { Reveal, Section, Tag } from "./section";

const coreTools = ["Python", "PyTorch", "OpenAI API", "ChromaDB", "RAGAS", "Pydantic AI", "FastAPI", "Streamlit"];

export function Expertise() {
  return (
    <Section
      id="expertise"
      eyebrow="Skills"
      title="What I build with AI"
      intro="The areas I've built depth in through my master's and projects. I only list what I've actually worked with."
    >
      <div className="grid gap-4 md:grid-cols-2">
        {profile.specializations.map((s, i) => (
          <Reveal key={i} delay={i * 0.06}>
            <article className="h-full rounded-2xl border border-line bg-elevated p-6 sm:p-7">
              <h3 className="text-lg font-semibold">{s.title}</h3>
              <p className="mt-2 leading-relaxed text-muted">{s.description}</p>
              <ul className="mt-5 flex flex-wrap gap-1.5" aria-label="Keywords">
                {s.keywords.map((k, j) => (
                  <li key={j}><Tag>{k}</Tag></li>
                ))}
              </ul>
            </article>
          </Reveal>
        ))}
      </div>

      <Reveal className="mt-10">
        <h3 className="text-sm font-semibold uppercase tracking-[0.14em] text-subtle">Core tools</h3>
        <ul className="mt-4 flex flex-wrap gap-2">
          {coreTools.map((t) => (
            <li key={t} className="rounded-lg bg-accent-soft px-3 py-1.5 text-sm">{t}</li>
          ))}
        </ul>

        <details className="group mt-8 rounded-2xl border border-line">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 font-medium [&::-webkit-details-marker]:hidden">
            See all skills
            <span className="text-subtle transition-transform group-open:rotate-180" aria-hidden>▾</span>
          </summary>
          {profile.skillsNote && <p className="px-5 pb-2 text-sm text-subtle">{profile.skillsNote}</p>}
          <div className="divide-y divide-line border-t border-line">
            {profile.skills.map((group) => (
              <div key={group.group} className="grid gap-3 p-5 sm:grid-cols-[200px_1fr] sm:items-center sm:p-6">
                <h4 className="text-sm font-semibold uppercase tracking-[0.1em] text-subtle">{group.group}</h4>
                <ul className="flex flex-wrap gap-2">
                  {group.items.map((item, j) => (
                    <li key={j} className="rounded-lg bg-accent-soft/60 px-3 py-1.5 text-sm">{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </details>
      </Reveal>
    </Section>
  );
}
