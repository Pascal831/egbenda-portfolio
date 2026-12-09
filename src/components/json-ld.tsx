import { profile, siteUrl, isPlaceholder } from "@/content/profile";

/** schema.org Person data so search engines understand who the site is about. */
export function JsonLd() {
  const sameAs = [profile.contact.linkedin, profile.contact.github].filter((u) => !isPlaceholder(u));
  const data = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.name,
    jobTitle: profile.title,
    url: siteUrl,
    ...(profile.photo ? { image: `${siteUrl}${profile.photo}` } : {}),
    sameAs,
    knowsAbout: profile.specializations.map((s) => s.title),
  };
  return (
    <script
      type="application/ld+json"
      // JSON.stringify output with "<" escaped cannot break out of the script tag.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
