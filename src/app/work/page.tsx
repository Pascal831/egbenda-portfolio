import type { Metadata } from "next";
import { profile } from "@/content/profile";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { WorkGrid } from "@/components/projects";

export const metadata: Metadata = {
  title: "Work",
  description: `All ${profile.projects.length} AI, machine learning and data projects by ${profile.name}, each with the problem, approach, measured result and code.`,
  alternates: { canonical: "/work" },
};

export default function Work() {
  return (
    <>
      <Navbar />
      <main id="main" className="mx-auto max-w-6xl px-5 pt-28 pb-24 sm:px-8 sm:pt-36">
        <p className="text-sm font-medium uppercase tracking-[0.14em] text-accent">Work</p>
        <h1 className="mt-4 max-w-3xl font-display text-4xl leading-[1.08] tracking-tight text-balance sm:text-6xl">
          {profile.projects.length} projects, each with a measured result.
        </h1>
        <p className="mt-5 max-w-2xl text-lg text-muted">
          Built during my master&apos;s in AI (Udacity × Woolf) and five Udacity Nanodegrees. Open any project for the full
          case study and code.
        </p>
        <div className="mt-12">
          <WorkGrid />
        </div>
      </main>
      <Footer />
    </>
  );
}
