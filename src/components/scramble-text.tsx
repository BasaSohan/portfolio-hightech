"use client";

import { useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "@/lib/motion";

const GLYPHS = "▚▞░▒█/\\<>_=+*#01";

/**
 * Deterministic scramble-decode: characters cycle through glyphs, then lock
 * left to right in 600ms. The final text renders for reduced motion and
 * screen readers; the animated copy is hidden from assistive tech.
 */
export function ScrambleText({
  text,
  className,
  seed = 7,
  duration = 600,
}: {
  text: string;
  className?: string;
  /** Fixed number so the same label always scrambles the same way. */
  seed?: number;
  duration?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(text);
  const [animate, setAnimate] = useState(false);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const el = ref.current;
    if (!el) return;
    let frame = 0;
    let start = 0;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        setAnimate(true);
        start = performance.now();
        const tick = (now: number) => {
          const t = Math.min(1, (now - start) / duration);
          const locked = Math.floor(t * text.length);
          let next = "";
          for (let i = 0; i < text.length; i++) {
            const ch = text[i];
            if (i < locked || ch === " ") {
              next += ch;
            } else {
              const n = Math.abs(Math.sin((i + 1) * 12.9898 + seed * 78.233 + Math.floor(now / 45)));
              next += GLYPHS[Math.floor(n * GLYPHS.length) % GLYPHS.length];
            }
          }
          setShown(next);
          if (t < 1) frame = requestAnimationFrame(tick);
          else setShown(text);
        };
        frame = requestAnimationFrame(tick);
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [text, seed, duration]);

  return (
    <span ref={ref} className={className}>
      <span aria-hidden={animate ? "true" : undefined}>{shown}</span>
      <span className="sr-only">{text}</span>
    </span>
  );
}
