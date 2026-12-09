import { profile } from "@/content/profile";
import { Reveal, Section } from "./section";
import { ArrowUpRight, Award, Sparkle } from "./icons";
import { SmartLink } from "./smart-link";

export function Credentials() {
  return (
    <Section id="credentials" index="05" eyebrow="Credentials" title="Certifications and recognition.">
      <div className="grid gap-10 lg:grid-cols-2">
        <Reveal>
          <h3 className="flex items-center gap-2 text-sm font-medium text-muted">
            <Award className="text-accent" /> Certifications
          </h3>
          <ul className="mt-5 divide-y divide-line rounded-2xl border border-line">
            {profile.certifications.map((c, i) => (
              <li key={i} className="flex items-center justify-between gap-4 p-5">
                <div>
                  <p className="font-medium">{c.name}</p>
                  <p className="text-sm text-muted">
                    {[c.issuer, c.date].filter(Boolean).join(" · ")}
                  </p>
                </div>
                {c.href && (
                  <SmartLink href={c.href} className="inline-flex shrink-0 items-center gap-1 text-sm text-accent hover:underline">
                    Verify <ArrowUpRight width={14} height={14} />
                  </SmartLink>
                )}
              </li>
            ))}
          </ul>
        </Reveal>
        <Reveal delay={0.08}>
          <h3 className="flex items-center gap-2 text-sm font-medium text-muted">
            <Sparkle className="text-accent" /> Achievements
          </h3>
          <ul className="mt-5 divide-y divide-line rounded-2xl border border-line">
            {profile.achievements.map((a, i) => (
              <li key={i} className="grid grid-cols-[auto_1fr] gap-4 p-5">
                <span className="font-mono text-xs leading-6 text-subtle">{a.date}</span>
                <div>
                  <p className="font-medium">
                    {a.href ? <SmartLink href={a.href} className="hover:text-accent">{a.title}</SmartLink> : a.title}
                  </p>
                  <p className="text-sm text-muted">{a.context}</p>
                </div>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </Section>
  );
}
