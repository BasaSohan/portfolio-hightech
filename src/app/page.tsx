import { Nav } from "@/components/nav";
import { Hero } from "@/components/hero";
import { About } from "@/components/about";
import { Skills } from "@/components/skills";
import { Projects } from "@/components/projects";
import { Experience } from "@/components/experience";
import { Achievements } from "@/components/achievements";
import { Lab } from "@/components/lab";
import { Contact } from "@/components/contact";
import { Footer } from "@/components/footer";
import { LenisProvider } from "@/components/providers/lenis-provider";
import { CustomCursor } from "@/components/providers/custom-cursor";
import { ScrollEffects } from "@/components/motion/scroll-effects";

export default function Home() {
  return (
    <LenisProvider>
      <CustomCursor />
      <ScrollEffects />
      <a
        href="#about"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-cobalt-deep focus:px-4 focus:py-2 focus:text-white"
      >
        Skip to content
      </a>
      <Nav />
      <main>
        <Hero />
        <div className="hairline" aria-hidden="true" />
        <About />
        <Skills />
        <Projects />
        <Experience />
        <Achievements />
        <Lab />
        <Contact />
      </main>
      <Footer />
    </LenisProvider>
  );
}
