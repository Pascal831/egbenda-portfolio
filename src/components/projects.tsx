"use client";

import { useMemo, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { profile, type Project } from "@/content/profile";
import { cn } from "@/lib/utils";
import { Reveal, Section, Tag } from "./section";
import { ArrowUpRight, GitHub } from "./icons";
import { SmartLink } from "./smart-link";
import { ProjectDialog } from "./project-dialog";

// AI projects get the full card grid; data analysis and statistics projects get a compact list.
const mainProjects = profile.projects.filter((p) => !p.compact);
const compactProjects = profile.projects.filter((p) => p.compact);

export function Projects() {
  const categories = useMemo(
    () => ["All", ...Array.from(new Set(mainProjects.map((p) => p.category)))],
    [],
  );
  const [filter, setFilter] = useState("All");
  const [selected, setSelected] = useState<Project | null>(null);
  const visible = mainProjects.filter((p) => filter === "All" || p.category === filter);
  // Layout: the first featured project spans the full width; the rest fill a grid. Use three
  // columns only when they fill whole rows; otherwise let a final odd card span the row.
  // A wide first card only when it helps the grid end evenly.
  const hasWide = visible.length > 2 && Boolean(visible[0]?.featured) && visible.length % 3 !== 0;
  const rest = visible.length - (hasWide ? 1 : 0);
  const threeCols = rest % 3 === 0;
  const spanLast = !threeCols && rest % 2 === 1 && rest > 1;

  return (
    <Section
      id="projects"
      index="03"
      eyebrow="Selected work"
      title="AI projects, told as problems solved."
      intro="Built during my master's in AI and my Udacity Nanodegrees in generative AI, deep learning and machine learning. Each case study covers the problem, the approach, the stack and the result. Open a card for the full write-up."
    >
      {categories.length > 2 && (
        <div role="group" aria-label="Filter projects by category" className="mb-8 flex flex-wrap gap-2">
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setFilter(c)}
              aria-pressed={filter === c}
              className={cn(
                "rounded-full border px-4 py-1.5 text-sm transition-colors",
                filter === c ? "border-fg bg-fg text-bg" : "border-line text-muted hover:border-accent hover:text-fg",
              )}
            >
              {c}
            </button>
          ))}
        </div>
      )}

      <motion.ul
        layout
        className={cn(
          "grid gap-5 md:grid-cols-2",
          // Three columns only when the cards below the wide one fill whole rows.
          threeCols && "lg:grid-cols-3",
        )}
      >
        <AnimatePresence mode="popLayout">
          {visible.map((p, i) => (
            <motion.li
              key={p.slug}
              layout
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.35 }}
              className={cn(
                hasWide && i === 0 && "md:col-span-2 lg:col-span-full",
                spanLast && i === visible.length - 1 && "md:col-span-2",
              )}
            >
              <ProjectCard project={p} wide={hasWide && i === 0} onOpen={() => setSelected(p)} />
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>

      {compactProjects.length > 0 && (
        <div className="mt-20">
          <Reveal>
            <h3 className="text-xl font-semibold tracking-tight">Data analysis &amp; statistics</h3>
            <p className="mt-2 max-w-2xl text-sm text-muted">
              The foundation under the AI work: wrangling messy data, testing hypotheses and explaining results. Open any row for the case study.
            </p>
          </Reveal>
          <ul className="mt-8 grid gap-3 md:grid-cols-2">
            {compactProjects.map((p, i) => (
              <li
                key={p.slug}
                className={cn(compactProjects.length % 2 === 1 && i === compactProjects.length - 1 && "md:col-span-2")}
              >
                <Reveal delay={Math.min(i, 4) * 0.04} className="h-full">
                  <CompactCard project={p} onOpen={() => setSelected(p)} />
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      )}

      <ProjectDialog project={selected} onClose={() => setSelected(null)} />
    </Section>
  );
}

function ProjectCard({ project: p, wide, onOpen }: { project: Project; wide: boolean; onOpen: () => void }) {
  const ref = useRef<HTMLElement>(null);

  // Track the pointer so the spotlight follows it.
  function onPointerMove(e: React.PointerEvent) {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - r.left}px`);
    el.style.setProperty("--my", `${e.clientY - r.top}px`);
  }

  return (
    <Reveal className="h-full">
      <article
        ref={ref}
        onPointerMove={onPointerMove}
        className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-elevated transition-[border-color,transform] duration-300 hover:-translate-y-1 hover:border-accent/50"
      >
        <div className="spotlight pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100" aria-hidden />

        <div className={cn("relative grid flex-1", wide && "lg:grid-cols-[1.1fr_1fr]")}>
          <ProjectVisual project={p} wide={wide} />

          <div className="relative flex flex-col p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
              <Tag className="whitespace-nowrap text-accent">{p.category}</Tag>
              {p.metric && (
                <p className="text-right">
                  <span className="font-mono text-lg font-medium">{p.metric.value}</span>
                  <span className="ml-1.5 text-xs text-subtle">{p.metric.label}</span>
                </p>
              )}
            </div>
            <h3 className="mt-5 text-xl font-semibold tracking-tight sm:text-2xl">
              {/* The whole card is clickable via this button's stretched hit area. */}
              <button
                type="button"
                onClick={onOpen}
                className="text-left after:absolute after:inset-0 after:content-[''] focus-visible:outline-none"
                aria-haspopup="dialog"
              >
                {p.title}
              </button>
            </h3>
            <p className="mt-2 text-muted">{p.tagline}</p>
            {(p.context || p.date) && (
              <p className="mt-3 font-mono text-xs text-subtle">
                {[p.context, p.date].filter(Boolean).join(" · ")}
              </p>
            )}
            <p className="mt-4 line-clamp-3 text-sm text-subtle">{p.problem}</p>

            <ul className="mt-6 flex flex-wrap gap-1.5" aria-label="Technologies">
              {p.technologies.map((t, i) => (
                <li key={i}><Tag>{t}</Tag></li>
              ))}
            </ul>

            <div className="relative z-10 mt-auto flex items-center gap-4 pt-8 text-sm">
              <span className="inline-flex items-center gap-1.5 font-medium text-fg group-has-[button:focus-visible]:text-accent">
                Read case study <ArrowUpRight className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </span>
              {p.links.repo && (
                <SmartLink href={p.links.repo} className="ml-auto inline-flex items-center gap-1.5 text-muted hover:text-fg">
                  <GitHub width={16} height={16} /> Code
                </SmartLink>
              )}
            </div>
          </div>
        </div>
        {/* Visible focus ring for the stretched button. */}
        <span className="pointer-events-none absolute inset-0 rounded-3xl ring-2 ring-accent ring-offset-0 opacity-0 group-has-[button:focus-visible]:opacity-100" aria-hidden />
      </article>
    </Reveal>
  );
}

/** Project screenshot if provided, otherwise a generated abstract visual. */
function ProjectVisual({ project: p, wide }: { project: Project; wide: boolean }) {
  if (!wide && !p.image) return null;
  return (
    <div className="relative min-h-56 overflow-hidden border-b border-line lg:border-b-0 lg:border-r">
      {p.image ? (
        <Image src={p.image} alt={`Screenshot of ${p.title}`} fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
      ) : (
        <div className="bg-grid absolute inset-0" aria-hidden>
          <svg viewBox="0 0 400 260" className="absolute inset-0 h-full w-full text-accent" preserveAspectRatio="xMidYMid slice">
            {[0, 1, 2, 3].map((layer) =>
              [0, 1, 2, 3, 4].slice(0, layer === 3 ? 2 : 5 - (layer % 2)).map((n, _, arr) => {
                const x = 70 + layer * 85;
                const y = 130 + (n - (arr.length - 1) / 2) * 42;
                return (
                  <g key={`${layer}-${n}`}>
                    {layer < 3 &&
                      [0, 1, 2, 3, 4].slice(0, layer + 1 === 3 ? 2 : 5 - ((layer + 1) % 2)).map((m, __, next) => (
                        <line
                          key={m}
                          x1={x}
                          y1={y}
                          x2={x + 85}
                          y2={130 + (m - (next.length - 1) / 2) * 42}
                          stroke="currentColor"
                          strokeOpacity="0.18"
                        />
                      ))}
                    <circle cx={x} cy={y} r="5" fill="currentColor" fillOpacity={0.35 + layer * 0.15} />
                  </g>
                );
              }),
            )}
          </svg>
        </div>
      )}
    </div>
  );
}

function CompactCard({ project: p, onOpen }: { project: Project; onOpen: () => void }) {
  return (
    <article className="group relative flex h-full items-start gap-5 rounded-2xl border border-line bg-elevated p-5 transition-colors hover:border-accent/50 has-[button:focus-visible]:ring-2 has-[button:focus-visible]:ring-accent">
      <div className="min-w-0 flex-1">
        <p className="font-mono text-[11px] text-subtle">{p.category}</p>
        <h4 className="mt-1 font-medium">
          <button
            type="button"
            onClick={onOpen}
            aria-haspopup="dialog"
            className="text-left after:absolute after:inset-0 after:rounded-2xl after:content-[''] focus-visible:outline-none"
          >
            {p.title}
          </button>
        </h4>
        <p className="mt-1 text-sm text-muted">{p.tagline}</p>
        {p.metric && (
          <p className="mt-2 text-xs text-subtle sm:hidden">
            <span className="font-mono text-sm font-medium text-fg">{p.metric.value}</span> {p.metric.label}
          </p>
        )}
      </div>
      {p.metric && (
        <p className="hidden shrink-0 text-right sm:block">
          <span className="block font-mono text-base font-medium whitespace-nowrap">{p.metric.value}</span>
          <span className="block max-w-28 text-[11px] leading-tight text-subtle">{p.metric.label}</span>
        </p>
      )}
      <ArrowUpRight className="mt-1 hidden shrink-0 sm:block text-subtle transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent" />
    </article>
  );
}
