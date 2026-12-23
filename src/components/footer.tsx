"use client";

import { usePathname } from "next/navigation";
import { ArrowUp } from "lucide-react";
import { profile } from "@/data/content";
import { GithubIcon, LinkedinIcon } from "@/components/brand-icons";

const footLinks = [
  { id: "about", label: "About" },
  { id: "skills", label: "Skills" },
  { id: "projects", label: "Projects" },
  { id: "experience", label: "Experience" },
  { id: "achievements", label: "Achievements" },
  { id: "contact", label: "Contact" },
];

export function Footer() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const year = new Date().getFullYear();
  return (
    <footer className="relative bg-obsidian pt-20 pb-12">
      <div className="footer-beam" aria-hidden="true" />
      <div className="container-x">
        <div className="grid gap-10 pb-12 lg:grid-cols-[1.2fr_0.7fr_0.7fr]">
          <div>
            <div className="flex items-center gap-3">
              <span className="brand-mark relative grid h-11 w-11 place-items-center rounded-full border border-ivory/15 bg-ivory/[0.04] text-[1.5rem]">
                SB
              </span>
              <div>
                <div className="font-display text-[1rem] font-medium tracking-tight text-ivory">{profile.name}</div>
                <div className="font-mono text-[0.68rem] tracking-[0.14em] text-dim uppercase">
                  Data Analytics · AI/ML · Software
                </div>
              </div>
            </div>
            <p className="mt-5 max-w-sm text-[0.9rem] leading-relaxed text-slate">
              Building data analytics, machine learning and full-stack software with measured results and published code.
            </p>
            <a
              href={`mailto:${profile.email}`}
              className="mt-4 inline-flex min-h-11 items-center font-display text-[1.3rem] font-bold tracking-[-0.03em] text-ivory transition-colors hover:text-matrix-green"
            >
              {profile.email}
            </a>
          </div>

          <nav aria-label="Footer navigation">
            <div className="mono-label mb-4 text-dim">Sections</div>
            <ul className="grid grid-cols-2 gap-x-6 gap-y-1 text-[0.9rem] text-slate">
              {footLinks.map((l) => (
                <li key={l.id}>
                  <a
                    href={isHome ? `#${l.id}` : `/#${l.id}`}
                    className="inline-flex min-h-11 items-center transition-colors hover:text-ivory"
                  >
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <div className="mono-label mb-4 text-dim">Elsewhere</div>
            <div className="flex items-center gap-2">
              <a
                href={profile.github}
                target="_blank"
                rel="noreferrer"
                aria-label="GitHub"
                className="grid h-11 w-11 place-items-center rounded-full border border-ivory/12 bg-ivory/[0.03] text-slate transition-colors hover:border-matrix-blue/80 hover:text-ivory"
              >
                <GithubIcon className="h-4 w-4" />
              </a>
              <a
                href={profile.linkedin}
                target="_blank"
                rel="noreferrer"
                aria-label="LinkedIn"
                className="grid h-11 w-11 place-items-center rounded-full border border-ivory/12 bg-ivory/[0.03] text-slate transition-colors hover:border-matrix-blue/80 hover:text-ivory"
              >
                <LinkedinIcon className="h-4 w-4" />
              </a>
              <a
                href={profile.resume}
                download
                className="ml-2 inline-flex min-h-11 items-center gap-2 rounded-full border border-ivory/12 bg-ivory/[0.03] px-4 py-2 text-[0.84rem] text-slate transition-colors hover:border-matrix-blue/80 hover:text-ivory"
              >
                Résumé
              </a>
            </div>
            <a
              href={isHome ? "#top" : "#main-content"}
              onClick={(event) => {
                if (isHome) return;
                event.preventDefault();
                const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
                window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
              }}
              className="mt-5 inline-flex min-h-11 items-center gap-2 font-mono text-[0.7rem] tracking-[0.16em] text-slate uppercase transition-colors hover:text-ivory"
            >
              Back to top <ArrowUp size={13} />
            </a>
          </div>
        </div>

        <div className="footer-wordmark-wrap border-t border-ivory/[0.08]" aria-hidden="true">
          <span className="footer-wordmark">{profile.name}</span>
        </div>

        <div className="flex flex-col justify-between gap-2 border-t border-ivory/[0.08] pt-6 font-mono text-[0.7rem] leading-relaxed tracking-[0.14em] text-dim uppercase sm:flex-row">
          <span>© {year} {profile.name}. All rights reserved.</span>
          <span>Built with Next.js, React Three Fiber, GSAP, Framer Motion and Lenis.</span>
        </div>
      </div>
    </footer>
  );
}
