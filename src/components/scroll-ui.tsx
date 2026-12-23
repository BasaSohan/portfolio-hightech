"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUp } from "lucide-react";

/**
 * Page-level craft layer:
 * - a thin gradient scroll progress line at the top edge
 * - a floating back-to-top button after the first screen
 * - a pointer-following spotlight on any element marked with data-spot
 */
export function ScrollUI() {
  const barRef = useRef<HTMLDivElement>(null);
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const span = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const p = Math.min(1, Math.max(0, window.scrollY / span));
      if (barRef.current) barRef.current.style.transform = `scaleX(${p.toFixed(4)})`;
      const next = window.scrollY > window.innerHeight * 1.2;
      setShowTop((previous) => (previous === next ? previous : next));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  // Pointer spotlight: write --spot-x / --spot-y on the closest [data-spot] card.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce), (pointer: coarse)").matches) return;
    let frame = 0;
    let target: HTMLElement | null = null;
    let px = 0;
    let py = 0;
    const apply = () => {
      frame = 0;
      if (!target) return;
      const rect = target.getBoundingClientRect();
      target.style.setProperty("--spot-x", `${(px - rect.left).toFixed(1)}px`);
      target.style.setProperty("--spot-y", `${(py - rect.top).toFixed(1)}px`);
    };
    const onMove = (event: PointerEvent) => {
      const el = (event.target as HTMLElement | null)?.closest?.("[data-spot]") as HTMLElement | null;
      target = el;
      if (!el) return;
      px = event.clientX;
      py = event.clientY;
      if (!frame) frame = requestAnimationFrame(apply);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  const toTop = () => {
    const unhandled = window.dispatchEvent(new CustomEvent("sb-scroll-top", { cancelable: true }));
    if (unhandled) window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <>
      <div ref={barRef} className="top-progress" aria-hidden="true" />
      <button
        type="button"
        className="back-top"
        data-show={showTop}
        aria-label="Back to top"
        tabIndex={showTop ? 0 : -1}
        aria-hidden={!showTop}
        onClick={toTop}
      >
        <ArrowUp size={17} />
      </button>
    </>
  );
}
