"use client";

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { AnimatePresence, motion } from "framer-motion";
import { EASE_OUT, isLowPowerDevice, prefersReducedMotion } from "@/lib/motion";
import { profile } from "@/data/content";

const IntroContext = createContext(true);

/** True after the opening curtain has finished (or was skipped). */
export function useIntroDone() {
  return useContext(IntroContext);
}

const INTRO_KEY = "sb-intro-seen";

/** One word of the intro name: each letter rises out of a masked line. */
function IntroWord({ text, italic, delay }: { text: string; italic?: boolean; delay: number }) {
  return (
    <span className="intro-word">
      {text.split("").map((ch, i) => (
        <motion.span
          key={`${ch}-${i}`}
          className={`ch ${italic ? "it" : ""}`}
          initial={{ y: "112%" }}
          animate={{ y: "0%" }}
          transition={{ duration: 0.75, delay: delay + i * 0.035, ease: EASE_OUT }}
        >
          {ch}
        </motion.span>
      ))}
    </span>
  );
}

function IntroCounter() {
  const [pct, setPct] = useState(0);
  useEffect(() => {
    const start = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / 1000);
      setPct(Math.round((1 - Math.pow(1 - t, 3)) * 100));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);
  return <span className="intro-count">{String(pct).padStart(3, "0")}%</span>;
}

function IntroCurtain() {
  // Portalled to <body>: the provider lives inside <main>, whose clipping
  // context would otherwise let the fixed nav pill and section rail paint on
  // top of the curtain.
  const [first, ...rest] = profile.name.split(" ");
  const second = rest.join(" ");
  return createPortal(
    <motion.div
      className="intro-curtain"
      initial={{ y: 0 }}
      exit={{ y: "-100%" }}
      transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1] }}
      aria-hidden="true"
    >
      <motion.div
        className="intro-inner"
        exit={{ opacity: 0, y: -16 }}
        transition={{ duration: 0.45, ease: EASE_OUT }}
      >
        <div className="intro-name">
          <IntroWord text={first} delay={0.08} />
          {second && <IntroWord text={second} italic delay={0.2} />}
        </div>
        <div className="intro-foot">
          <span>Portfolio</span>
          <span className="intro-bar">
            <motion.span
              className="intro-bar-fill"
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 1.05, ease: EASE_OUT }}
            />
          </span>
          <IntroCounter />
        </div>
      </motion.div>
    </motion.div>,
    document.body,
  );
}

/**
 * Unified motion runtime for the home page.
 * - Lenis smooth scrolling, driven by the GSAP ticker so ScrollTrigger and
 *   Lenis share one clock. Disabled for reduced motion and anchor jumps use
 *   the same offset as the CSS scroll margin.
 * - One short opening curtain per session. Skipped on repeat visits, hash
 *   links and reduced motion.
 */
export function LenisProvider({ children }: { children: ReactNode }) {
  const [introDone, setIntroDone] = useState(false);
  const [showIntro, setShowIntro] = useState(false);
  const lenisRef = useRef<Lenis | null>(null);

  // Opening curtain
  useEffect(() => {
    let seen = false;
    try {
      seen = window.sessionStorage.getItem(INTRO_KEY) === "1";
    } catch {
      seen = false;
    }
    // Phones and constrained devices skip the opening curtain entirely so
    // the hero is visible on first paint (also keeps mobile LCP fast).
    const smallScreen = window.matchMedia("(max-width: 767px)").matches;
    if (prefersReducedMotion() || seen || window.location.hash || smallScreen || isLowPowerDevice()) {
      setIntroDone(true);
      return;
    }
    setShowIntro(true);
    const finish = () => {
      setShowIntro(false);
      setIntroDone(true);
      try {
        window.sessionStorage.setItem(INTRO_KEY, "1");
      } catch {
        /* private mode: ignore */
      }
    };
    const timer = window.setTimeout(finish, 1150);
    return () => window.clearTimeout(timer);
  }, []);

  // Smooth scroll + ScrollTrigger clock sync
  useEffect(() => {
    if (prefersReducedMotion()) return;
    gsap.registerPlugin(ScrollTrigger);

    const lenis = new Lenis({
      duration: 1.05,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.4,
    });
    lenisRef.current = lenis;

    lenis.on("scroll", ScrollTrigger.update);
    const onTick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    const onClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }
      const target = event.target as HTMLElement | null;
      const anchor = target?.closest?.('a[href^="#"]') as HTMLAnchorElement | null;
      if (!anchor) return;
      // Let the browser handle the skip link so it can move keyboard focus.
      if (anchor.hasAttribute("download") || anchor.classList.contains("skip-link")) return;
      const hash = anchor.getAttribute("href");
      if (!hash || hash === "#") return;
      let el: Element | null = null;
      try {
        el = document.querySelector(hash);
      } catch {
        return;
      }
      if (!el) return;
      event.preventDefault();
      // Lenis already subtracts the element's scroll-margin and the
      // container's scroll-padding-top (96px), which clears the fixed pill.
      lenis.scrollTo(el as HTMLElement, { offset: 0, duration: 1.25 });
      history.replaceState(null, "", hash);
    };

    // The nav logo asks for a smooth scroll to the top while on the home page.
    const onScrollTop = (event: Event) => {
      event.preventDefault();
      lenis.scrollTo(0, { duration: 1.1 });
    };

    // Keyboard section navigation (arrow keys in Nav) shares the Lenis easing.
    const onScrollTo = (event: Event) => {
      const id = (event as CustomEvent<string>).detail;
      const el = id ? document.getElementById(id) : null;
      if (!el) return;
      event.preventDefault();
      lenis.scrollTo(el, { offset: 0, duration: 1.1 });
    };

    // Scroll-pinned sections (the project carousel) request exact scroll targets.
    const onScrollToY = (event: Event) => {
      const detail = (event as CustomEvent<{ top?: number; duration?: number }>).detail;
      if (!detail || typeof detail.top !== "number") return;
      event.preventDefault();
      lenis.scrollTo(detail.top, { duration: detail.duration ?? 0.65 });
    };

    document.addEventListener("click", onClick);
    window.addEventListener("sb-scroll-top", onScrollTop);
    window.addEventListener("sb-scroll-to", onScrollTo);
    window.addEventListener("sb-scroll-to-y", onScrollToY);
    return () => {
      document.removeEventListener("click", onClick);
      window.removeEventListener("sb-scroll-top", onScrollTop);
      window.removeEventListener("sb-scroll-to", onScrollTo);
      window.removeEventListener("sb-scroll-to-y", onScrollToY);
      gsap.ticker.remove(onTick);
      lenis.off("scroll", ScrollTrigger.update);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Freeze scroll under the curtain, refresh triggers once it lifts.
  useEffect(() => {
    const lenis = lenisRef.current;
    if (showIntro) {
      document.documentElement.style.overflow = "hidden";
      lenis?.stop();
    } else {
      document.documentElement.style.overflow = "";
      lenis?.start();
      if (typeof window !== "undefined") ScrollTrigger.refresh();
    }
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [showIntro]);

  return (
    <IntroContext.Provider value={introDone}>
      {children}
      <AnimatePresence>{showIntro && <IntroCurtain key="intro" />}</AnimatePresence>
    </IntroContext.Provider>
  );
}
