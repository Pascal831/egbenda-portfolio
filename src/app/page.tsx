import { Navbar } from "@/components/navbar";
import { Hero } from "@/components/hero";
import { FeaturedWork } from "@/components/projects";
import { About } from "@/components/about";
import { Experience } from "@/components/experience";
import { Expertise } from "@/components/expertise";
import { Credentials } from "@/components/credentials";
import { Resume } from "@/components/resume";
import { Contact } from "@/components/contact";
import { Footer } from "@/components/footer";
import { JsonLd } from "@/components/json-ld";

export default function Home() {
  return (
    <>
      <JsonLd />
      <Navbar />
      <main id="main">
        <Hero />
        <FeaturedWork />
        <About />
        <Experience />
        <Expertise />
        <Credentials />
        <Resume />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
