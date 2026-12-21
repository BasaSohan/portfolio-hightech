"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { prefersReducedMotion } from "@/lib/motion";

/**
 * Subtle scroll-linked parallax. The outer element is the trigger and the
 * inner element is moved, so the measurement never feeds back on itself.
 * Disabled for reduced motion and softened on small screens.
 */
export function Parallax({
  children,
  speed = 14,
  className,
  innerClassName,
}: {
  children: ReactNode;
  speed?: number;
  className?: string;
  innerClassName?: string;
}) {
  const outer = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const trigger = outer.current;
    const target = inner.current;
    if (!trigger || !target) return;
    if (prefersReducedMotion()) return;

    gsap.registerPlugin(ScrollTrigger);
    const amount = window.matchMedia("(max-width: 767px)").matches ? speed * 0.45 : speed;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        target,
        { y: -amount },
        {
          y: amount,
          ease: "none",
          scrollTrigger: {
            trigger,
            start: "top bottom",
            end: "bottom top",
            scrub: 0.6,
            invalidateOnRefresh: true,
          },
        },
      );
    }, trigger);
    return () => ctx.revert();
  }, [speed]);

  return (
    <div ref={outer} className={className}>
      <div ref={inner} className={`parallax-inner ${innerClassName ?? ""}`}>
        {children}
      </div>
    </div>
  );
}
