import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { profile, siteUrl } from "@/content/profile";

export const dynamic = "force-static";
export const alt = `${profile.name} · ${profile.title}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Social share card, generated at build time from your profile. */
export default async function OpengraphImage() {
  const photo = profile.photo
    ? `data:image/jpeg;base64,${(await readFile(join(process.cwd(), "public", profile.photo))).toString("base64")}`
    : null;
  const serif = await readFile(join(process.cwd(), "src/app/fonts/InstrumentSerif-Regular.woff")).catch(() => null);
  const host = siteUrl.replace(/^https?:\/\//, "");

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          gap: 64,
          padding: 72,
          background: "#0a0c10",
          color: "#ecedf0",
          backgroundImage: "radial-gradient(circle at 90% 10%, rgba(95,212,191,0.18), transparent 45%)",
        }}
      >
        {photo && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={photo} width={300} height={375} style={{ borderRadius: 24, objectFit: "cover", border: "2px solid #1f232c" }} alt="" />
        )}
        <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 24, color: "#f2b45a" }}>
            <div style={{ width: 12, height: 12, borderRadius: 99, background: "#f2b45a" }} />
            {profile.availability}
          </div>
          <div style={{ fontSize: 84, marginTop: 24, fontFamily: serif ? "Instrument Serif" : "serif", letterSpacing: -1, lineHeight: 1 }}>
            {profile.name}
          </div>
          <div style={{ fontSize: 32, marginTop: 20, color: "#5fd4bf" }}>{profile.title}</div>
          <div style={{ fontSize: 30, marginTop: 28, color: "#a3a8b4", lineHeight: 1.3 }}>{profile.hero.headline}</div>
          <div style={{ fontSize: 22, marginTop: 40, color: "#8a909c" }}>{host}</div>
        </div>
      </div>
    ),
    { ...size, ...(serif ? { fonts: [{ name: "Instrument Serif", data: serif, weight: 400 as const, style: "normal" as const }] } : {}) },
  );
}
