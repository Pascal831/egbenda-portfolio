"use client";

import { useState } from "react";
import { profile, isPlaceholder } from "@/content/profile";
import { Reveal, Section } from "./section";
import { ArrowUpRight, Calendar, Check, Copy, Download, GitHub, Mail, MapPin } from "./icons";
import { SmartLink } from "./smart-link";

export function Contact() {
  const { contact } = profile;
  const [copied, setCopied] = useState(false);
  const emailReady = !isPlaceholder(contact.email);

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(contact.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* Clipboard can be blocked; the mailto link still works. */
    }
  }

  const channels: { label: string; detail: string; href?: string; icon: (p: React.SVGProps<SVGSVGElement>) => React.ReactNode }[] = [
    { label: "GitHub", detail: "Code and open source", href: contact.github, icon: GitHub },
    ...(!isPlaceholder(profile.location) ? [{ label: "Based in", detail: profile.location, icon: MapPin }] : []),
    { label: "Résumé", detail: `PDF · Updated ${profile.resume.updated}`, href: profile.resume.href, icon: Download },
    ...(contact.calendar ? [{ label: "Book a call", detail: "30-minute intro", href: contact.calendar, icon: Calendar }] : []),
  ];

  return (
    <Section
      id="contact"
      eyebrow="Contact"
      title={<>Hiring for a junior AI role? <span className="text-accent">Let&apos;s talk.</span></>}
      intro={contact.pitch}
    >
      <div className="grid gap-5 lg:grid-cols-[1.3fr_1fr]">
        <Reveal>
          <div className="flex h-full flex-col justify-between gap-10 rounded-2xl border border-line bg-elevated p-8 sm:p-10">
            <div>
              <p className="flex items-center gap-2 text-sm text-muted">
                <Mail className="text-accent" /> Email is the fastest way to reach me
              </p>
              <p className="mt-4 break-all text-2xl font-medium tracking-tight sm:text-3xl">{contact.email}</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <SmartLink
                href={emailReady ? `mailto:${contact.email}` : undefined}
                className="inline-flex items-center gap-2 rounded-full bg-fg px-6 py-3 text-sm font-medium text-bg transition-transform hover:-translate-y-0.5"
              >
                <Mail /> Send an email
              </SmartLink>
              <button
                type="button"
                onClick={copyEmail}
                disabled={!emailReady}
                className="inline-flex items-center gap-2 rounded-full border border-line px-6 py-3 text-sm font-medium hover:border-accent disabled:cursor-not-allowed disabled:opacity-50"
              >
                {copied ? <Check className="text-accent" /> : <Copy />}
                {copied ? "Copied" : "Copy address"}
              </button>
              <span role="status" aria-live="polite" className="sr-only">
                {copied ? "Email address copied to clipboard" : ""}
              </span>
            </div>
          </div>
        </Reveal>

        <ul className="grid gap-5">
          {channels.map((c, i) => (
            <li key={c.label}>
              <Reveal delay={i * 0.06}>
                {c.href ? (
                  <SmartLink
                    href={c.href}
                    className="group flex items-center justify-between rounded-2xl border border-line bg-elevated p-6 transition-colors hover:border-accent/60"
                  >
                    <ChannelBody {...c} />
                    <ArrowUpRight className="text-subtle transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent" />
                  </SmartLink>
                ) : (
                  <div className="flex items-center rounded-2xl border border-line bg-elevated p-6">
                    <ChannelBody {...c} />
                  </div>
                )}
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </Section>
  );
}

function ChannelBody({ label, detail, icon: Icon }: { label: string; detail: string; icon: (p: React.SVGProps<SVGSVGElement>) => React.ReactNode }) {
  return (
    <span className="flex items-center gap-4">
      <span className="grid size-11 place-items-center rounded-xl bg-accent-soft text-accent">
        <Icon />
      </span>
      <span>
        <span className="block font-medium">{label}</span>
        <span className="block text-sm text-muted">{detail}</span>
      </span>
    </span>
  );
}
