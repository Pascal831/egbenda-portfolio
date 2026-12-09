import { Navbar } from "@/components/navbar";
import { Hero } from "@/components/hero";
import { About } from "@/components/about";
import { Expertise } from "@/components/expertise";
import { Projects } from "@/components/projects";
import { Experience } from "@/components/experience";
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
        <About />
        <Expertise />
        <Projects />
        <Experience />
        <Credentials />
        <Resume />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
