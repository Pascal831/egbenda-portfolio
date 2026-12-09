import { profile, siteUrl, isPlaceholder } from "@/content/profile";

/** schema.org Person data so search engines understand who the site is about. */
export function JsonLd() {
  const sameAs = [profile.contact.github].filter((u) => !isPlaceholder(u));
  const [city, region] = profile.location.split(",").map((s) => s.trim());
  const schools = profile.education
    .filter((e) => !/in progress/i.test(e.degree))
    .map((e) => e.school.split(",")[0].trim());
  const data = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.name,
    jobTitle: profile.title,
    url: `${siteUrl}/`,
    ...(profile.photo ? { image: `${siteUrl}${profile.photo}` } : {}),
    sameAs,
    knowsAbout: profile.specializations.map((s) => s.title),
    homeLocation: { "@type": "Place", address: { "@type": "PostalAddress", addressLocality: city, addressRegion: region, addressCountry: "US" } },
    alumniOf: schools.map((name) => ({ "@type": "CollegeOrUniversity", name })),
    hasCredential: profile.certifications
      .filter((c) => c.href)
      .map((c) => ({
        "@type": "EducationalOccupationalCredential",
        name: c.name,
        credentialCategory: "certificate",
        recognizedBy: { "@type": "Organization", name: c.issuer },
        url: c.href,
      })),
  };
  return (
    <script
      type="application/ld+json"
      // JSON.stringify output with "<" escaped cannot break out of the script tag.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
