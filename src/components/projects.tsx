"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, ExternalLink, GitBranch, Layers3 } from "lucide-react";
import {
  motion,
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
import { TiltCard } from "@/components/tilt-card";
import { GithubIcon } from "@/components/brand-icons";
import { SharedCoverLink } from "@/components/motion/shared-cover-link";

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

function ResultsGrid({ project, compact }: { project: Project; compact?: boolean }) {
  return (
    <div className="grid grid-cols-2 border-t border-ivory/10">
      {project.results.map((r) => (
        <div key={r.label} className={`border-b border-ivory/10 ${compact ? "py-3 pr-4" : "py-3.5 pr-4"}`}>
          <div
            className={`font-display font-bold leading-none tracking-[-0.03em] ${
              compact ? "text-[1.15rem]" : "text-[1.3rem]"
            }`}
            style={{ color: project.accent }}
          >
            {r.value}
          </div>
          <div className={`mt-1.5 leading-tight text-dim ${compact ? "text-[0.66rem]" : "text-[0.7rem]"}`}>{r.label}</div>
        </div>
      ))}
    </div>
  );
}

function SpotlightCard({
  project,
  index,
  total,
  reverse,
}: {
  project: Project;
  index: number;
  total: number;
  /** Second feature mirrors the layout so the rhythm is editorial, not a list. */
  reverse?: boolean;
}) {
  const coverRef = useRef<HTMLDivElement>(null);
  const cs = caseStudies[project.slug];
  const track = trackOf(project);
  return (
    <Reveal y={44} scale={0.975}>
      <TiltCard className="card spotlight group relative" maxTilt={2}>
        <div className="grid lg:grid-cols-12">
          {/* cinematic cover */}
          <div
            ref={coverRef}
            className={`relative h-[250px] overflow-hidden sm:h-[340px] lg:col-span-7 lg:h-auto lg:min-h-[520px] ${
              reverse ? "lg:order-2" : ""
            }`}
          >
            <ProjectVisual project={project} uid="list" />
            <div
              className={`absolute inset-0 max-lg:hidden ${
                reverse
                  ? "bg-[linear-gradient(270deg,transparent_58%,#141820_100%)]"
                  : "bg-[linear-gradient(90deg,transparent_58%,#141820_100%)]"
              }`}
              aria-hidden="true"
            />
            <div className="absolute left-6 top-6 flex items-center gap-2.5">
              <span
                className="rounded-full border px-3 py-1.5 font-mono text-[0.66rem] uppercase tracking-[0.14em] backdrop-blur-md"
                style={{ borderColor: `${project.accent}66`, color: project.accent, background: "rgba(11,13,16,0.55)" }}
              >
                {project.category}
              </span>
            </div>
            <div className="absolute bottom-5 left-6 hidden items-end gap-3 sm:bottom-7 sm:left-8 sm:flex">
              <span className="font-display font-bold text-[5.6rem] leading-[0.8] tracking-[-0.03em] text-ivory/15" aria-hidden="true">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className="mb-1 font-mono text-[0.62rem] tracking-[0.16em] text-ivory/45 uppercase">
                / {String(total).padStart(2, "0")}
              </span>
            </div>
          </div>

          {/* editorial content */}
          <div
            className={`relative flex flex-col justify-center p-7 sm:p-9 lg:col-span-5 lg:p-10 xl:p-12 ${
              reverse ? "lg:order-1" : ""
            }`}
          >
            <div className="mb-5 flex items-center gap-3 font-mono text-[0.68rem] uppercase tracking-[0.14em] text-dim">
              <span className="text-matrix-blue">{trackLabel[track]}</span>
              <span className="h-px w-6 bg-ivory/20" aria-hidden="true" />
              <span>{project.year}</span>
            </div>

            <h3 className="font-display font-bold text-[2.15rem] leading-[0.96] tracking-[-0.03em] text-ivory sm:text-[2.65rem] xl:text-[3rem]">
              {project.title}
            </h3>
            <p className="mt-3.5 max-w-md font-mono text-[0.76rem] leading-relaxed tracking-wide text-slate">{project.subtitle}</p>
            <p className="mt-5 max-w-xl text-[0.95rem] leading-[1.75] text-muted">{project.summary}</p>
            <p className="mt-3.5 flex flex-wrap items-baseline gap-x-2.5 gap-y-1 text-[0.9rem] leading-relaxed text-ivory/90">
              <span className="font-mono text-[0.64rem] uppercase tracking-[0.14em] text-matrix-amber">Impact</span>
              <span>{project.impact}</span>
            </p>

            <div className="mt-7">
              <ResultsGrid project={project} />
            </div>

            <div className="mt-6 flex flex-wrap gap-1.5">
              {project.stack.slice(0, 4).map((s) => (
                <span key={s} className="chip">
                  {s}
                </span>
              ))}
              {project.stack.length > 4 && <span className="chip">+{project.stack.length - 4}</span>}
            </div>

            <div className="mt-7 flex flex-wrap items-center justify-between gap-3">
              <span className="inline-flex items-center gap-1.5 font-display text-[0.9rem] font-medium text-ivory transition-colors group-hover:text-matrix-green">
                Read the case study
                <ArrowUpRight
                  size={16}
                  className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                />
              </span>
              <GithubLink project={project} />
            </div>

            {cs && (
              <div className="mt-5 flex items-center gap-2 font-mono text-[0.68rem] tracking-wide text-dim">
                <Layers3 size={12} /> {cs.architecture.length}-layer architecture · {cs.workflow.length}-step workflow
              </div>
            )}
          </div>
        </div>

        <SharedCoverLink
          href={`/projects/${project.slug}`}
          label={`Open case study: ${project.title}`}
          className="absolute inset-0 z-10 rounded-[30px]"
          coverRef={coverRef}
        >
          <span className="sr-only">{project.title}</span>
        </SharedCoverLink>
      </TiltCard>
    </Reveal>
  );
}

/* ------------------------------------------------------------------
   Pinned showcase (desktop). One project is in focus at a time; scroll
   moves through the slides. It is a plain sticky stage with a Framer
   Motion scroll value, so there is no pin plugin and no layout jump.
   ------------------------------------------------------------------ */

function PinnedSlide({
  project,
  index,
  count,
  progress,
  active,
}: {
  project: Project;
  index: number;
  count: number;
  progress: MotionValue<number>;
  active: boolean;
}) {
  const coverRef = useRef<HTMLDivElement>(null);
  const seg = 1 / count;
  const inStart = index === 0 ? -0.01 : index * seg - seg * 0.24;
  const inEnd = index === 0 ? 0 : index * seg + seg * 0.04;
  const outStart = index === count - 1 ? 2 : (index + 1) * seg - seg * 0.24;
  const outEnd = index === count - 1 ? 3 : (index + 1) * seg + seg * 0.04;

  const opacity = useTransform(progress, [inStart, inEnd, outStart, outEnd], [0, 1, 1, 0]);
  const y = useTransform(progress, [inStart, inEnd], [34, 0]);

  return (
    <motion.div
      className="absolute inset-0"
      style={{ opacity, y }}
      aria-hidden={!active}
      inert={!active}
    >
      <TiltCard className="card spotlight group relative flex h-full flex-col" maxTilt={1.5}>
        <div className="grid h-full grid-cols-12">
          <div ref={coverRef} className="relative col-span-7 overflow-hidden rounded-l-[30px]">
            <ProjectVisual project={project} uid={`pin-${index}`} />
            <div
              className="absolute inset-0 bg-[linear-gradient(90deg,transparent_55%,#141820_100%)]"
              aria-hidden="true"
            />
            <div className="absolute left-6 top-6">
              <span
                className="rounded-full border px-3 py-1.5 font-mono text-[0.64rem] uppercase tracking-[0.14em] backdrop-blur-md"
                style={{ borderColor: `${project.accent}66`, color: project.accent, background: "rgba(11,13,16,0.55)" }}
              >
                {project.category}
              </span>
            </div>
            <div className="absolute bottom-6 left-7 flex items-end gap-3">
              <span className="font-display font-bold text-[6rem] leading-[0.78] tracking-[-0.03em] text-ivory/15" aria-hidden="true">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className="mb-1.5 font-mono text-[0.62rem] tracking-[0.16em] text-ivory/45 uppercase">
                / {String(count).padStart(2, "0")}
              </span>
            </div>
          </div>

          <div className="col-span-5 flex flex-col justify-center p-9 xl:p-12">
            <div className="mb-5 flex items-center gap-3 font-mono text-[0.66rem] uppercase tracking-[0.14em] text-dim">
              <span className="text-matrix-blue">{trackLabel[trackOf(project)]}</span>
              <span className="h-px w-6 bg-ivory/20" aria-hidden="true" />
              <span>{project.year}</span>
            </div>

            <h3 className="font-display font-bold text-[2.3rem] leading-[0.95] tracking-[-0.03em] text-ivory xl:text-[2.9rem]">
              {project.title}
            </h3>
            <p className="mt-3 font-mono text-[0.74rem] leading-relaxed tracking-wide text-slate">{project.subtitle}</p>
            <p className="mt-4 max-w-lg text-[0.94rem] leading-[1.7] text-muted [display:-webkit-box] [-webkit-line-clamp:3] [-webkit-box-orient:vertical] overflow-hidden">
              {project.summary}
            </p>
            <p className="mt-3 flex flex-wrap items-baseline gap-x-2.5 gap-y-1 text-[0.88rem] leading-relaxed text-ivory/90">
              <span className="font-mono text-[0.62rem] uppercase tracking-[0.14em] text-matrix-amber">Impact</span>
              <span>{project.impact}</span>
            </p>

            <div className="mt-6">
              <ResultsGrid project={project} compact />
            </div>

            <div className="mt-5 flex flex-wrap gap-1.5">
              {project.stack.slice(0, 4).map((s) => (
                <span key={s} className="chip">
                  {s}
                </span>
              ))}
              {project.stack.length > 4 && <span className="chip">+{project.stack.length - 4}</span>}
            </div>

            <div className="mt-6 flex items-center justify-between gap-3">
              <span className="inline-flex items-center gap-1.5 font-display text-[0.9rem] font-medium text-ivory transition-colors group-hover:text-matrix-green">
                Read the case study
                <ArrowUpRight
                  size={16}
                  className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                />
              </span>
              <GithubLink project={project} />
            </div>
          </div>
        </div>

        <SharedCoverLink
          href={`/projects/${project.slug}`}
          label={`Open case study: ${project.title}`}
          className="absolute inset-0 z-10 rounded-[30px]"
          coverRef={coverRef}
        >
          <span className="sr-only">{project.title}</span>
        </SharedCoverLink>
      </TiltCard>
    </motion.div>
  );
}

function PinnedShowcase({ items }: { items: Project[] }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  // Own scroll listener: one rAF per frame, no per-frame React render unless
  // the focused slide changes.
  const progress = useMotionValue(0);
  const smooth = useSpring(progress, { stiffness: 140, damping: 32, restDelta: 0.0005 });
  const [active, setActive] = useState(0);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    let frame = 0;

    const update = () => {
      frame = 0;
      const span = Math.max(1, el.offsetHeight - window.innerHeight);
      const p = Math.min(1, Math.max(0, -el.getBoundingClientRect().top / span));
      progress.set(p);
      const next = Math.min(items.length - 1, Math.max(0, Math.floor(p * items.length)));
      setActive((prev) => (prev === next ? prev : next));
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
  }, [items.length, progress]);

  return (
    <div
      ref={wrapRef}
      className="relative hidden lg:block"
      style={{ height: `${items.length * 90 + 60}vh` }}
      role="region"
      aria-label="Featured projects showcase"
    >
      <div className="sticky top-0 flex h-screen items-center overflow-hidden">
        <div className="container-x w-full">
          <div className="grid grid-cols-12 items-center gap-10">
            <div className="col-span-3">
              <div className="mono-label mb-6 flex items-center gap-2 !text-matrix-blue">
                <span className="eyebrow-dot" aria-hidden="true" /> In focus
              </div>
              <ol className="space-y-5">
                {items.map((p, i) => (
                  <li key={p.slug} className="transition-opacity duration-500" style={{ opacity: i === active ? 1 : 0.4 }}>
                    <div className="flex items-baseline gap-3">
                      <span className="font-mono text-[0.62rem] tracking-[0.16em] text-dim">{String(i + 1).padStart(2, "0")}</span>
                      <span className="font-display font-bold text-[1.4rem] leading-[1.05] tracking-[-0.03em] text-ivory">{p.title}</span>
                    </div>
                    <div className="mt-1.5 pl-[1.9rem] font-mono text-[0.6rem] uppercase tracking-[0.12em] text-dim">
                      {p.category}
                    </div>
                  </li>
                ))}
              </ol>
              <div className="mt-8 h-px w-full overflow-hidden bg-ivory/10">
                <motion.div
                  className="h-px origin-left bg-[linear-gradient(90deg,#00ff41,#ffaa00)]"
                  style={{ scaleX: reduced ? 1 : smooth }}
                />
              </div>
              <p className="mt-4 max-w-[220px] font-mono text-[0.6rem] leading-relaxed tracking-[0.06em] text-dim">
                Scroll to move through the work.
              </p>
            </div>

            <div className="relative col-span-9 h-[70vh]">
              {items.map((p, i) => (
                <PinnedSlide key={p.slug} project={p} index={i} count={items.length} progress={smooth} active={i === active} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ProjectCard({ project }: { project: Project }) {
  const coverRef = useRef<HTMLDivElement>(null);
  const track = trackOf(project);
  return (
    <Reveal className="h-full" y={30} scale={0.985}>
      <TiltCard className="card project-card group relative flex h-full flex-col" maxTilt={3}>
        <div ref={coverRef} className="relative h-[210px] overflow-hidden">
          <ProjectVisual project={project} />
          <div className="absolute left-5 top-5 flex items-center gap-2">
            <span
              className="rounded-full border px-3 py-1.5 font-mono text-[0.64rem] uppercase tracking-[0.14em] backdrop-blur-md"
              style={{ borderColor: `${project.accent}66`, color: project.accent, background: "rgba(11,13,16,0.55)" }}
            >
              {trackLabel[track]}
            </span>
          </div>
        </div>

        <div className="flex flex-1 flex-col p-6 sm:p-7">
          <div className="mb-3 flex items-center gap-3 font-mono text-[0.66rem] uppercase tracking-[0.14em] text-dim">
            <span>{project.category}</span>
            <span className="h-px w-5 bg-ivory/15" aria-hidden="true" />
            <span>{project.year}</span>
          </div>
          <h3 className="font-display text-[1.22rem] font-medium leading-snug tracking-tight text-ivory transition-colors duration-300 group-hover:text-white">
            {project.title}
          </h3>
          <p className="mt-2 font-mono text-[0.72rem] leading-relaxed tracking-wide text-slate">{project.subtitle}</p>
          <p className="mt-4 text-[0.89rem] leading-[1.7] text-muted">{project.summary}</p>
          <p className="mt-3 flex flex-wrap items-baseline gap-x-2 gap-y-1 text-[0.82rem] leading-relaxed text-ivory/85">
            <span className="font-mono text-[0.6rem] uppercase tracking-[0.12em] text-matrix-amber">Impact</span>
            <span>{project.impact}</span>
          </p>

          <div className="mt-5">
            <div className="grid grid-cols-2 border-t border-ivory/10">
              {project.results.slice(0, 2).map((r) => (
                <div key={r.label} className="border-b border-ivory/10 py-3 pr-3">
                  <div
                    className="font-display text-[1.12rem] font-bold leading-none tracking-[-0.03em]"
                    style={{ color: project.accent }}
                  >
                    {r.value}
                  </div>
                  <div className="mt-1.5 text-[0.68rem] leading-tight text-dim">{r.label}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-1.5">
            {project.stack.slice(0, 3).map((s) => (
              <span key={s} className="chip">
                {s}
              </span>
            ))}
            {project.stack.length > 3 && <span className="chip">+{project.stack.length - 3}</span>}
          </div>

          <div className="mt-auto flex items-center justify-between gap-3 pt-6">
            <span className="inline-flex items-center gap-1.5 font-display text-[0.84rem] font-medium text-ivory transition-colors group-hover:text-matrix-green">
              Case study
              <ArrowUpRight
                size={14}
                className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              />
            </span>
            <GithubLink project={project} />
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
      </TiltCard>
    </Reveal>
  );
}

export function Projects() {
  const [filter, setFilter] = useState<"All" | Track>("All");
  const visible = filter === "All" ? projects : projects.filter((p) => trackOf(p) === filter);
  const spotlights = visible.filter((p) => caseStudies[p.slug]?.spotlight);
  const rest = visible.filter((p) => !caseStudies[p.slug]?.spotlight);
  const pinned = spotlights.length > 1;

  return (
    <section
      id="projects"
      aria-labelledby="projects-title"
      className="relative overflow-x-clip border-y border-ivory/[0.07] bg-graphite py-28 md:py-40"
    >
      <div className="aurora right-[-18%] top-[8%] h-[480px] w-[480px] bg-matrix-green/10" aria-hidden="true" />
      <div className="container-x relative">
        <Reveal>
          <SectionHeading
            id="projects-title"
            index="03"
            eyebrow="Featured Projects"
            title="Selected work, built end to end."
            description="Ten flagship projects across AI, machine learning, data analytics and full-stack systems. Every case study covers the problem, objectives, architecture, workflow, challenges and the measured results."
            className="mb-8 md:mb-10"
          />
        </Reveal>
        <Reveal delay={0.08}>
          <div
            className="mb-10 flex flex-wrap items-center gap-2"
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
                  className={`inline-flex min-h-11 items-center rounded-full border px-4 font-mono text-[0.7rem] uppercase tracking-[0.14em] transition-all duration-300 ${
                    filter === f
                      ? "border-matrix-green bg-matrix-green font-semibold text-obsidian shadow-[0_10px_30px_-14px_rgba(0,255,65,0.75)]"
                      : "border-ivory/12 bg-ivory/[0.03] text-slate hover:border-ivory/30 hover:text-ivory"
                  }`}
                >
                  <span className="sm:hidden">{f === "All" ? "All" : f}</span>
                  <span className="hidden sm:inline">{f === "All" ? "All" : trackLabel[f]}</span>
                  <span className={filter === f ? "ml-1.5 text-obsidian/75" : "ml-1.5 text-dim"}>{count}</span>
                </button>
              );
            })}
            <span className="ml-auto hidden font-mono text-[0.68rem] tracking-[0.06em] text-dim lg:inline">
              Showing {visible.length} of {projects.length}
            </span>
          </div>
        </Reveal>

        <div key={filter} className="project-enter">
          {spotlights.length > 0 && (
            <>
              {pinned && <PinnedShowcase items={spotlights} />}
              <div className={`${pinned ? "lg:hidden" : ""} space-y-7`}>
                {spotlights.map((p, i) => (
                  <SpotlightCard
                    key={p.slug}
                    project={p}
                    index={i}
                    total={spotlights.length}
                    reverse={i % 2 === 1}
                  />
                ))}
              </div>
            </>
          )}
          {rest.length > 0 && (
            <div className={`grid gap-7 sm:grid-cols-2 ${spotlights.length > 0 ? "mt-7" : ""}`}>
              {rest.map((p) => (
                <ProjectCard key={p.slug} project={p} />
              ))}
            </div>
          )}
        </div>

        <Reveal>
          <div className="mt-20 flex flex-wrap items-end justify-between gap-4 border-t border-ivory/10 pt-10">
            <div>
              <div className="mono-label mb-3 flex items-center gap-2 !text-matrix-blue">
                <span className="eyebrow-dot" aria-hidden="true" /> More work
              </div>
              <h3 className="max-w-xl font-display font-bold text-[2.2rem] leading-[0.98] tracking-[-0.03em] sm:text-[2.8rem]">
                More repositories and experiments.
              </h3>
            </div>
            <a
              href="https://github.com/BasaSohan?tab=repositories"
              target="_blank"
              rel="noreferrer"
              className="btn btn-ghost text-xs"
            >
              View all 33 repositories <ExternalLink size={13} />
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
    </section>
  );
}
