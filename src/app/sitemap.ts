import type { MetadataRoute } from "next";
import { profile, siteUrl, contentUpdated } from "@/content/profile";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  // A fixed content date (not the build time), so the date only changes when the content does.
  const lastModified = new Date(contentUpdated);
  return [
    { url: `${siteUrl}/`, lastModified, changeFrequency: "monthly", priority: 1 },
    { url: `${siteUrl}/work`, lastModified, changeFrequency: "monthly", priority: 0.8 },
    ...profile.projects.map((p) => ({
      url: `${siteUrl}/work/${p.slug}`,
      lastModified,
      changeFrequency: "yearly" as const,
      priority: 0.7,
    })),
  ];
}
