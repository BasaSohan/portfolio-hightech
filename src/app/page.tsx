import { Hero } from "@/components/hero";
import { Engineering } from "@/components/engineering";
import { About } from "@/components/about";
import { Skills } from "@/components/skills";
import { Projects } from "@/components/projects";
import { Experience } from "@/components/experience";
import { Achievements } from "@/components/achievements";
import { Lab, WorkingOn } from "@/components/lab";
import { Contact } from "@/components/contact";
import { LenisProvider } from "@/components/providers/lenis-provider";

export default function Home() {
  return (
    <LenisProvider>
      <main id="main-content" tabIndex={-1}>
        <Hero />
        <Engineering />
        <div className="hairline" aria-hidden="true" />
        <About />
        <Skills />
        <Projects />
        <Experience />
        <Achievements />
        <Lab />
        <WorkingOn />
        <Contact />
      </main>
    </LenisProvider>
  );
}
