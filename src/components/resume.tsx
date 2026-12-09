import { profile } from "@/content/profile";
import { Reveal } from "./section";
import { ArrowUpRight, Download } from "./icons";

export function Resume() {
  return (
    <section id="resume" aria-labelledby="resume-title" className="py-12">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <Reveal>
          <div className="relative overflow-hidden rounded-2xl border border-line bg-elevated p-8 sm:p-12">
            <div
              aria-hidden
              className="absolute -right-20 -top-20 size-72 rounded-full opacity-25 blur-3xl"
              style={{ background: "var(--accent)" }}
            />
            <div className="relative flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="text-sm font-medium uppercase tracking-[0.14em] text-accent">Résumé</p>
                <h2 id="resume-title" className="mt-3 font-display text-3xl tracking-tight sm:text-4xl">
                  The résumé, in one file.
                </h2>
                <p className="mt-2 text-sm text-muted">PDF · Updated {profile.resume.updated}</p>
              </div>
              <div className="flex flex-wrap gap-3">
                <a
                  href={profile.resume.href}
                  download
                  className="inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-medium text-accent-fg transition-transform hover:-translate-y-0.5"
                >
                  <Download /> Download PDF
                </a>
                <a
                  href={profile.resume.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-line px-6 py-3 text-sm font-medium hover:border-accent"
                >
                  View in browser <ArrowUpRight />
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
