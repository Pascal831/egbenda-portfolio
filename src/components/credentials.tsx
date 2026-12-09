import { profile, type Credential } from "@/content/profile";
import { Reveal, Section } from "./section";
import { ArrowUpRight, Award, Sparkle } from "./icons";
import { SmartLink } from "./smart-link";

function CertList({ title, items }: { title: string; items: Credential[] }) {
  return (
    <>
      <h3 className="flex items-center gap-2 text-sm font-medium text-muted">
        <Award className="text-accent" /> {title}
      </h3>
      <ul className="mt-5 divide-y divide-line rounded-2xl border border-line">
        {items.map((c, i) => (
          <li key={i} className="flex items-center justify-between gap-4 p-5">
            <div>
              <p className="font-medium">{c.name}</p>
              <p className="text-sm text-muted">{[c.issuer, c.date].filter(Boolean).join(" · ")}</p>
            </div>
            {c.href && (
              <SmartLink href={c.href} className="inline-flex shrink-0 items-center gap-1 text-sm text-accent hover:underline">
                Verify <ArrowUpRight width={14} height={14} />
              </SmartLink>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}

export function Credentials() {
  const { certifications, achievements } = profile;
  const hasAchievements = achievements.length > 0;
  // Without achievements, split certifications into their two tracks so both columns are used.
  const groups = hasAchievements
    ? [{ title: "Certifications", items: certifications }]
    : (["AI & data", "IT & cloud"] as const)
        .map((track) => ({ title: track, items: certifications.filter((c) => c.track === track) }))
        .filter((g) => g.items.length > 0);

  return (
    <Section
      id="credentials"
      index="05"
      eyebrow="Credentials"
      title={hasAchievements ? "Certifications and recognition." : "Certified in AI and in IT."}
    >
      <div className="grid items-start gap-10 lg:grid-cols-2">
        {groups.map((g, i) => (
          <Reveal key={g.title} delay={i * 0.08}>
            <CertList title={g.title} items={g.items} />
          </Reveal>
        ))}
        {hasAchievements && (
          <Reveal delay={0.08}>
            <h3 className="flex items-center gap-2 text-sm font-medium text-muted">
              <Sparkle className="text-accent" /> Achievements
            </h3>
            <ul className="mt-5 divide-y divide-line rounded-2xl border border-line">
              {achievements.map((a, i) => (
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
        )}
      </div>
    </Section>
  );
}
