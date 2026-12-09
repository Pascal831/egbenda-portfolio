"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { profile } from "@/content/profile";
import { NeuralField } from "./neural-field";
import { ArrowRight, Download } from "./icons";

const ease = [0.22, 1, 0.36, 1] as const;
const item = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease } },
};

export function Hero() {
  const highlights = profile.projects
    .filter((p) => p.metric && !p.compact)
    .slice(0, 3)
    .map((p) => ({ ...p.metric!, source: p.title }));

  return (
    <section id="top" aria-labelledby="hero-title" className="relative isolate overflow-hidden pt-32 pb-20 sm:pt-40 sm:pb-28">
      <div className="bg-grid absolute inset-0 -z-20" aria-hidden />
      <NeuralField className="absolute inset-0 -z-10 h-full w-full opacity-70" />
      <div
        aria-hidden
        className="absolute -top-40 right-[-10%] -z-10 size-[520px] rounded-full opacity-30 blur-3xl"
        style={{ background: "radial-gradient(circle, var(--accent), transparent 65%)" }}
      />

      <motion.div
        className="mx-auto max-w-6xl px-5 sm:px-8"
        initial="hidden"
        animate="show"
        transition={{ staggerChildren: 0.09 }}
      >
        <motion.p
          variants={item}
          className="inline-flex items-center gap-2 rounded-full border border-line bg-elevated/70 px-3 py-1.5 font-mono text-xs text-muted backdrop-blur"
        >
          <span className="relative flex size-2">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-accent opacity-60 motion-reduce:hidden" />
            <span className="relative inline-flex size-2 rounded-full bg-accent" />
          </span>
          {profile.availability}
        </motion.p>

        <motion.div variants={item} className="mt-8 flex items-center gap-4">
          {profile.photo && (
            <Image
              src={profile.photo}
              alt=""
              width={56}
              height={56}
              priority
              className="size-14 shrink-0 rounded-full border border-line object-cover ring-4 ring-accent/15"
            />
          )}
          <div>
            <p className="font-medium">{profile.name}</p>
            <p className="mt-0.5 font-mono text-sm text-accent">{profile.hero.eyebrow}</p>
          </div>
        </motion.div>

        <motion.h1
          id="hero-title"
          variants={item}
          className="mt-4 max-w-4xl text-4xl font-semibold tracking-tight text-balance sm:text-6xl lg:text-7xl lg:leading-[1.02]"
        >
          <span className="sr-only">{profile.name}, {profile.title}. </span>
          <span className="text-gradient">{profile.hero.headline}</span>
        </motion.h1>

        <motion.p variants={item} className="mt-6 max-w-2xl text-lg text-pretty text-muted sm:text-xl">
          {profile.hero.intro}
        </motion.p>

        <motion.div variants={item} className="mt-10 flex flex-wrap items-center gap-3">
          <a
            href="#projects"
            className="group inline-flex items-center gap-2 rounded-full bg-fg px-6 py-3 text-sm font-medium text-bg transition-transform hover:-translate-y-0.5"
          >
            View selected work
            <ArrowRight className="transition-transform group-hover:translate-x-0.5" />
          </a>
          <a
            href="#contact"
            className="inline-flex items-center gap-2 rounded-full border border-line bg-elevated/60 px-6 py-3 text-sm font-medium backdrop-blur transition-colors hover:border-accent"
          >
            Get in touch
          </a>
          <a
            href={profile.resume.href}
            download
            className="inline-flex items-center gap-2 px-3 py-3 text-sm text-muted transition-colors hover:text-fg"
          >
            <Download /> Résumé (PDF)
          </a>
        </motion.div>

        {highlights.length > 0 && (
          <motion.dl variants={item} className="mt-16 grid max-w-3xl grid-cols-1 gap-px overflow-hidden rounded-2xl border border-line bg-line sm:auto-cols-fr sm:grid-flow-col">
            {highlights.map((h) => (
              <div key={h.source} className="bg-bg/85 p-5 backdrop-blur">
                <dt className="sr-only">{h.label}</dt>
                <dd className="font-mono text-2xl font-medium tracking-tight">{h.value}</dd>
                <dd className="mt-1 text-sm text-muted">{h.label}</dd>
                <dd className="mt-3 truncate text-xs text-subtle">{h.source}</dd>
              </div>
            ))}
          </motion.dl>
        )}
      </motion.div>
    </section>
  );
}
