import Image from "next/image";
import { profile } from "@/content/profile";
import { Reveal, Section } from "./section";

export function About() {
  const { about } = profile;
  return (
    <Section id="about" index="01" eyebrow="About" title="From IT systems to intelligent systems.">
      <div className="grid gap-12 lg:grid-cols-[1fr_1.4fr] lg:gap-20">
        <Reveal>
          <div className="relative mx-auto aspect-square w-full max-w-sm overflow-hidden rounded-3xl border border-line bg-elevated lg:mx-0">
            {profile.photo ? (
              <Image
                src={profile.photo}
                alt={`Portrait of ${profile.name}`}
                fill
                sizes="(min-width: 1024px) 384px, 90vw"
                className="object-cover"
                priority={false}
              />
            ) : (
              <div className="grid h-full place-items-center bg-grid">
                <span className="font-mono text-7xl font-medium tracking-tighter text-accent">{profile.initials}</span>
                <span className="absolute bottom-4 left-4 right-4 text-center font-mono text-[11px] text-subtle">
                  [Add a photo: set `photo` in profile.ts]
                </span>
              </div>
            )}
          </div>
          <p className="mt-5 text-center font-mono text-xs text-subtle lg:text-left">{profile.location}</p>
        </Reveal>

        <div>
          <Reveal className="space-y-5 text-lg leading-relaxed text-pretty text-muted">
            {about.paragraphs.map((p, i) => (
              <p key={i} className={i === 0 ? "text-fg" : undefined}>
                {p}
              </p>
            ))}
          </Reveal>

          <Reveal delay={0.1}>
            <h3 className="mt-14 font-mono text-xs uppercase tracking-[0.2em] text-subtle">Journey</h3>
            <ol className="mt-6 grid gap-6 sm:grid-cols-2">
              {about.journey.map((step, i) => (
                <li key={i} className="relative border-l border-line pl-5">
                  <span className="absolute -left-[3.5px] top-1.5 size-[7px] rounded-full bg-accent" aria-hidden />
                  <p className="font-mono text-xs text-accent">{step.year}</p>
                  <p className="mt-1 text-sm text-muted">{step.text}</p>
                </li>
              ))}
            </ol>
          </Reveal>
        </div>
      </div>

      <div className="mt-20 grid gap-4 sm:grid-cols-3">
        {about.principles.map((pr, i) => (
          <Reveal key={i} delay={i * 0.08}>
            <div className="h-full rounded-2xl border border-line bg-elevated p-6">
              <p className="font-mono text-xs text-subtle">0{i + 1}</p>
              <h3 className="mt-3 font-medium">{pr.title}</h3>
              <p className="mt-2 text-sm text-muted">{pr.body}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
