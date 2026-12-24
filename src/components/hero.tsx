"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { useReducedMotion } from "framer-motion";
import { ArrowDownRight, ArrowUpRight, Download, Mail } from "lucide-react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { profile, projects } from "@/data/content";
import { GithubIcon, LinkedinIcon } from "@/components/brand-icons";
import { useIntroDone } from "@/components/providers/lenis-provider";
import { Magnetic } from "@/components/motion/magnetic";
import { HeroField } from "@/components/hero-field";
import { SceneBoundary, supportsWebGL } from "@/components/three/scene-boundary";
import { isLowPowerDevice, prefersReducedMotion } from "@/lib/motion";
import { ScrambleText } from "@/components/scramble-text";

// The WebGL core loads after the hero paint, so the headline stays the LCP.
const HeroScene = dynamic(() => import("@/components/three/hero-scene"), { ssr: false });

/** Counts a hero stat from 0 with zero padding kept, once the intro is done. */
function HeroStat({ value, start }: { value: string; start: boolean }) {
  const [text, setText] = useState(value);

  useEffect(() => {
    if (!start || prefersReducedMotion()) {
      setText(value);
      return;
    }
    const target = Number(value);
    if (!Number.isFinite(target)) return;
    const pad = value.startsWith("0") ? value.length : 0;
    const begin = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - begin) / 1400);
      const eased = 1 - Math.pow(1 - t, 3);
      const next = String(Math.round(target * eased));
      setText(pad ? next.padStart(pad, "0") : next);
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [start, value]);

  return <>{text}</>;
}

export function Hero() {
  const root = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const introDone = useIntroDone();
  const [localTime, setLocalTime] = useState("");
  const [sceneEnabled, setSceneEnabled] = useState(false);
  const [sceneActive, setSceneActive] = useState(true);
  const [sceneReady, setSceneReady] = useState(false);
  // 0 → 1 scroll progress of the hero drives the camera dolly and clustering.
  const heroProgress = useRef(0);

  // Live clock for the hero status strip (Hyderabad, IST).
  useEffect(() => {
    const tick = () => {
      try {
        setLocalTime(
          new Intl.DateTimeFormat("en-IN", {
            timeZone: "Asia/Kolkata",
            hour: "2-digit",
            minute: "2-digit",
            hourCycle: "h23",
          }).format(new Date()),
        );
      } catch {
        setLocalTime("");
      }
    };
    tick();
    const id = window.setInterval(tick, 30000);
    return () => window.clearInterval(id);
  }, []);

  // Hero entrance: two beats only. The name rises, then the content block
  // settles in one quick stagger. Starts when the opening curtain lifts.
  useEffect(() => {
    if (reduced || !introDone || !root.current) return;
    gsap.registerPlugin(ScrollTrigger);
    // Phones skip the opening curtain, so the hero entrance timeline would
    // flash the already-painted content. Keep the hero static there and only
    // run the scroll hand-off; desktop keeps the full entrance reveal.
    const skipEntrance = window.matchMedia("(max-width: 767px)").matches;
    const ctx = gsap.context(() => {
      if (!skipEntrance) {
        const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
        tl.from(
          ".hero-letter",
          { scale: 0.5, yPercent: 28, opacity: 0, duration: 0.85, stagger: 0.04, transformOrigin: "50% 80%" },
          0.1,
        ).from(
          ".hero-reveal, .hero-role, .hero-cta, .hero-stat",
          { y: 22, opacity: 0, duration: 0.55, stagger: 0.05 },
          0.4,
        );
      }

      // Hero progress feeds the 3D camera dolly. A plain ScrollTrigger writes
      // to the ref, so the canvas reads one number and never re-renders React.
      ScrollTrigger.create({
        trigger: root.current,
        start: "top top",
        end: "bottom top",
        onUpdate: (self) => {
          heroProgress.current = self.progress;
        },
      });

      // Smooth hand-off into About: content lifts and softens slightly as the hero leaves.
      gsap.to(".hero-parallax", {
        yPercent: -6,
        opacity: 0.35,
        ease: "none",
        scrollTrigger: {
          trigger: root.current,
          start: "top top",
          end: "bottom top",
          scrub: 0.5,
        },
      });
    }, root);
    return () => ctx.revert();
  }, [reduced, introDone]);

  // WebGL gate: desktop width, no reduced motion, capable device, WebGL works.
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const reducedMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const compute = () => {
      setSceneEnabled(mq.matches && !reducedMq.matches && !isLowPowerDevice() && supportsWebGL());
    };
    compute();
    mq.addEventListener("change", compute);
    reducedMq.addEventListener("change", compute);
    return () => {
      mq.removeEventListener("change", compute);
      reducedMq.removeEventListener("change", compute);
    };
  }, []);

  // Stop the render loop when the hero leaves the viewport.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setSceneActive(entry.isIntersecting), { threshold: 0.01 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const nameTop = "Sohan";
  const nameBottom = "Basa";

  return (
    <section id="top" ref={root} className="hero-wrap" aria-label="Introduction">
      {/* static backdrop (also the reduced-motion fallback) */}
      <div className="hero-fallback" aria-hidden="true" />
      <div className="hero-mobile-art lg:hidden" aria-hidden="true" />
      <div className="hero-mobile-clusters lg:hidden" aria-hidden="true" />
      <div className="bg-grid absolute inset-0 opacity-70" aria-hidden="true" />
      <div className="hero-vignette absolute inset-0" aria-hidden="true" />
      {/* CSS aurora; the WebGL core layers over it on capable desktops. */}
      <HeroField />
      {sceneEnabled && (
        <div className="hero-scene-shell" aria-hidden="true" data-ready={sceneReady ? "true" : "false"}>
          <SceneBoundary
            onError={() => {
              setSceneEnabled(false);
              setSceneReady(false);
            }}
          >
            <HeroScene
              active={sceneActive}
              progress={heroProgress}
              onReady={() => setSceneReady(true)}
            />
          </SceneBoundary>
        </div>
      )}

      {/* content */}
      <div className="container-x hero-parallax relative z-10">
        <div className="max-w-[760px] [perspective:900px]">
          <div className="hero-reveal mb-6 flex flex-wrap items-center gap-3">
            <span
              className="relative inline-flex shrink-0 rounded-full p-[2px] shadow-[0_0_28px_-8px_rgba(201,255,61,0.55)]"
              style={{ background: "conic-gradient(from 140deg, #c9ff3d, #7a6bff, #ff7a52, #c9ff3d)" }}
            >
              <span className="relative grid h-12 w-12 place-items-center overflow-hidden rounded-full border-2 border-obsidian bg-panel font-display text-sm font-semibold tracking-[0.04em] text-ivory sm:h-14 sm:w-14">
                {profile.initials}
              </span>
            </span>
            <span className="hero-badge">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-matrix-amber opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-matrix-amber" />
              </span>
              <span className="mono-label !text-[0.64rem] text-ivory/85">
                <ScrambleText text="B.Tech CSE @ KMIT · Hyderabad" />
              </span>
              <span className="hidden items-center gap-2.5 sm:inline-flex">
                <span className="h-3 w-px bg-ivory/20" aria-hidden="true" />
                <span className="mono-label !text-[0.64rem] text-matrix-blue">Open to opportunities</span>
              </span>
            </span>
          </div>

          <h1 className="hero-title mb-5" aria-label={`${nameTop} ${nameBottom}`}>
            <span className="block overflow-hidden pb-1" aria-hidden="true">
              {nameTop.split("").map((ch, i) => (
                <span key={i} className="hero-letter">
                  {ch}
                </span>
              ))}
            </span>
            <span className="hero-name-accent block overflow-hidden pb-3" aria-hidden="true">
              {nameBottom.split("").map((ch, i) => (
                <span key={i} className="hero-letter">
                  {ch}
                </span>
              ))}
            </span>
          </h1>

          <div className="hero-roles mb-5 flex max-w-[760px] flex-wrap gap-x-5 gap-y-2.5">
            {profile.roles.map((role, i) => (
              <span key={role} className="hero-role">
                <span className="hero-role-text">{role}</span>
                {i < profile.roles.length - 1 && (
                  <span className="ml-2 hidden font-mono text-xs text-dim sm:inline" aria-hidden="true">
                    /
                  </span>
                )}
              </span>
            ))}
          </div>

          <p className="hero-intro mb-7 max-w-[560px] text-[0.98rem] leading-[1.75] text-muted sm:text-[1.04rem]">
            {profile.intro.split(" ").map((word, i) => (
              <span key={i} className="hero-word inline-block">
                {word}
                {i < profile.intro.split(" ").length - 1 ? "\u00A0" : ""}
              </span>
            ))}
          </p>

          <div className="flex flex-wrap items-center gap-2.5">
            <Magnetic>
              <a href="#projects" className="hero-cta btn btn-primary btn-sheen">
                Explore selected work <ArrowUpRight size={16} />
              </a>
            </Magnetic>
            <a href={profile.resume} download className="hero-cta btn btn-ghost">
              <Download size={15} /> Download résumé
            </a>
            {/* Wrapper hides the button on phones: .btn sets its own display. */}
            <span className="hidden sm:block">
              <a href="#contact" className="hero-cta btn btn-ghost">
                <Mail size={15} /> Contact
              </a>
            </span>
            <span className="hero-cta mx-1 hidden h-6 w-px bg-ivory/12 sm:block" aria-hidden="true" />
            <a
              href={profile.github}
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub profile"
              className="hero-cta nav-icon-btn shrink-0"
            >
              <GithubIcon className="h-[17px] w-[17px]" />
            </a>
            <a
              href={profile.linkedin}
              target="_blank"
              rel="noreferrer"
              aria-label="LinkedIn profile"
              className="hero-cta nav-icon-btn shrink-0"
            >
              <LinkedinIcon className="h-[17px] w-[17px]" />
            </a>
          </div>

          <div className="hero-meta mt-8 grid grid-cols-2 gap-y-5 pt-6 sm:grid-cols-4 sm:gap-y-0">
            {profile.stats.map((s) => (
              <div
                key={s.label}
                className="hero-stat sm:border-l sm:border-ivory/10 sm:pl-5 sm:first:border-l-0 sm:first:pl-0"
              >
                <div className="stat-num">
                  <HeroStat value={s.value} start={introDone && !reduced} />
                </div>
                <div className="mono-label mt-1.5 !text-[0.6rem] text-dim">{s.label}</div>
              </div>
            ))}
          </div>

          {/* Data ticker: real figures from the profile and project data. */}
          <div className="hero-ticker" aria-hidden="true">
            <div className="hero-ticker-track">
              {[0, 1].map((pass) => (
                <div className="hero-ticker-group" key={pass}>
                  {profile.stats.map((s) => (
                    <span className="hero-ticker-item" key={`${pass}-${s.label}`}>
                      <span className="hero-ticker-dot" />
                      {s.value} {s.label}
                    </span>
                  ))}
                  {projects.slice(0, 5).map((p) => (
                    <span className="hero-ticker-item" key={`${pass}-${p.slug}`}>
                      <span className="hero-ticker-dot" />
                      {p.title} · {p.results[0]?.value ?? p.category}
                    </span>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="container-x pointer-events-none absolute inset-x-0 bottom-5 z-10 hidden items-end justify-between md:flex">
        <a href="#about" className="scroll-cue pointer-events-auto" aria-label="Scroll to About section">
          <span className="scroll-cue-line" aria-hidden="true" />
          <span className="flex flex-col gap-1">
            <span>Scroll to explore</span>
            <span className="inline-flex items-center gap-1 text-dim">
              About the work <ArrowDownRight size={12} />
            </span>
          </span>
        </a>
        <div className="flex items-center gap-5">
          <span className="pointer-events-auto hidden items-center gap-2 font-mono text-[0.62rem] uppercase tracking-[0.16em] text-slate lg:inline-flex">
            <span className="h-1.5 w-1.5 rounded-full bg-matrix-green shadow-[0_0_10px_#c9ff3d]" aria-hidden="true" />
            Hyderabad · IST {localTime || "--:--"}
          </span>
        </div>
      </div>
    </section>
  );
}
