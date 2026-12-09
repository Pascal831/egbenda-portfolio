import Image from "next/image";
import Link from "next/link";
import { profile, type Project } from "@/content/profile";
import { Tag } from "./section";
import { ArrowRight, ArrowUpRight, GitHub, Mail } from "./icons";
import { SmartLink } from "./smart-link";

/** A full case study page: problem, approach, results, stack and links. */
export function CaseStudy({ project: p, next }: { project: Project; next?: Project }) {
  return (
    <article className="mx-auto max-w-3xl px-5 pt-28 pb-24 sm:px-8 sm:pt-36">
      <nav aria-label="Breadcrumb" className="text-sm text-subtle">
        <ol className="flex flex-wrap items-center gap-2">
          <li><Link href="/work" className="hover:text-fg">Work</Link></li>
          <li aria-hidden>/</li>
          <li aria-current="page" className="text-muted">{p.title}</li>
        </ol>
      </nav>

      <Tag className="mt-8 text-accent">{p.category}</Tag>
      <h1 className="mt-4 font-display text-4xl leading-[1.08] tracking-tight text-balance sm:text-6xl">{p.title}</h1>
      <p className="mt-4 text-lg text-pretty text-muted sm:text-xl">{p.tagline}</p>
      {(p.context || p.date) && (
        <p className="mt-3 text-sm text-subtle">{[p.context, p.date].filter(Boolean).join(" · ")}</p>
      )}

      {p.metric && (
        <p className="mt-8 inline-flex flex-wrap items-baseline gap-x-3 gap-y-1 rounded-2xl bg-accent-soft px-5 py-4">
          <span className="font-mono text-2xl font-medium sm:text-3xl">{p.metric.value}</span>
          <span className="text-muted">{p.metric.label}</span>
        </p>
      )}

      {p.image && (
        <div className="relative mt-10 aspect-[16/10] overflow-hidden rounded-2xl border border-line bg-elevated">
          <Image
            src={p.image}
            alt={p.imageAlt ?? `Screenshot of ${p.title}`}
            fill
            priority
            sizes="(min-width: 768px) 720px, 100vw"
            className="object-cover object-left-top"
          />
        </div>
      )}

      <Block label="Problem">
        <p>{p.problem}</p>
      </Block>
      <Block label="Approach">
        <ol className="space-y-4">
          {p.methodology.map((m, i) => (
            <li key={i} className="flex gap-4">
              <span className="font-mono text-sm leading-7 text-accent">{String(i + 1).padStart(2, "0")}</span>
              <span>{m}</span>
            </li>
          ))}
        </ol>
      </Block>
      <Block label="Results">
        <ul className="space-y-3">
          {p.outcomes.map((o, i) => (
            <li key={i} className="flex gap-3">
              <span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-accent" aria-hidden />
              <span>{o}</span>
            </li>
          ))}
        </ul>
      </Block>
      <Block label="Stack">
        <ul className="flex flex-wrap gap-1.5">
          {p.technologies.map((t, i) => (
            <li key={i}><Tag>{t}</Tag></li>
          ))}
        </ul>
      </Block>

      <div className="mt-12 flex flex-wrap gap-3 border-t border-line pt-8 text-sm">
        {p.links.repo && (
          <SmartLink href={p.links.repo} className="inline-flex items-center gap-2 rounded-full bg-fg px-6 py-3 font-medium text-bg">
            <GitHub width={16} height={16} /> View the code
          </SmartLink>
        )}
        {p.links.demo && (
          <SmartLink href={p.links.demo} className="inline-flex items-center gap-2 rounded-full border border-line px-6 py-3 font-medium hover:border-accent">
            Live demo <ArrowUpRight width={16} height={16} />
          </SmartLink>
        )}
        {p.links.paper && (
          <SmartLink href={p.links.paper} className="inline-flex items-center gap-2 rounded-full border border-line px-6 py-3 font-medium hover:border-accent">
            Write-up <ArrowUpRight width={16} height={16} />
          </SmartLink>
        )}
        <a
          href={`mailto:${profile.contact.email}?subject=${encodeURIComponent(`About your ${p.title} project`)}`}
          className="inline-flex items-center gap-2 rounded-full border border-line px-6 py-3 font-medium hover:border-accent"
        >
          <Mail /> Email me about this project
        </a>
      </div>

      {next && (
        <Link
          href={`/work/${next.slug}`}
          className="group mt-16 flex items-center justify-between gap-6 rounded-2xl border border-line bg-elevated p-6 hover:border-accent/60"
        >
          <span>
            <span className="block text-sm text-subtle">Next project</span>
            <span className="mt-1 block text-lg font-medium">{next.title}</span>
          </span>
          <ArrowRight className="shrink-0 transition-transform group-hover:translate-x-1" />
        </Link>
      )}
    </article>
  );
}

function Block({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <section className="mt-12">
      <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-subtle">{label}</h2>
      <div className="mt-4 text-lg leading-relaxed text-pretty text-muted">{children}</div>
    </section>
  );
}
