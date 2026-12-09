import { profile } from "@/content/profile";
import { Reveal, Section, Tag } from "./section";

export function Experience() {
  return (
    <Section id="experience" index="04" eyebrow="Experience" title="An IT foundation, now pointed at AI.">
      <ol className="relative">
        {profile.experience.map((job, i) => (
          <li key={i} className="group grid gap-4 border-t border-line py-10 first:border-t-0 first:pt-0 md:grid-cols-[220px_1fr] md:gap-10">
            <Reveal>
              <p className="font-mono text-sm text-subtle">
                {job.start === job.end ? (
                  <time>{job.start}</time>
                ) : (
                  <>
                    <time>{job.start}</time> – <time>{job.end}</time>
                  </>
                )}
              </p>
              <p className="mt-1 text-sm text-subtle">{job.location}</p>
            </Reveal>
            <Reveal delay={0.05}>
              <h3 className="text-xl font-semibold tracking-tight">
                {job.role} <span className="text-muted">· {job.company}</span>
              </h3>
              <p className="mt-3 text-muted">{job.summary}</p>
              <ul className="mt-5 space-y-2.5">
                {job.highlights.map((h, j) => (
                  <li key={j} className="flex gap-3 text-sm">
                    <span className="mt-2 size-1.5 shrink-0 rounded-full bg-accent" aria-hidden />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
              {job.stack.length > 0 && (
                <ul className="mt-5 flex flex-wrap gap-1.5" aria-label="Technologies used">
                  {job.stack.map((s, j) => (
                    <li key={j}><Tag>{s}</Tag></li>
                  ))}
                </ul>
              )}
            </Reveal>
          </li>
        ))}
      </ol>

      <Reveal>
        <h3 className="mt-16 font-mono text-xs uppercase tracking-[0.2em] text-subtle">Education</h3>
        <ul className={`mt-6 grid gap-4 ${profile.education.length % 3 === 0 ? "md:grid-cols-3" : "md:grid-cols-2"}`}>
          {profile.education.map((e, i) => (
            <li key={i} className="rounded-2xl border border-line bg-elevated p-6">
              {(e.start || e.end) && (
                <p className="mb-2 font-mono text-xs text-subtle">
                  {[e.start, e.end].filter(Boolean).join(" – ")}
                </p>
              )}
              <p className="font-medium">{e.degree}</p>
              <p className="text-sm text-muted">{e.school}</p>
              {e.details && <p className="mt-3 text-sm text-subtle">{e.details}</p>}
            </li>
          ))}
        </ul>
      </Reveal>
    </Section>
  );
}
