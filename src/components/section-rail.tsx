"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

const sections = [
  { id: "engineering", n: "01", label: "Engineering" },
  { id: "about", n: "02", label: "About" },
  { id: "skills", n: "03", label: "Skills" },
  { id: "projects", n: "04", label: "Projects" },
  { id: "experience", n: "05", label: "Experience" },
  { id: "achievements", n: "06", label: "Achievements" },
  { id: "lab", n: "07", label: "Lab" },
  { id: "contact", n: "08", label: "Contact" },
];

/**
 * Fixed editorial section index (wide desktop only). Mirrors the numbered
 * headings and tracks the section crossing the reading line.
 */
export function SectionRail() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  // Nothing is highlighted while the hero fills the reading line.
  const [active, setActive] = useState("");
  const fillRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!isHome) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const marker = window.innerHeight * 0.42;
      let current = "";
      for (const s of sections) {
        const el = document.getElementById(s.id);
        if (el && el.getBoundingClientRect().top <= marker) current = s.id;
      }
      setActive((previous) => (previous === current ? previous : current));
      const span = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      if (fillRef.current) {
        fillRef.current.style.transform = `scaleY(${Math.min(1, Math.max(0, window.scrollY / span)).toFixed(4)})`;
      }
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
  }, [isHome]);

  if (!isHome) return null;

  return (
    <nav className="section-rail" aria-label="Section index">
      <span className="section-rail-track" aria-hidden="true">
        <span ref={fillRef} className="section-rail-fill" />
      </span>
      <ol>
        {sections.map((s) => {
          const isActive = active === s.id;
          return (
            <li key={s.id}>
              <a
                href={`#${s.id}`}
                className="section-rail-link"
                data-active={isActive}
                aria-current={isActive ? "location" : undefined}
                aria-label={`${s.n} ${s.label}`}
              >
                <span className="section-rail-label" aria-hidden="true">
                  {s.label}
                </span>
                <span className="section-rail-num" aria-hidden="true">
                  {s.n}
                </span>
                <span className="section-rail-tick" aria-hidden="true" />
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
