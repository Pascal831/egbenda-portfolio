"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { profile, featuredSlugs, projectGroups, type Project } from "@/content/profile";
import { cn } from "@/lib/utils";
import { Reveal, Section, Tag } from "./section";
import { ArrowRight, ArrowUpRight, GitHub } from "./icons";
import { SmartLink } from "./smart-link";

const mainProjects = profile.projects.filter((p) => !p.compact);
const compactProjects = profile.projects.filter((p) => p.compact);
export const projectCount = profile.projects.length;

/** Home page: three featured case studies and a link to the full list. */
export function FeaturedWork() {
  const featured = featuredSlugs
    .map((s) => profile.projects.find((p) => p.slug === s))
    .filter((p): p is Project => Boolean(p));
  const [first, ...rest] = featured;

  return (
    <Section
      id="work"
      index="01"
      eyebrow="Selected work"
      title="AI projects, told as problems solved."
      intro="Three projects to start with, then the full set. Each one covers the problem, approach, stack and measured result, with code."
    >
      <ul className="grid gap-5 md:grid-cols-2">
        {first && (
          <li className="md:col-span-2">
            <ProjectCard project={first} wide />
          </li>
        )}
        {rest.map((p) => (
          <li key={p.slug}>
            <ProjectCard project={p} />
          </li>
        ))}
      </ul>
      <Reveal className="mt-10">
        <Link
          href="/work"
          className="group inline-flex items-center gap-2 rounded-full border border-line px-6 py-3 text-sm font-medium transition-colors hover:border-accent"
        >
          See all {projectCount} projects
          <ArrowRight className="transition-transform group-hover:translate-x-0.5" />
        </Link>
      </Reveal>
    </Section>
  );
}

/** /work: every AI project with a few filters, then the data and statistics projects. */
export function WorkGrid() {
  const groups = ["All", ...Object.keys(projectGroups)];
  const [filter, setFilter] = useState("All");
  const visible = mainProjects.filter((p) => filter === "All" || projectGroups[filter]?.includes(p.slug));

  return (
    <>
      <div role="group" aria-label="Filter projects" className="mb-8 flex flex-wrap gap-2">
        {groups.map((g) => (
          <button
            key={g}
            type="button"
            onClick={() => setFilter(g)}
            aria-pressed={filter === g}
            className={cn(
              "rounded-full border px-4 py-2 text-sm transition-colors",
              filter === g ? "border-fg bg-fg text-bg" : "border-line text-muted hover:border-accent hover:text-fg",
            )}
          >
            {g}
          </button>
        ))}
      </div>
      <h2 className="sr-only">AI projects</h2>
      <p className="sr-only" role="status" aria-live="polite">
        Showing {visible.length} projects
      </p>
      <ul className={cn("grid gap-5 md:grid-cols-2", visible.length % 3 === 0 && "lg:grid-cols-3")}>
        {visible.map((p) => (
          <li key={p.slug}>
            <ProjectCard project={p} />
          </li>
        ))}
      </ul>

      {compactProjects.length > 0 && (
        <div className="mt-20">
          <h2 className="font-display text-3xl tracking-tight sm:text-4xl">Data analysis &amp; statistics</h2>
          <p className="mt-3 max-w-2xl text-muted">
            The foundation under the AI work: wrangling messy data, testing hypotheses and explaining results.
          </p>
          <ul className="mt-8 grid gap-3 md:grid-cols-2">
            {compactProjects.map((p) => (
              <li key={p.slug}>
                <CompactCard project={p} />
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
}

export function ProjectCard({ project: p, wide = false }: { project: Project; wide?: boolean }) {
  return (
    <Reveal className="h-full">
      <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-elevated transition-colors duration-300 hover:border-accent/60 has-[a.card-link:focus-visible]:ring-2 has-[a.card-link:focus-visible]:ring-accent">
        <div className={cn("relative grid flex-1", wide && p.image && "lg:grid-cols-[1.15fr_1fr]")}>
          {p.image && (
            <div className="relative aspect-[16/10] overflow-hidden border-b border-line bg-bg lg:aspect-auto lg:min-h-80 lg:border-b-0 lg:border-r">
              <Image
                src={p.image}
                alt={p.imageAlt ?? `Screenshot of ${p.title}`}
                fill
                sizes={wide ? "(min-width: 1024px) 600px, 100vw" : "(min-width: 768px) 50vw, 100vw"}
                className="object-cover object-left-top"
              />
            </div>
          )}

          <div className="relative flex flex-col p-6 sm:p-8">
            <Tag className="self-start text-accent">{p.category}</Tag>
            <h3 className="mt-4 text-xl font-semibold tracking-tight sm:text-2xl">
              {/* The whole card is clickable through this link's stretched hit area. */}
              <Link
                href={`/work/${p.slug}`}
                className="card-link after:absolute after:inset-0 after:content-[''] focus-visible:outline-none"
              >
                {p.title}
              </Link>
            </h3>
            <p className="mt-2 text-muted">{p.tagline}</p>
            {p.metric && (
              <p className="mt-5 flex flex-wrap items-baseline gap-x-2">
                <span className="font-mono text-xl font-medium">{p.metric.value}</span>
                <span className="text-sm text-subtle">{p.metric.label}</span>
              </p>
            )}

            <ul className="mt-6 flex flex-wrap gap-1.5" aria-label="Technologies">
              {p.technologies.slice(0, 4).map((t, i) => (
                <li key={i}><Tag>{t}</Tag></li>
              ))}
            </ul>

            <div className="mt-auto flex items-center gap-4 pt-8 text-sm">
              <span className="inline-flex items-center gap-1.5 font-medium text-fg" aria-hidden>
                Read case study <ArrowUpRight className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </span>
              {p.links.repo && (
                <SmartLink href={p.links.repo} className="relative z-10 ml-auto inline-flex items-center gap-1.5 text-muted hover:text-fg">
                  <GitHub width={16} height={16} /> Code
                </SmartLink>
              )}
            </div>
          </div>
        </div>
      </article>
    </Reveal>
  );
}

function CompactCard({ project: p }: { project: Project }) {
  return (
    <article className="group relative flex h-full items-start gap-5 rounded-2xl border border-line bg-elevated p-5 transition-colors hover:border-accent/60 has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-accent">
      <div className="min-w-0 flex-1">
        <p className="text-sm text-subtle">{p.category}</p>
        <h3 className="mt-1 font-medium">
          <Link href={`/work/${p.slug}`} className="after:absolute after:inset-0 after:rounded-2xl after:content-[''] focus-visible:outline-none">
            {p.title}
          </Link>
        </h3>
        <p className="mt-1 text-sm text-muted">{p.tagline}</p>
        {p.metric && (
          <p className="mt-2 text-sm text-subtle">
            <span className="font-mono font-medium text-fg">{p.metric.value}</span> {p.metric.label}
          </p>
        )}
      </div>
      <ArrowUpRight className="mt-1 hidden shrink-0 text-subtle transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent sm:block" />
    </article>
  );
}
