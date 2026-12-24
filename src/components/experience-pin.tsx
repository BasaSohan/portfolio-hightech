"use client";

import { useEffect, useRef, useState } from "react";
import { experience } from "@/data/content";

/**
 * Compact milestone strip that pins above the timeline on desktop. The strip
 * sticks inside the left column while the timeline scrolls beneath it; the
 * bar and the three role stops follow the reading line. Reduced motion and
 * small screens get the same strip as a static overview. No extra scroll
 * height is added, so it never leaves blank space around the card.
 */
export function ExperiencePin() {
  const regionRef = useRef<HTMLDivElement>(null);
  const [pinned, setPinned] = useState(false);
  const [progress, setProgress] = useState(0);
  const stops = experience.slice(0, 3);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px) and (prefers-reduced-motion: no-preference)");
    const update = () => setPinned(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // The strip shares its column with the timeline, so the glowing nodes in
  // that column drive the progress.
  useEffect(() => {
    if (!pinned) return;
    const region = regionRef.current;
    const column = region?.parentElement;
    if (!region || !column) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const nodes = column.querySelectorAll<HTMLElement>(".timeline-node");
      if (!nodes.length) return;
      const line = window.innerHeight * 0.45;
      const first = nodes[0].getBoundingClientRect().top;
      const last = nodes[nodes.length - 1].getBoundingClientRect().top;
      const span = Math.max(1, last - first);
      setProgress(Math.min(1, Math.max(0, (line - first) / span)));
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
    <div ref={regionRef} className="exp-pin" data-pinned={pinned} aria-label="Experience milestones">
      <div className="exp-pin-inner">
          <div className="exp-pin-head">
            <span className="mono-label !text-matrix-green-ink">
              {pinned ? "Scroll the timeline" : "Experience at a glance"}
            </span>
            <span className="exp-pin-count" aria-hidden="true">
              {pinned ? String(active + 1).padStart(2, "0") : String(stops.length).padStart(2, "0")} /{" "}
              {String(stops.length).padStart(2, "0")}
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
  );
}
