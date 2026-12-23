"use client";

import { useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { prefersReducedMotion } from "@/lib/motion";

/**
 * Scroll hand-off for sections. Each marked block lifts a little and softens
 * as its section passes the viewport, matching the hero → About hand-off.
 * It moves only the marked inner block, never the section, so sticky and
 * pinned children keep their containing block.
 */
export function useSectionHandOff(selector = "[data-handoff]") {
  useEffect(() => {
    if (prefersReducedMotion()) return;
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>(selector).forEach((el) => {
        const section = el.closest("section") ?? el;
        gsap.fromTo(
          el,
          { yPercent: 3 },
          {
            yPercent: -5,
            ease: "none",
            scrollTrigger: {
              trigger: section,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.6,
              invalidateOnRefresh: true,
            },
          },
        );
      });
    });
    return () => ctx.revert();
  }, [selector]);
}

/** Mounts the hand-off once for the whole page. */
export function SectionHandOff() {
  useSectionHandOff();
  return null;
}
