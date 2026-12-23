"use client";

import { useEffect, useRef, useState } from "react";
import { experience } from "@/data/content";

/**
 * One pinned moment in Experience. The region is sticky for ~70vh while the
 * scroll progress lights each role in turn. Content comes from the experience
 * data; the strip adds rhythm, not new facts.
 * Reduced motion and small screens get the same roles as a static grid.
 */
export function ExperiencePin() {
  const regionRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(1);
  const [pinned, setPinned] = useState(false);
  const stops = experience.slice(0, 3);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px) and (prefers-reduced-motion: no-preference)");
    const update = () => setPinned(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (!pinned) return;
    const region = regionRef.current;
    if (!region) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const rect = region.getBoundingClientRect();
      const extra = region.offsetHeight - window.innerHeight;
      if (extra <= 1) return;
      setProgress(Math.min(1, Math.max(0, -rect.top / extra)));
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
  }, [pinned]);

  const active = pinned ? Math.min(stops.length - 1, Math.floor(progress * stops.length)) : -1;

  return (
    <div
      ref={regionRef}
      className="exp-pin-region"
      data-pinned={pinned}
      style={pinned ? { "--pin-extra": "70svh" } as React.CSSProperties : undefined}
    >
      <div className="exp-pin" aria-label="Experience milestones">
        <div className="exp-pin-inner">
          <div className="exp-pin-head">
            <span className="mono-label !text-matrix-green-ink">Scroll the timeline</span>
            <span className="exp-pin-count" aria-hidden="true">
              {String(Math.max(0, active) + 1).padStart(2, "0")} / {String(stops.length).padStart(2, "0")}
            </span>
          </div>
          <div className="exp-pin-track" aria-hidden="true">
            <span className="exp-pin-fill" style={{ transform: `scaleX(${pinned ? progress : 1})` }} />
            <span className="exp-pin-head-dot" style={{ left: `${(pinned ? progress : 1) * 100}%` }} />
          </div>
          <ol className="exp-pin-stops">
            {stops.map((item, i) => {
              const on = !pinned || i <= active;
              return (
                <li key={`${item.company}-${item.role}`} className="exp-pin-stop" data-lit={on}>
                  <span className="exp-pin-index">{String(i + 1).padStart(2, "0")}</span>
                  <span className="exp-pin-period">{item.period}</span>
                  <span className="exp-pin-role">{item.role}</span>
                  <span className="exp-pin-company">{item.company}</span>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </div>
  );
}
