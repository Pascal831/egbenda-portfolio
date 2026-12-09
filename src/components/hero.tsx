import Image from "next/image";
import Link from "next/link";
import { profile } from "@/content/profile";
import { ArrowRight, Download, Mail } from "./icons";

export function Hero() {
  const { hero } = profile;
  const highlights = hero.highlights
    .map((h) => ({ ...h, project: profile.projects.find((p) => p.slug === h.slug) }))
    .filter((h) => h.project);

  return (
    <section id="top" aria-labelledby="hero-title" className="relative isolate overflow-hidden pt-28 pb-16 sm:pt-40 sm:pb-24">
      <div className="bg-grid absolute inset-0 -z-20" aria-hidden />
      <div
        aria-hidden
        className="absolute -top-40 right-[-10%] -z-10 size-[520px] rounded-full opacity-20 blur-3xl"
        style={{ background: "radial-gradient(circle, var(--accent), transparent 65%)" }}
      />

      <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 sm:px-8 lg:grid-cols-[7fr_5fr] lg:gap-16">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-line bg-elevated/70 px-3 py-1.5 text-sm text-muted backdrop-blur">
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-signal opacity-60 motion-reduce:hidden" />
              <span className="relative inline-flex size-2 rounded-full bg-signal" />
            </span>
            {profile.availability}
          </p>

          <div className="mt-7 flex items-center gap-4">
            {profile.photo && (
              <Image
                src={profile.photo}
                alt=""
                width={56}
                height={56}
                priority
                className="size-14 shrink-0 rounded-full border border-line object-cover ring-4 ring-accent/15 lg:hidden"
              />
            )}
            <div>
              <h1 id="hero-title" className="font-display text-[2.625rem] leading-none tracking-tight sm:text-6xl lg:text-7xl">
                {profile.name}
              </h1>
              <p className="mt-2 text-sm font-medium text-accent sm:text-base">{hero.eyebrow}</p>
            </div>
          </div>

          <p className="mt-8 max-w-2xl font-display text-[1.75rem] leading-[1.15] tracking-tight text-balance sm:text-4xl">
            {hero.headline}
          </p>

          <p className="mt-5 max-w-2xl text-lg text-pretty text-muted">{hero.intro}</p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href="/#work"
              className="group inline-flex h-12 items-center gap-2 rounded-full bg-fg px-6 text-sm font-medium text-bg transition-transform hover:-translate-y-0.5"
            >
              View selected work
              <ArrowRight className="transition-transform group-hover:translate-x-0.5" />
            </Link>
            <a
              href={`mailto:${profile.contact.email}`}
              className="inline-flex h-12 items-center gap-2 rounded-full border border-line bg-elevated/60 px-6 text-sm font-medium transition-colors hover:border-accent"
            >
              <Mail /> Email me
            </a>
            <a
              href={profile.resume.href}
              download
              className="inline-flex h-12 items-center gap-2 px-3 text-sm text-muted transition-colors hover:text-fg"
            >
              <Download /> Résumé (PDF)
            </a>
          </div>
        </div>

        {profile.photo && (
          <div className="relative mx-auto hidden aspect-[4/5] w-full max-w-[320px] overflow-hidden rounded-2xl border border-line bg-elevated lg:block">
            <Image
              src={profile.photo}
              alt={`Portrait of ${profile.name}`}
              fill
              priority
              sizes="320px"
              className="object-cover"
            />
          </div>
        )}

        {highlights.length > 0 && (
          <ul className="grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-3 lg:col-span-2">
            {highlights.map((h) => (
              <li key={h.slug} className="bg-bg/90 backdrop-blur">
                <Link href={`/work/${h.slug}`} className="group block h-full p-5 transition-colors hover:bg-elevated">
                  <span className="block font-mono text-2xl font-medium tracking-tight">{h.value}</span>
                  <span className="mt-1 block text-sm text-muted">{h.label}</span>
                  <span className="mt-3 inline-flex items-center gap-1 text-sm text-subtle group-hover:text-accent">
                    {h.project!.title}
                    <ArrowRight width={14} height={14} className="transition-transform group-hover:translate-x-0.5" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
