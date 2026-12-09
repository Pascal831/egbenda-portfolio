import { profile, type Experience as Job } from "@/content/profile";
import { Reveal, Section, Tag } from "./section";

function Dates({ job }: { job: Job }) {
  return job.start === job.end ? (
    <time>{job.start}</time>
  ) : (
    <>
      <time>{job.start}</time> – <time>{job.end}</time>
    </>
  );
}

function JobBody({ job }: { job: Job }) {
  return (
    <>
      <p className="text-muted">{job.summary}</p>
      <ul className="mt-4 space-y-2.5">
        {job.highlights.map((h, j) => (
          <li key={j} className="flex gap-3">
            <span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-accent" aria-hidden />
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
    </>
  );
}

export function Experience() {
  const [current, ...earlier] = profile.experience;
  return (
    <Section id="experience" eyebrow="Experience" title="An IT foundation, now pointed at AI.">
      {current && (
        <Reveal className="grid gap-4 md:grid-cols-[220px_1fr] md:gap-10">
          <div className="text-subtle">
            <p className="font-mono text-sm"><Dates job={current} /></p>
            <p className="mt-1 text-sm">{current.location}</p>
          </div>
          <div>
            <h3 className="text-xl font-semibold tracking-tight">
              {current.role} <span className="font-normal text-muted">· {current.company}</span>
            </h3>
            <div className="mt-3"><JobBody job={current} /></div>
          </div>
        </Reveal>
      )}

      {earlier.length > 0 && (
        <Reveal className="mt-10">
          <h3 className="text-sm font-semibold uppercase tracking-[0.14em] text-subtle">Earlier roles, Sierra Leone</h3>
          <ul className="mt-4 divide-y divide-line rounded-2xl border border-line">
            {earlier.map((job, i) => (
              <li key={i}>
                <details className="group">
                  <summary className="flex cursor-pointer list-none items-start justify-between gap-4 p-5 [&::-webkit-details-marker]:hidden">
                    <span>
                      <span className="block font-medium">{job.role}</span>
                      <span className="block text-muted">{job.company}</span>
                    </span>
                    <span className="flex shrink-0 items-center gap-3 font-mono text-sm text-subtle">
                      <Dates job={job} />
                      <span className="transition-transform group-open:rotate-180" aria-hidden>▾</span>
                    </span>
                  </summary>
                  <div className="px-5 pb-6"><JobBody job={job} /></div>
                </details>
              </li>
            ))}
          </ul>
        </Reveal>
      )}

      <Reveal className="mt-14">
        <h3 className="text-sm font-semibold uppercase tracking-[0.14em] text-subtle">Education</h3>
        <ul className="mt-4 grid gap-4 md:grid-cols-3">
          {profile.education.map((e, i) => (
            <li key={i} className="rounded-2xl border border-line bg-elevated p-6">
              {(e.start || e.end) && (
                <p className="mb-2 font-mono text-sm text-subtle">{[e.start, e.end].filter(Boolean).join(" – ")}</p>
              )}
              <p className="font-medium">{e.degree}</p>
              <p className="text-muted">{e.school}</p>
              {e.details && <p className="mt-3 text-sm text-subtle">{e.details}</p>}
            </li>
          ))}
        </ul>
      </Reveal>
    </Section>
  );
}
