"use client";

import { useEffect, useRef, useState, type MouseEvent as ReactMouseEvent } from "react";
import { ArrowUp } from "lucide-react";

/**
 * Page-level craft layer:
 * - a thin gradient scroll progress line at the top edge
 * - a floating back-to-top button after the first screen
 * - a pointer-following spotlight on any element marked with data-spot
 */
const jumpLinks = [
  { id: "about", label: "About" },
  { id: "skills", label: "Skills" },
  { id: "projects", label: "Projects" },
  { id: "experience", label: "Experience" },
  { id: "contact", label: "Contact" },
];

export function ScrollUI() {
  const barRef = useRef<HTMLDivElement>(null);
  const [showTop, setShowTop] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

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

  // Magnetic cards: a few pixels of pull toward the pointer. The CSS
  // `translate` property composes with any transform the card already has.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce), (pointer: coarse)").matches) return;
    let frame = 0;
    let current: HTMLElement | null = null;
    let px = 0;
    let py = 0;
    const apply = () => {
      frame = 0;
      if (!current) return;
      const rect = current.getBoundingClientRect();
      const dx = px - (rect.left + rect.width / 2);
      const dy = py - (rect.top + rect.height / 2);
      const radius = Math.max(rect.width, rect.height) * 0.72;
      const within = Math.hypot(dx, dy) < radius;
      current.style.translate = within
        ? `${Math.max(-5, Math.min(5, (dx / radius) * 5)).toFixed(1)}px ${Math.max(-5, Math.min(5, (dy / radius) * 5)).toFixed(1)}px`
        : "";
    };
    const onMove = (event: PointerEvent) => {
      const el = (event.target as HTMLElement | null)?.closest?.(
        ".bento, .card-light, .card:not(.pj-slide), [data-magnet]",
      ) as HTMLElement | null;
      if (current && current !== el) current.style.translate = "";
      current = el;
      if (!el) return;
      px = event.clientX;
      py = event.clientY;
      if (!frame) frame = requestAnimationFrame(apply);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      if (frame) cancelAnimationFrame(frame);
      if (current) current.style.translate = "";
    };
  }, []);

  const toTop = () => {
    const unhandled = window.dispatchEvent(new CustomEvent("sb-scroll-top", { cancelable: true }));
    if (unhandled) window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const jump = (id: string) => (event: ReactMouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    setMenuOpen(false);
    const unhandled = window.dispatchEvent(new CustomEvent("sb-scroll-to", { detail: id, cancelable: true }));
    if (unhandled) document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <>
      <div ref={barRef} className="top-progress" aria-hidden="true" />
      <div
        className="back-top-wrap"
        data-show={showTop}
        onMouseEnter={() => setMenuOpen(true)}
        onMouseLeave={() => setMenuOpen(false)}
        onFocus={() => setMenuOpen(true)}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setMenuOpen(false);
        }}
      >
        {menuOpen && (
          <nav className="back-top-menu" aria-label="Jump to a section">
            {jumpLinks.map((link) => (
              <a key={link.id} href={`#${link.id}`} onClick={jump(link.id)}>
                {link.label}
              </a>
            ))}
          </nav>
        )}
        <button
          type="button"
          className="back-top"
          aria-label="Back to top"
          aria-expanded={menuOpen}
          tabIndex={showTop ? 0 : -1}
          aria-hidden={!showTop}
          onClick={toTop}
        >
          <ArrowUp size={17} />
        </button>
      </div>
    </>
  );
}
