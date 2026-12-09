import { ImageResponse } from "next/og";
import { profile } from "@/content/profile";

export const dynamic = "force-static";
export const alt = `${profile.name} · ${profile.title}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Social share card, generated at build time from your profile. */
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 80,
          background: "#07080b",
          color: "#ecedf0",
          backgroundImage:
            "radial-gradient(circle at 85% 20%, rgba(94,234,212,0.22), transparent 45%), radial-gradient(circle at 10% 90%, rgba(94,234,212,0.08), transparent 40%)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 28, color: "#5eead4" }}>
          <div style={{ width: 14, height: 14, borderRadius: 99, background: "#5eead4" }} />
          {profile.availability}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ fontSize: 76, fontWeight: 700, letterSpacing: -2 }}>{profile.name}</div>
          <div style={{ fontSize: 38, color: "#a3a8b4" }}>{profile.title}</div>
        </div>
      </div>
    ),
    size,
  );
}
