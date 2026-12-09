import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { profile, siteUrl } from "@/content/profile";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { CaseStudy } from "@/components/case-study";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return profile.projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = profile.projects.find((x) => x.slug === slug);
  if (!p) return {};
  const url = `/work/${p.slug}`;
  return {
    title: p.title,
    description: `${p.tagline}. ${p.metric ? `${p.metric.value} ${p.metric.label}. ` : ""}A case study by ${profile.name}.`,
    alternates: { canonical: url },
    openGraph: { type: "article", url, title: `${p.title} · ${profile.name}`, description: p.tagline },
  };
}

export default async function WorkPage({ params }: Props) {
  const { slug } = await params;
  const i = profile.projects.findIndex((x) => x.slug === slug);
  if (i < 0) notFound();
  const p = profile.projects[i];
  const next = profile.projects[(i + 1) % profile.projects.length];

  const ld = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: p.title,
    description: p.tagline,
    url: `${siteUrl}/work/${p.slug}`,
    author: { "@type": "Person", name: profile.name, url: `${siteUrl}/` },
    keywords: p.technologies.join(", "),
    ...(p.links.repo ? { codeRepository: p.links.repo } : {}),
    ...(p.image ? { image: `${siteUrl}${p.image}` } : {}),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
      <Navbar />
      <main id="main">
        <CaseStudy project={p} next={next} />
      </main>
      <Footer />
    </>
  );
}
