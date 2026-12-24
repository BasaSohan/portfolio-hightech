"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  GitBranch,
  Layers3,
  Terminal,
} from "lucide-react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { moreProjects, projects, type Project } from "@/data/content";
import { caseStudies, trackLabel, type Track } from "@/data/case-studies";
import { Reveal, SectionHeading } from "@/components/reveal";
import { ProjectVisual } from "@/components/project-visual";
import { ProjectCoverStage } from "@/components/project-cover-stage";
import { GithubIcon } from "@/components/brand-icons";
import { SharedCoverLink } from "@/components/motion/shared-cover-link";
import { RepoStats } from "@/components/repo-stats";
import { CountUp } from "@/components/case-study/count-up";
import { TerminalModal } from "@/components/terminal-modal";
import { EASE_OUT } from "@/lib/motion";
import { inViewportBand } from "@/lib/viewport";

const filters: ("All" | Track)[] = ["All", "AI & ML", "Data Analytics", "Full-Stack"];

function trackOf(p: Project): Track {
  return caseStudies[p.slug]?.track ?? "Data Analytics";
}

function GithubLink({ project }: { project: Project }) {
  return (
    <a
      href={project.github}
      target="_blank"
      rel="noreferrer"
      aria-label={`${project.title} on GitHub`}
      className="relative z-20 grid h-11 w-11 place-items-center rounded-full border border-ivory/12 bg-ivory/[0.04] text-slate transition-colors hover:border-matrix-blue/70 hover:text-ivory"
    >
      <GithubIcon className="h-4 w-4" />
    </a>
  );
}

function ResultsGrid({ project }: { project: Project }) {
  return (
    <div className="grid grid-cols-2 border-t border-ivory/10">
      {project.results.slice(0, 4).map((r) => (
        <div key={r.label} className="border-b border-ivory/10 py-3 pr-4">
          <div
            className="font-display text-[1.2rem] font-bold leading-none tracking-[-0.03em]"
            style={{ color: project.accent }}
          >
            <CountUp value={r.value} />
          </div>
          <div className="mt-1.5 text-[0.68rem] leading-tight text-dim">{r.label}</div>
        </div>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------
   Animated 3D coverflow carousel. Every project is a slide; the active
   slide faces the viewer and its neighbours sit back in 3D space. The
   grid stack keeps the height equal to the tallest slide, so nothing
   jumps when the visitor moves between projects.
   ------------------------------------------------------------------ */

function CarouselSlide({
  project,
  index,
  total,
  offset,
  active,
  onViewCode,
  pointerX,
  pointerY,
}: {
  project: Project;
  index: number;
  total: number;
  /** Signed distance from the active slide on the shortest ring path. */
  offset: number;
  active: boolean;
  onViewCode: (project: Project) => void;
  pointerX: MotionValue<number>;
  pointerY: MotionValue<number>;
}) {
  const coverRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const glareX = useTransform(pointerX, [-1, 1], ["22%", "78%"]);
  const glareY = useTransform(pointerY, [-1, 1], ["22%", "78%"]);
  const glare = useMotionTemplate`radial-gradient(520px circle at ${glareX} ${glareY}, rgba(255, 255, 255, 0.09), transparent 58%)`;
  const cs = caseStudies[project.slug];
  const track = trackOf(project);
  const abs = Math.abs(offset);
  const x = offset === 0 ? "0%" : offset > 0 ? "52%" : "-52%";
  const rotateY = offset === 0 ? 0 : offset > 0 ? -34 : 34;
  const scale = offset === 0 ? 1 : Math.max(0.8, 0.92 - (abs - 1) * 0.04);
  const opacity = offset === 0 ? 1 : Math.max(0, 0.6 - (abs - 1) * 0.4);

  return (
    <motion.article
      className="pj-slide card spotlight group relative"
      data-active={active}
      aria-hidden={!active}
      inert={!active}
      style={
        {
          "--card-accent": project.accent,
          zIndex: active ? 5 : 4 - Math.min(abs, 3),
        } as CSSProperties
      }
      animate={reduced ? { opacity: active ? 1 : 0 } : { opacity, x, rotateY, scale, z: offset === 0 ? 0 : -140 }}
      transition={{ duration: 0.65, ease: EASE_OUT }}
    >
      {!reduced && (
        <motion.span
          aria-hidden="true"
          className="pj-glare"
          style={{ background: glare, opacity: active ? 1 : 0 }}
        />
      )}
      <div className="grid lg:grid-cols-12" data-spot>
        {/* cover */}
        <div
          ref={coverRef}
          className="relative h-[230px] overflow-hidden sm:h-[300px] lg:col-span-5 lg:h-auto lg:min-h-[560px]"
        >
          <ProjectVisual project={project} uid={`carousel-${index}`} />
          {Math.abs(offset) <= 2 && project.visual !== "text" && (
            <ProjectCoverStage project={project} active={active} />
          )}
          <div
            className="absolute inset-0 bg-[linear-gradient(90deg,transparent_58%,#13131b_100%)] max-lg:hidden"
            aria-hidden="true"
          />
          <div className="absolute left-5 top-5 flex items-center gap-2.5">
            <span
              className="rounded-full border px-3 py-1.5 font-mono text-[0.64rem] uppercase tracking-[0.14em] backdrop-blur-md"
              style={{ borderColor: `${project.accent}66`, color: project.accent, background: "rgba(11, 11, 16,0.55)" }}
            >
              {project.category}
            </span>
          </div>
          <div className="absolute right-5 top-5">
            <RepoStats github={project.github} active={active} />
          </div>
          <div className="absolute bottom-5 left-6 hidden items-end gap-3 sm:bottom-7 sm:left-8 sm:flex">
            <span
              className="font-display font-bold text-[5.6rem] leading-[0.8] tracking-[-0.03em] text-ivory/15"
              aria-hidden="true"
            >
              {String(index + 1).padStart(2, "0")}
            </span>
            <span className="mb-1 font-mono text-[0.62rem] uppercase tracking-[0.16em] text-ivory/45">
              / {String(total).padStart(2, "0")}
            </span>
          </div>
        </div>

        {/* editorial content */}
        <div className="relative flex flex-col justify-center p-6 sm:p-8 lg:col-span-7 lg:p-10">
          <div className="mb-4 flex flex-wrap items-center gap-x-3 gap-y-1.5 font-mono text-[0.66rem] uppercase tracking-[0.14em] text-dim">
            <span className="text-matrix-blue">{trackLabel[track]}</span>
            <span className="h-px w-6 bg-ivory/20" aria-hidden="true" />
            <span>{project.year}</span>
            {project.complexity && (
              <>
                <span className="h-px w-6 bg-ivory/20" aria-hidden="true" />
                <span className="text-matrix-amber">Complexity · {project.complexity}</span>
              </>
            )}
          </div>

          <h3 className="font-display text-[2rem] font-bold leading-[0.96] tracking-[-0.03em] text-ivory sm:text-[2.4rem] xl:text-[2.75rem]">
            {project.title}
          </h3>
          <p className="mt-3 max-w-lg font-mono text-[0.74rem] leading-relaxed tracking-wide text-slate">
            {project.subtitle}
          </p>
          <p className="mt-4 max-w-xl text-[0.94rem] leading-[1.7] text-muted">{project.summary}</p>
          <p className="mt-3 flex flex-wrap items-baseline gap-x-2.5 gap-y-1 text-[0.88rem] leading-relaxed text-ivory/90">
            <span className="font-mono text-[0.62rem] uppercase tracking-[0.14em] text-matrix-amber">Impact</span>
            <span className="pj-impact-text inline-block">{project.impact}</span>
          </p>

          <div className="mt-5">
            <ResultsGrid project={project} />
          </div>

          {project.challenges && project.challenges.length > 0 && (
            <p className="mt-4 flex items-baseline gap-2.5 text-[0.84rem] leading-snug text-muted">
              <span className="shrink-0 font-mono text-[0.6rem] uppercase tracking-[0.14em] text-matrix-blue">
                Hard part
              </span>
              <span className="line-clamp-2">{project.challenges[0]}</span>
            </p>
          )}

          <div className="mt-5 flex flex-wrap gap-1.5">
            {project.stack.slice(0, 4).map((s) => (
              <span key={s} className="chip">
                {s}
              </span>
            ))}
            {project.stack.length > 4 && <span className="chip">+{project.stack.length - 4}</span>}
          </div>

          <div className="relative z-20 mt-6 flex flex-wrap items-center gap-2.5">
            <button type="button" onClick={() => onViewCode(project)} className="btn btn-ghost !px-4 !py-2.5 text-xs">
              <Terminal size={14} /> View code
            </button>
            {project.demoUrl && (
              <a
                href={project.demoUrl}
                target="_blank"
                rel="noreferrer"
                className="btn btn-ghost !px-4 !py-2.5 text-xs"
              >
                <ExternalLink size={13} /> Live demo
              </a>
            )}
            <GithubLink project={project} />
            <span className="ml-auto inline-flex items-center gap-1.5 font-display text-[0.88rem] font-medium text-ivory transition-colors group-hover:text-matrix-green">
              Read the case study
              <ArrowUpRight
                size={16}
                className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              />
            </span>
          </div>

          {cs && (
            <div className="mt-4 flex items-center gap-2 font-mono text-[0.64rem] tracking-wide text-dim">
              <Layers3 size={12} aria-hidden="true" /> {cs.architecture.length}-layer architecture ·{" "}
              {cs.workflow.length}-step workflow
            </div>
          )}
        </div>
      </div>

      <SharedCoverLink
        href={`/projects/${project.slug}`}
        label={`Open case study: ${project.title}`}
        className="absolute inset-0 z-10 rounded-[24px]"
        coverRef={coverRef}
      >
        <span className="sr-only">{project.title}</span>
      </SharedCoverLink>
    </motion.article>
  );
}

function ProjectCarousel({
  items,
  onViewCode,
}: {
  items: Project[];
  onViewCode: (project: Project) => void;
}) {
  const [index, setIndex] = useState(0);
  const [pinEnabled, setPinEnabled] = useState(false);
  const reduced = useReducedMotion();
  const count = items.length;
  const safe = Math.min(index, Math.max(0, count - 1));

  const regionRef = useRef<HTMLDivElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const scaleRef = useRef<HTMLDivElement>(null);
  const programmaticRef = useRef<number | null>(null);
  const programmaticTimerRef = useRef<number | null>(null);

  // Subtle pointer parallax: the stage tilts a couple of degrees toward the
  // cursor and eases back on leave. Touch and reduced-motion users get none.
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const spring = { stiffness: 150, damping: 22, mass: 0.5 };
  const rotateY = useSpring(useTransform(pointerX, [-1, 1], [-2.2, 2.2]), spring);
  const rotateX = useSpring(useTransform(pointerY, [-1, 1], [1.8, -1.8]), spring);

  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (reduced || event.pointerType === "touch") return;
    const rect = event.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    pointerX.set(((event.clientX - rect.left) / rect.width) * 2 - 1);
    pointerY.set(((event.clientY - rect.top) / rect.height) * 2 - 1);
  };

  const onPointerLeave = () => {
    pointerX.set(0);
    pointerY.set(0);
  };

  // Desktop scroll-pin: the projects section locks to the viewport while the
  // page scroll walks through the cards, then releases to normal scroll.
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px) and (prefers-reduced-motion: no-preference)");
    const update = () => setPinEnabled(mq.matches && count > 1);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, [count]);

  // Scale the pinned carousel down on shorter laptop displays so the whole
  // card and its controls stay inside the viewport.
  useEffect(() => {
    if (!pinEnabled) return;
    const pin = pinRef.current;
    const inner = scaleRef.current;
    if (!pin || !inner) return;
    const updateScale = () => {
      const styles = window.getComputedStyle(pin);
      const padTop = parseFloat(styles.paddingTop) || 0;
      const padBottom = parseFloat(styles.paddingBottom) || 0;
      const available = pin.clientHeight - padTop - padBottom;
      const natural = inner.offsetHeight;
      if (available <= 0 || natural <= 0) return;
      const scale = Math.min(1, available / natural);
      inner.style.setProperty("--pj-scale", scale.toFixed(3));
    };
    updateScale();
    const observer = new ResizeObserver(updateScale);
    observer.observe(pin);
    observer.observe(inner);
    window.addEventListener("resize", updateScale);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", updateScale);
      inner.style.removeProperty("--pj-scale");
    };
  }, [pinEnabled, count]);

  // Map scroll progress through the sticky region to the active card.
  useEffect(() => {
    if (!pinEnabled || count < 2) return;
    const region = regionRef.current;
    const pin = pinRef.current;
    if (!region || !pin) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const extra = region.offsetHeight - pin.offsetHeight;
      if (extra <= 1) return;
      const rect = region.getBoundingClientRect();
      const progress = Math.min(1, Math.max(0, -rect.top / extra));
      const next = Math.min(count - 1, Math.floor(progress * count));
      if (programmaticRef.current !== null) {
        if (next === programmaticRef.current) programmaticRef.current = null;
        return;
      }
      setIndex((previous) => (previous === next ? previous : next));
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [pinEnabled, count]);

  useEffect(() => {
    return () => {
      if (programmaticTimerRef.current) window.clearTimeout(programmaticTimerRef.current);
    };
  }, []);

  const moveTo = useCallback(
    (nextIndex: number) => {
      if (count === 0) return;
      // The carousel is a ring: step past either end and it wraps to the other side.
      const clamped = ((nextIndex % count) + count) % count;
      setIndex(clamped);
      if (!pinEnabled) return;
      const region = regionRef.current;
      const pin = pinRef.current;
      if (!region || !pin) return;
      const extra = region.offsetHeight - pin.offsetHeight;
      if (extra <= 1) return;
      const regionTop = window.scrollY + region.getBoundingClientRect().top;
      const targetY = Math.round(regionTop + ((clamped + 0.5) / count) * extra);
      programmaticRef.current = clamped;
      if (programmaticTimerRef.current) window.clearTimeout(programmaticTimerRef.current);
      programmaticTimerRef.current = window.setTimeout(() => {
        programmaticRef.current = null;
      }, 1000);
      window.dispatchEvent(
        new CustomEvent("sb-scroll-to-y", { detail: { top: targetY, duration: 0.55 } }),
      );
    },
    [count, pinEnabled],
  );

  const go = useCallback(
    (direction: number) => {
      if (count < 2) return;
      const next = (((safe + direction) % count) + count) % count;
      moveTo(next);
      if (typeof navigator.vibrate === "function") navigator.vibrate(8);
    },
    [count, moveTo, safe],
  );

  const goToIndex = useCallback(
    (nextIndex: number) => {
      if (nextIndex === safe) return;
      moveTo(nextIndex);
      if (typeof navigator.vibrate === "function") navigator.vibrate(8);
    },
    [moveTo, safe],
  );

  const onKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      event.stopPropagation();
      go(-1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      event.stopPropagation();
      go(1);
    }
  };

  // While the carousel is in its pinned viewport band, left/right arrows drive
  // the carousel even when it does not hold keyboard focus. Nav defers arrow
  // keys to the arrow-owned widget in view, so this keeps them functional.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      if (document.documentElement.dataset.code === "1") return;
      if (document.querySelector('[role="dialog"]')) return;
      if (!inViewportBand(regionRef.current)) return;
      event.preventDefault();
      go(event.key === "ArrowRight" ? 1 : -1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go]);

  if (count === 0) {
    return (
      <p className="rounded-2xl border border-ivory/10 bg-ivory/[0.02] p-6 font-mono text-[0.72rem] tracking-[0.08em] text-muted">
        No projects in this track yet.
      </p>
    );
  }

  return (
    <div
      ref={regionRef}
      className={`pj-region ${pinEnabled ? "pj-region--pinned" : ""}`}
      style={
        pinEnabled
          ? ({ "--pj-pin-extra": `${(count - 1) * 60}svh` } as CSSProperties)
          : undefined
      }
    >
      <div ref={pinRef} className={pinEnabled ? "pj-pin" : undefined}>
        <div ref={scaleRef} className={pinEnabled ? "pj-pin-inner" : undefined}>
          <div
            data-arrow-owner="projects"
            data-carousel
            tabIndex={0}
            role="region"
            aria-roledescription="carousel"
            aria-label="Featured projects. Scroll or use the left and right arrow keys to change project."
            onKeyDown={onKeyDown}
            onPointerMove={onPointerMove}
            onPointerLeave={onPointerLeave}
            className="rounded-[28px] outline-none focus-visible:ring-2 focus-visible:ring-matrix-green/70 focus-visible:ring-offset-4 focus-visible:ring-offset-graphite"
          >
            <motion.div
              className="pj-stage"
              style={{ rotateX, rotateY, transformPerspective: 1800 }}
            >
              {items.map((project, i) => {
                // Shortest signed distance on the ring, so the wrap-around slide
                // enters from the correct side instead of sliding across the stage.
                const raw = i - safe;
                const offset = raw > count / 2 ? raw - count : raw < -count / 2 ? raw + count : raw;
                return (
                  <CarouselSlide
                    key={project.slug}
                    project={project}
                    index={i}
                    total={count}
                    offset={offset}
                    active={i === safe}
                    onViewCode={onViewCode}
                    pointerX={pointerX}
                    pointerY={pointerY}
                  />
                );
              })}
            </motion.div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  className="carousel-arrow"
                  aria-label="Previous project"
                  disabled={count < 2}
                  onClick={() => go(-1)}
                >
                  <ChevronLeft size={18} />
                </button>
                <button
                  type="button"
                  className="carousel-arrow"
                  aria-label="Next project"
                  disabled={count < 2}
                  onClick={() => go(1)}
                >
                  <ChevronRight size={18} />
                </button>
                <span className="ml-2 font-mono text-[0.66rem] tracking-[0.14em] text-dim" aria-live="polite">
                  {String(safe + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-0.5" role="group" aria-label="Choose a project">
                {items.map((p, i) => (
                  <button
                    key={p.slug}
                    type="button"
                    className="carousel-dot"
                    aria-label={`Show ${p.title}`}
                    aria-current={i === safe ? "true" : undefined}
                    data-active={i === safe}
                    onClick={() => goToIndex(i)}
                  />
                ))}
              </div>

              <span className="hidden font-mono text-[0.62rem] tracking-[0.12em] text-dim sm:inline">
                Scroll or ← → to change project
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function Projects() {
  const [filter, setFilter] = useState<"All" | Track>("All");
  const [codeProject, setCodeProject] = useState<Project | null>(null);
  const reduced = useReducedMotion();
  const closeCode = useCallback(() => setCodeProject(null), []);
  const visible = filter === "All" ? projects : projects.filter((p) => trackOf(p) === filter);

  return (
    <section
      id="projects"
      aria-labelledby="projects-title"
      className="relative overflow-x-clip border-y border-ivory/[0.07] bg-graphite py-28 md:py-40"
    >
      <div className="aurora right-[-18%] top-[8%] h-[480px] w-[480px] bg-matrix-green/10" aria-hidden="true" />
      <div className="container-x relative">
        <div data-handoff>
        <Reveal>
          <SectionHeading
            id="projects-title"
            index="04"
            eyebrow="Featured Projects"
            title="Selected work, built end to end."
            description="Eleven flagship projects across AI, machine learning, data analytics and full-stack systems. Move through the carousel; every case study covers the problem, objectives, architecture, workflow, challenges and the measured results."
            className="mb-8 md:mb-10"
          />
        </Reveal>
        </div>
        <Reveal delay={0.08}>
          <div
            className="mb-8 flex flex-wrap items-center gap-2"
            role="group"
            aria-label="Filter projects by track"
          >
            {filters.map((f) => {
              const count = f === "All" ? projects.length : projects.filter((p) => trackOf(p) === f).length;
              return (
                <button
                  key={f}
                  type="button"
                  aria-pressed={filter === f}
                  onClick={() => setFilter(f)}
                  className={`relative inline-flex min-h-11 items-center overflow-hidden rounded-full border px-4 font-mono text-[0.7rem] uppercase tracking-[0.14em] transition-colors duration-300 ${
                    filter === f
                      ? "border-matrix-green font-semibold text-obsidian"
                      : "border-ivory/12 bg-ivory/[0.03] text-slate hover:border-ivory/30 hover:text-ivory"
                  }`}
                >
                  {filter === f &&
                    (reduced ? (
                      <span className="absolute inset-0 rounded-full bg-matrix-green" aria-hidden="true" />
                    ) : (
                      <motion.span
                        layoutId="project-filter-pill"
                        className="absolute inset-0 rounded-full bg-matrix-green shadow-[0_10px_30px_-14px_rgba(201,255,61,0.75)]"
                        transition={{ type: "spring", stiffness: 420, damping: 36 }}
                        aria-hidden="true"
                      />
                    ))}
                  <span className="relative z-10 sm:hidden">{f === "All" ? "All" : f}</span>
                  <span className="relative z-10 hidden sm:inline">{f === "All" ? "All" : trackLabel[f]}</span>
                  <span className={filter === f ? "relative z-10 ml-1.5 text-obsidian/70" : "relative z-10 ml-1.5 text-dim"}>
                    {count}
                  </span>
                </button>
              );
            })}
            <span className="ml-auto hidden font-mono text-[0.68rem] tracking-[0.06em] text-dim lg:inline">
              Showing {visible.length} of {projects.length}
            </span>
          </div>
        </Reveal>

        <ProjectCarousel key={filter} items={visible} onViewCode={setCodeProject} />

        <Reveal>
          <div className="mt-20 flex flex-wrap items-end justify-between gap-4 border-t border-ivory/10 pt-10">
            <div>
              <div className="mono-label mb-3 flex items-center gap-2 !text-matrix-blue">
                <span className="eyebrow-dot" aria-hidden="true" /> More work
              </div>
              <h3 className="max-w-xl font-display text-[2.2rem] font-bold leading-[0.98] tracking-[-0.03em] sm:text-[2.8rem]">
                More repositories and experiments.
              </h3>
            </div>
            <a
              href="https://github.com/BasaSohan?tab=repositories"
              target="_blank"
              rel="noreferrer"
              className="btn btn-ghost text-xs"
            >
              View all 27 repositories <ExternalLink size={13} />
            </a>
          </div>

          <ul className="mt-8 grid gap-x-10 sm:grid-cols-2">
            {moreProjects.map((item, i) => (
              <li key={item.name} className="border-t border-ivory/[0.08]">
                <Reveal delay={(i % 2) * 0.04}>
                  <a href={item.url} target="_blank" rel="noreferrer" className="group flex items-start gap-4 py-5">
                    <span className="mt-0.5 font-mono text-[0.62rem] tracking-[0.14em] text-dim">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="flex-1">
                      <span className="flex items-center gap-2 font-display text-[1rem] font-medium text-ivory transition-colors group-hover:text-matrix-green">
                        <GitBranch size={13} className="text-dim" /> {item.name}
                      </span>
                      <span className="mt-1.5 block text-[0.86rem] leading-relaxed text-muted">{item.desc}</span>
                      <span className="mt-2.5 block font-mono text-[0.62rem] tracking-[0.06em] text-dim">{item.tech}</span>
                    </span>
                    <ArrowUpRight
                      size={16}
                      className="mt-1 shrink-0 text-dim transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-matrix-green"
                    />
                  </a>
                </Reveal>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>

      {codeProject && <TerminalModal project={codeProject} onClose={closeCode} />}
    </section>
  );
}
