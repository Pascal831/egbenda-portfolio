"use client";

import { useEffect, useRef } from "react";
import type { Project } from "@/content/profile";
import { Tag } from "./section";
import { ArrowUpRight, Close, GitHub } from "./icons";
import { SmartLink } from "./smart-link";

/**
 * Case-study modal built on the native <dialog> element, which gives focus
 * trapping, Escape-to-close and focus return to the trigger for free.
 */
export function ProjectDialog({ project, onClose }: { project: Project | null; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (project && !d.open) d.showModal();
    if (!project && d.open) d.close();
  }, [project]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      aria-labelledby="project-dialog-title"
      className="m-auto max-h-[90dvh] w-[min(760px,calc(100vw-2rem))] overflow-y-auto rounded-3xl border border-line bg-elevated p-0 text-fg shadow-2xl open:animate-[dialog-in_.3s_cubic-bezier(.22,1,.36,1)]"
    >
      <style>{`@keyframes dialog-in{from{opacity:0;transform:translateY(12px) scale(.98)}to{opacity:1;transform:none}}`}</style>
      {project && (
        <article className="p-6 sm:p-10">
          <div className="flex items-start justify-between gap-6">
            <div>
              <Tag className="text-accent">{project.category}</Tag>
              <h2 id="project-dialog-title" className="mt-4 text-2xl font-semibold tracking-tight sm:text-3xl">
                {project.title}
              </h2>
              <p className="mt-2 text-muted">{project.tagline}</p>
              {(project.context || project.date) && (
                <p className="mt-2 font-mono text-xs text-subtle">
                  {[project.context, project.date].filter(Boolean).join(" · ")}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close case study"
              className="grid size-9 shrink-0 place-items-center rounded-full border border-line text-muted hover:border-accent hover:text-fg"
            >
              <Close />
            </button>
          </div>

          {project.metric && (
            <p className="mt-8 inline-flex items-baseline gap-2 rounded-2xl bg-accent-soft px-5 py-3">
              <span className="font-mono text-2xl font-medium">{project.metric.value}</span>
              <span className="text-sm text-muted">{project.metric.label}</span>
            </p>
          )}

          <Block label="Problem">
            <p>{project.problem}</p>
          </Block>
          <Block label="Approach">
            <ol className="space-y-3">
              {project.methodology.map((m, i) => (
                <li key={i} className="flex gap-4">
                  <span className="font-mono text-xs leading-6 text-accent">{String(i + 1).padStart(2, "0")}</span>
                  <span>{m}</span>
                </li>
              ))}
            </ol>
          </Block>
          <Block label="Stack">
            <ul className="flex flex-wrap gap-1.5">
              {project.technologies.map((t, i) => (
                <li key={i}><Tag>{t}</Tag></li>
              ))}
            </ul>
          </Block>
          <Block label="Outcomes">
            <ul className="space-y-2">
              {project.outcomes.map((o, i) => (
                <li key={i} className="flex gap-3">
                  <span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-accent" aria-hidden />
                  <span>{o}</span>
                </li>
              ))}
            </ul>
          </Block>

          {(project.links.repo || project.links.demo || project.links.paper) && (
          <div className="mt-10 flex flex-wrap gap-3 border-t border-line pt-6 text-sm">
            {project.links.repo && (
              <SmartLink href={project.links.repo} className="inline-flex items-center gap-2 rounded-full bg-fg px-5 py-2.5 font-medium text-bg">
                <GitHub width={16} height={16} /> Repository
              </SmartLink>
            )}
            {project.links.demo && (
              <SmartLink href={project.links.demo} className="inline-flex items-center gap-2 rounded-full border border-line px-5 py-2.5 font-medium hover:border-accent">
                Live demo <ArrowUpRight width={16} height={16} />
              </SmartLink>
            )}
            {project.links.paper && (
              <SmartLink href={project.links.paper} className="inline-flex items-center gap-2 rounded-full border border-line px-5 py-2.5 font-medium hover:border-accent">
                Write-up <ArrowUpRight width={16} height={16} />
              </SmartLink>
            )}
          </div>
          )}
        </article>
      )}
    </dialog>
  );
}

function Block({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <section className="mt-8 grid gap-3 sm:grid-cols-[120px_1fr] sm:gap-6">
      <h3 className="font-mono text-xs uppercase tracking-[0.16em] text-subtle sm:pt-1">{label}</h3>
      <div className="text-pretty text-muted">{children}</div>
    </section>
  );
}
