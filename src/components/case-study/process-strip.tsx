"use client";

import { useEffect, useRef, useState } from "react";
import type { Project } from "@/data/content";

/**
 * Pinned process strip: Problem → Approach → Results. The strip locks for
 * about 80vh while scroll progress swaps the stage. On reduced motion or
 * small screens all three stages show as a static grid.
 */
export function ProcessStrip({ project }: { project: Project }) {
  const regionRef = useRef<HTMLDivElement>(null);
  const [pinned, setPinned] = useState(false);
  const [progress, setProgress] = useState(0);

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

  const active = pinned ? Math.min(2, Math.floor(progress * 3)) : -1;
  const stages = [
    {
      key: "Problem",
      body: <p className="proc-text">{project.problem}</p>,
    },
    {
      key: "Approach",
      body: (
        <ul className="proc-list">
          {project.approach.slice(0, 4).map((step, i) => (
            <li key={step}>
              <span className="proc-num" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
              <span>{step}</span>
            </li>
          ))}
        </ul>
      ),
    },
    {
      key: "Results",
      body: (
        <>
          <div className="proc-results">
            {project.results.map((r) => (
              <div key={r.label} className="proc-result">
                <span className="proc-value" style={{ color: project.accent }}>{r.value}</span>
                <span className="proc-label">{r.label}</span>
              </div>
            ))}
          </div>
          <p className="proc-text mt-4">{project.impact}</p>
        </>
      ),
    },
  ];

  return (
    <div
      ref={regionRef}
      className="proc-region"
      data-pinned={pinned}
      style={pinned ? ({ "--proc-extra": "80svh" } as React.CSSProperties) : undefined}
      role="region"
      aria-label="How the project moved from problem to results"
    >
      <div className="proc-pin">
        <div className="proc-inner" style={{ "--accent": project.accent } as React.CSSProperties}>
          <div className="proc-head">
            <span className="mono-label text-dim">The process</span>
            <span className="proc-count" aria-hidden="true">
              {String(Math.max(0, active) + 1).padStart(2, "0")} / 03
            </span>
          </div>
          <div className="proc-tabs" aria-hidden="true">
            {stages.map((s, i) => (
              <span key={s.key} className="proc-tab" data-active={!pinned || i === active}>
                <span className="proc-tab-num">0{i + 1}</span>
                {s.key}
              </span>
            ))}
          </div>
          <div className="proc-track" aria-hidden="true">
            <span className="proc-fill" style={{ transform: `scaleX(${pinned ? progress : 1})` }} />
          </div>
          <div className="proc-body" data-pinned={pinned}>
            {stages.map((s, i) => (
              <div
                key={s.key}
                className="proc-stage"
                data-active={!pinned || i === active}
                aria-hidden={pinned ? i !== active : undefined}
              >
                <h3 className="proc-title">{s.key}</h3>
                {s.body}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
