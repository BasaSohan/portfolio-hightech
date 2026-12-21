"use client";

import { useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { prefersReducedMotion } from "@/lib/motion";

/**
 * Small page-level ScrollTrigger effects that tie sections together:
 * the hero-to-about hairline draws in and the footer beam closes the page.
 */
export function ScrollEffects() {
  useEffect(() => {
    if (prefersReducedMotion()) return;
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>(".hairline").forEach((el) => {
        gsap.fromTo(
          el,
          { scaleX: 0.2, opacity: 0.25 },
          {
            scaleX: 1,
            opacity: 1,
            ease: "none",
            scrollTrigger: { trigger: el, start: "top 96%", end: "top 58%", scrub: 0.4 },
          },
        );
      });
      gsap.utils.toArray<HTMLElement>(".footer-beam").forEach((el) => {
        gsap.fromTo(
          el,
          { scaleX: 0.15, opacity: 0.2 },
          {
            scaleX: 1,
            opacity: 1,
            ease: "none",
            scrollTrigger: { trigger: el, start: "top 98%", end: "bottom bottom", scrub: 0.4 },
          },
        );
      });
    });
    return () => ctx.revert();
  }, []);

  return null;
}
