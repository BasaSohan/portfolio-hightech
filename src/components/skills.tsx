"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { motion, useReducedMotion } from "framer-motion";
import { MousePointer2 } from "lucide-react";
import { skillCategories } from "@/data/skills";
import { EASE_OUT, isLowPowerDevice } from "@/lib/motion";
import { useFocusMode } from "@/lib/focus-mode";
import { useCodeMode } from "@/lib/code-mode";
import { Reveal, SectionHeading } from "@/components/reveal";
import { SceneBoundary, supportsWebGL } from "@/components/three/scene-boundary";
import type { SkillHover } from "@/components/three/skills-scene";

// The 3D scene is lazy-loaded only on capable desktop browsers when in view.
const SkillsScene = dynamic(() => import("@/components/three/skills-scene"), {
  ssr: false,
});

/** 2D fallback and progressive-enhancement view when WebGL is off or not ready. */
function Skills2DFallback({
  activeId,
  onSelect,
}: {
  activeId: string;
  onSelect: (id: string) => void;
}) {
  const reduced = useReducedMotion();
  return (
    <div className="skills-2d-grid relative" role="group" aria-label="Skill clusters">
      {skillCategories.map((cat, i) => {
        const isActive = cat.id === activeId;
        return (
          <motion.button
            key={cat.id}
            type="button"
            className="skills-2d-card"
            data-active={isActive}
            aria-pressed={isActive}
            onClick={() => onSelect(cat.id)}
            initial={reduced ? false : { opacity: 0, y: 14 }}
            whileInView={reduced ? undefined : { opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px 0px" }}
            transition={{ duration: 0.55, delay: i * 0.04, ease: EASE_OUT }}
            style={isActive ? { borderColor: `${cat.color}66`, background: `${cat.color}12` } : undefined}
          >
            <span className="card-top">
              <span
                className="h-2 w-2 rounded-full"
                style={{ background: cat.color, boxShadow: `0 0 10px ${cat.color}` }}
                aria-hidden="true"
              />
              {cat.name}
              <span className="card-count">{String(cat.skills.length).padStart(2, "0")}</span>
            </span>
            <span className="card-preview">{cat.skills.slice(0, 3).join(" · ")}</span>
          </motion.button>
        );
      })}
    </div>
  );
}

export function Skills() {
  const [activeId, setActiveId] = useState(skillCategories[0].id);
  const [focusId, setFocusId] = useState<string | null>(null);
  const [hover, setHover] = useState<SkillHover | null>(null);
  const [can3d, setCan3d] = useState(false);
  const [inView, setInView] = useState(false);
  const [sceneMounted, setSceneMounted] = useState(false);
  const [sceneReady, setSceneReady] = useState(false);
  const [stageActive, setStageActive] = useState(true);
  const [focusMode] = useFocusMode();
  const [codeMode] = useCodeMode();
  const stageRef = useRef<HTMLDivElement>(null);
  const labelsRef = useRef<HTMLDivElement>(null);

  const totalSkills = useMemo(
    () => skillCategories.reduce((sum, c) => sum + c.skills.length, 0),
    [],
  );

  const active = skillCategories.find((c) => c.id === activeId) ?? skillCategories[0];
  const activeIndex = skillCategories.findIndex((c) => c.id === active.id);

  const select = useCallback((id: string) => {
    setActiveId(id);
    setFocusId(id);
    setHover(null);
  }, []);
  const showOverview = useCallback(() => {
    setFocusId(null);
    setHover(null);
  }, []);

  // Escape springs the camera back to the overview framing.
  useEffect(() => {
    if (!focusId) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setFocusId(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [focusId]);
  const handleHover = useCallback((info: SkillHover | null) => setHover(info), []);
  const handleReady = useCallback(() => setSceneReady(true), []);

  // Capability check: desktop width, WebGL available, reduced motion off.
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const reducedMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const compute = () =>
      setCan3d(mq.matches && !reducedMq.matches && !isLowPowerDevice() && supportsWebGL());
    compute();
    mq.addEventListener("change", compute);
    reducedMq.addEventListener("change", compute);
    return () => {
      mq.removeEventListener("change", compute);
      reducedMq.removeEventListener("change", compute);
    };
  }, []);

  // Start mounting the scene only when the section is close to the viewport.
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setInView(true);
          io.disconnect();
        }
      },
      { rootMargin: "240px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Pause the render loop whenever the stage leaves the viewport.
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => setStageActive(entry.isIntersecting),
      { threshold: 0.02 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Mount after idle so the rest of the page paints first. Focus mode keeps
  // the readable 2D card list instead of a frozen canvas.
  useEffect(() => {
    if (!can3d || !inView || focusMode || codeMode) {
      setSceneMounted(false);
      setSceneReady(false);
      return;
    }
    let cancelled = false;
    const start = () => {
      if (!cancelled) setSceneMounted(true);
    };
    const w = window as unknown as {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    let idleId = 0;
    let timeoutId = 0;
    if (w.requestIdleCallback) {
      idleId = w.requestIdleCallback(start, { timeout: 1200 });
    } else {
      timeoutId = window.setTimeout(start, 350);
    }
    return () => {
      cancelled = true;
      if (idleId && w.cancelIdleCallback) w.cancelIdleCallback(idleId);
      if (timeoutId) window.clearTimeout(timeoutId);
    };
  }, [can3d, inView, focusMode, codeMode]);

  const show3d = can3d && sceneMounted && sceneReady && !focusMode && !codeMode;

  return (
    <section
      id="skills"
      aria-labelledby="skills-title"
      className="relative overflow-hidden bg-obsidian py-28 md:py-40"
    >
      <div className="aurora left-[-14%] top-1/4 h-[440px] w-[440px] bg-matrix-green/10" aria-hidden="true" />
      <div className="container-x relative">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end" data-handoff>
          <Reveal>
            <SectionHeading
              id="skills-title"
              index="03"
              eyebrow="Technical Skills"
              title="A living map of the stack."
              description="Ten skill clusters connected around the work they come from. Open a cluster to see the technologies inside it. Every technology here appears in a real project or role."
            />
          </Reveal>
          <Reveal delay={0.1}>
            <div className="mb-12 hidden items-center gap-3 font-mono text-[0.68rem] tracking-[0.12em] text-dim uppercase lg:flex md:mb-16">
              <span className="eyebrow-dot" aria-hidden="true" />
              {skillCategories.length} clusters · {totalSkills} technologies
            </div>
          </Reveal>
        </div>

        {/* Category pills for phones and tablets, where the side rail is hidden. */}
        <div className="mb-4 flex gap-2 overflow-x-auto pb-1 lg:hidden" role="group" aria-label="Skill categories">
          {skillCategories.map((cat) => {
            const isActive = cat.id === active.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => select(cat.id)}
                aria-pressed={isActive}
                className="shrink-0 rounded-full border px-3.5 py-2 font-mono text-[0.62rem] tracking-[0.12em] uppercase transition-colors"
                style={
                  isActive
                    ? { borderColor: `${cat.color}88`, background: `${cat.color}1c`, color: "#f3f0e8" }
                    : { borderColor: "rgba(243,240,232,0.12)", color: "var(--color-slate)" }
                }
              >
                {cat.name}
              </button>
            );
          })}
        </div>

        <Reveal scale={0.96}>
          <div className="skills-universe">
            {/* category rail (desktop) */}
            <aside className="skills-rail" aria-label="Skill categories">
              {skillCategories.map((cat, i) => {
                const isActive = cat.id === active.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    className="skills-rail-btn"
                    data-active={isActive}
                    aria-pressed={isActive}
                    onClick={() => select(cat.id)}
                    style={
                      isActive
                        ? {
                            background: `linear-gradient(90deg, ${cat.color}22, ${cat.color}08)`,
                            borderColor: `${cat.color}44`,
                            color: "#f3f0e8",
                          }
                        : undefined
                    }
                  >
                    <span className="dot" style={{ color: cat.color }} aria-hidden="true" />
                    <span className="truncate">{cat.name}</span>
                    <span className="idx">{String(i + 1).padStart(2, "0")}</span>
                  </button>
                );
              })}
            </aside>

            {/* 3D stage with 2D fallback */}
            <div
              className="skills-stage"
              ref={stageRef}
              data-3d={show3d}
            >
              <div
                className="absolute inset-0 bg-[radial-gradient(ellipse_58%_58%_at_50%_46%,rgba(122,107,255,0.16),transparent_70%)]"
                aria-hidden="true"
              />
              <div className="bg-grid absolute inset-0 opacity-40" aria-hidden="true" />

              {sceneMounted && can3d && !focusMode && (
                <div className="skills-stage-canvas" aria-hidden="true">
                  <SceneBoundary
                    onError={() => {
                      setCan3d(false);
                      setSceneMounted(false);
                    }}
                  >
                    <SkillsScene
                      categories={skillCategories}
                      activeId={active.id}
                      onSelect={select}
                      onHoverSkill={handleHover}
                      onReady={handleReady}
                      active={stageActive && !focusMode}
                      labelsRef={labelsRef}
                      focusId={focusId}
                    />
                  </SceneBoundary>
                </div>
              )}

              {show3d && (
                <div ref={labelsRef} className="skills-3d-labels" aria-hidden="true">
                  {skillCategories.map((cat) => (
                    <span key={cat.id} className="skill3d-label" data-active="false">
                      {cat.short}
                    </span>
                  ))}
                </div>
              )}

              {!show3d && <Skills2DFallback activeId={active.id} onSelect={select} />}

              <div
                className="skills-hover-chip"
                style={hover ? { borderColor: `${hover.color}66` } : undefined}
                aria-hidden="true"
              >
                {hover ? (
                  <>
                    <span
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ background: hover.color, boxShadow: `0 0 8px ${hover.color}` }}
                    />
                    {hover.skill}
                  </>
                ) : (
                  <>
                    <MousePointer2 size={12} /> Hover a node · click a cluster · drag to rotate
                  </>
                )}
              </div>

              {show3d && focusId && (
                <button type="button" className="skills-overview-btn" onClick={showOverview}>
                  ← Overview
                </button>
              )}

              {show3d && (
                <span className="skills-stage-hint mono-label !text-[0.6rem] text-dim" aria-hidden="true">
                  {active.name} cluster expanded
                </span>
              )}
            </div>

            {/* information panel */}
            <aside className="skills-panel" aria-live="polite" aria-label={`${active.name} details`}>
              <div key={active.id} className="skills-panel-enter flex h-full flex-col">
                <div className="mb-6 flex items-center justify-between gap-3">
                  <span
                    className="font-mono text-[0.64rem] uppercase tracking-[0.18em]"
                    style={{ color: active.color }}
                  >
                    Cluster {String(activeIndex + 1).padStart(2, "0")}
                  </span>
                  <span className="chip">{active.skills.length} technologies</span>
                </div>

                <div
                  className="mb-5 h-[3px] w-12 rounded-full"
                  style={{ background: `linear-gradient(90deg, ${active.color}, transparent)` }}
                  aria-hidden="true"
                />

                <h3 className="font-display font-bold text-[2.05rem] leading-[0.98] tracking-[-0.03em] text-ivory">
                  {active.name}
                </h3>
                <p className="mt-2.5 font-mono text-[0.64rem] leading-relaxed tracking-wide text-slate">
                  {active.tagline}
                </p>
                <p className="mt-4 text-[0.9rem] leading-[1.75] text-muted">{active.description}</p>

                <div className="mt-6">
                  <div className="mono-label mb-3 !text-[0.6rem] text-dim">Technologies</div>
                  <ul className="flex flex-wrap gap-1.5">
                    {active.skills.map((s) => (
                      <li key={s}>
                        <span
                          className="chip skills-panel-chip"
                          style={{
                            borderColor: `${active.color}44`,
                            background: `${active.color}12`,
                          }}
                        >
                          {s}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <p className="mt-auto pt-7 font-mono text-[0.68rem] leading-relaxed tracking-wide text-slate">
                  No proficiency scores or ratings. Each tool is listed only where it is used in a repository or role.
                </p>
              </div>
            </aside>
          </div>
        </Reveal>

        <Reveal delay={0.08}>
          <p className="mt-6 font-mono text-[0.68rem] tracking-[0.06em] text-slate/80">
            {skillCategories.length} clusters · {totalSkills} verified technologies · sources: github.com/BasaSohan
            repositories and LinkedIn profile data
          </p>
        </Reveal>
      </div>
    </section>
  );
}
