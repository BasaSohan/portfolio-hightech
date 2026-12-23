"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import type { Project } from "@/data/content";
import { SceneBoundary, supportsWebGL } from "@/components/three/scene-boundary";
import { isLowPowerDevice } from "@/lib/motion";

// The cover scenes load only when a slide near the active one needs them.
const ProjectCover3D = dynamic(() => import("@/components/project-cover-3d"), { ssr: false });

/**
 * Gate and pause wrapper for a project cover. No WebGL under 768px, with
 * reduced motion, on low-power devices, or when the cover is off-screen.
 */
export function ProjectCoverStage({ project, active }: { project: Project; active: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const reducedMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const compute = () =>
      setEnabled(mq.matches && !reducedMq.matches && !isLowPowerDevice() && supportsWebGL());
    compute();
    mq.addEventListener("change", compute);
    reducedMq.addEventListener("change", compute);
    return () => {
      mq.removeEventListener("change", compute);
      reducedMq.removeEventListener("change", compute);
    };
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      rootMargin: "120px 0px",
      threshold: 0.01,
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className="cover-3d" data-on={enabled && inView ? "true" : "false"} aria-hidden="true">
      {enabled && inView && (
        <SceneBoundary onError={() => setEnabled(false)}>
          <ProjectCover3D project={project} active={active} />
        </SceneBoundary>
      )}
    </div>
  );
}
