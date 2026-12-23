import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Circle,
  FileCode2,
  Images,
  Layers,
  Lightbulb,
  ListChecks,
  Target,
  TriangleAlert,
  Workflow,
  Wrench,
} from "lucide-react";
import { projects } from "@/data/content";
import { caseStudies, trackLabel } from "@/data/case-studies";
import { ProjectVisual } from "@/components/project-visual";
import { ProjectCoverStage } from "@/components/project-cover-stage";
import { Reveal } from "@/components/reveal";
import { ArchitectureDiagram } from "@/components/case-study/architecture-diagram";
import { CountUp } from "@/components/case-study/count-up";
import { ReadingProgress } from "@/components/case-study/reading-progress";
import { CaseStudyToc, type TocItem } from "@/components/case-study/toc";
import { CodeViewer } from "@/components/case-study/code-viewer";
import { ProcessStrip } from "@/components/case-study/process-strip";
import { snippets } from "@/data/snippets";
import { GithubIcon } from "@/components/brand-icons";

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = projects.find((p) => p.slug === slug);
  if (!project) return { title: "Project not found" };
  return {
    title: project.title,
    description: project.summary,
    openGraph: {
      title: `${project.title} — Sohan Basa`,
      description: project.summary,
      type: "article",
    },
  };
}

function SectionHead({
  index,
  title,
  icon,
}: {
  index: string;
  title: string;
  icon?: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex items-center gap-3">
      <span className="font-mono text-[0.64rem] uppercase tracking-[0.18em] text-matrix-blue">{index}</span>
      <span className="h-px w-6 bg-ivory/20" aria-hidden="true" />
      {icon}
      <h2 className="font-display text-[1.8rem] font-bold leading-none tracking-[-0.03em] sm:text-[2.2rem]">{title}</h2>
    </div>
  );
}

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = projects.find((p) => p.slug === slug);
  if (!project) notFound();

  const cs = caseStudies[slug];
  const track = cs?.track ?? "Data Analytics";
  const index = projects.findIndex((p) => p.slug === slug);
  const next = projects[(index + 1) % projects.length];

  const hasGallery = !!cs && cs.gallery.length > 0;
  const hasSnippet = !!snippets[slug];
  const pad = (n: number) => String(n).padStart(2, "0");
  let sectionNo = 10;
  const galleryIndex = hasGallery ? pad(++sectionNo) : null;
  const sourceIndex = hasSnippet ? pad(++sectionNo) : null;
  const linksIndex = pad(++sectionNo);

  const toc: TocItem[] = [
    { id: "overview", label: "Overview", index: "01" },
    { id: "problem", label: "Problem statement", index: "02" },
    { id: "objectives", label: "Objectives", index: "03" },
    { id: "role", label: "Role & contributions", index: "04" },
    { id: "architecture", label: "Architecture", index: "05" },
    { id: "stack", label: "Technology stack", index: "06" },
    { id: "workflow", label: "Workflow", index: "07" },
    { id: "features", label: "Key features", index: "08" },
    { id: "challenges", label: "Challenges & solutions", index: "09" },
    { id: "results", label: "Results & outcomes", index: "10" },
    ...(galleryIndex ? [{ id: "gallery", label: "Gallery", index: galleryIndex }] : []),
    ...(sourceIndex ? [{ id: "source", label: "Source excerpt", index: sourceIndex }] : []),
    { id: "links", label: "Links", index: linksIndex },
  ];

  return (
    <>
      <ReadingProgress />
      <main id="main-content" tabIndex={-1} className="relative bg-obsidian pt-32">
        <div className="bg-grid absolute inset-x-0 top-0 h-[620px] opacity-60" aria-hidden="true" />
        <div className="aurora right-[-15%] top-[6%] h-[440px] w-[440px] bg-matrix-green/10" aria-hidden="true" />

        <div className="container-x relative">
          <Reveal>
            <Link href="/#projects" className="inline-flex min-h-11 items-center gap-2 font-mono text-[0.72rem] tracking-[0.06em] text-slate transition-colors hover:text-ivory">
              <ArrowLeft size={14} /> All projects
            </Link>
          </Reveal>

          {/* ---------- Editorial header ---------- */}
          <header className="mt-8">
            <Reveal>
              <div className="mb-5 flex flex-wrap items-center gap-3">
                <span
                  className="rounded-full border px-3 py-1 font-mono text-[0.66rem] uppercase tracking-[0.14em]"
                  style={{ borderColor: `${project.accent}55`, color: project.accent, background: `${project.accent}12` }}
                >
                  {project.category}
                </span>
                <span className="rounded-full border border-ivory/10 bg-ivory/[0.03] px-3 py-1 font-mono text-[0.66rem] uppercase tracking-[0.14em] text-muted">
                  {trackLabel[track]}
                </span>
                <span className="font-mono text-[0.7rem] uppercase tracking-[0.14em] text-dim">{project.year}</span>
              </div>

              <h1
                id="cs-title"
                className="max-w-5xl font-display text-[2.6rem] font-bold leading-[0.94] tracking-[-0.03em] sm:text-[3.7rem] lg:text-[4.8rem]"
              >
                {project.title}
              </h1>
              <p className="mt-4 max-w-2xl text-[1.05rem] leading-relaxed text-muted">{project.subtitle}</p>
              <p className="mt-4 max-w-2xl text-[1rem] leading-relaxed text-ivory/85">{project.summary}</p>
              <p className="mt-4 flex max-w-2xl flex-wrap items-baseline gap-x-3 gap-y-1 text-[0.98rem] leading-relaxed text-ivory">
                <span className="font-mono text-[0.66rem] uppercase tracking-[0.14em] text-matrix-amber">Impact</span>
                <span>{project.impact}</span>
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <a href={project.github} target="_blank" rel="noreferrer" className="btn btn-primary btn-sheen">
                  <GithubIcon className="h-4 w-4" /> View on GitHub
                </a>
                <Link href="/#contact" className="btn btn-ghost">
                  Discuss this project <ArrowUpRight size={15} />
                </Link>
              </div>
            </Reveal>

            {/* cinematic cover: the card cover morphs into this frame */}
            <div
              data-shared-cover
              className="relative mt-10 h-[260px] overflow-hidden rounded-[30px] border border-ivory/10 sm:h-[340px] lg:h-[430px]"
              style={{ viewTransitionName: "project-cover" }}
            >
              <ProjectVisual project={project} />
              {project.visual !== "text" && <ProjectCoverStage project={project} active />}
              <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_45%,rgba(11,11,16,0.92)_100%)]" aria-hidden="true" />
              <div className="absolute inset-x-4 bottom-4 sm:inset-x-6 sm:bottom-6">
                <div className="glass grid grid-cols-2 gap-x-3 gap-y-4 rounded-2xl px-4 py-4 sm:grid-cols-4 sm:px-6">
                  {project.results.map((r) => (
                    <div key={r.label}>
                      <CountUp
                        value={r.value}
                        className="font-display text-[1.35rem] font-bold leading-none tracking-[-0.03em] sm:text-[1.65rem]"
                        style={{ color: project.accent }}
                      />
                      <div className="mt-1.5 text-[0.72rem] leading-tight text-muted">{r.label}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </header>

          {/* Pinned process: Problem → Approach → Results */}
          <ProcessStrip project={project} />

          {/* ---------- Body ---------- */}
          <div className="mt-16 grid gap-12 pb-24 lg:grid-cols-[210px_minmax(0,1fr)] lg:gap-14 xl:gap-20">
            <aside className="hidden lg:block">
              <CaseStudyToc items={toc} />
            </aside>

            <article aria-labelledby="cs-title" className="prose-dark min-w-0 space-y-20">
              {/* 01 Overview */}
              <section id="overview" className="scroll-mt-28">
                <SectionHead index="01" title="Project overview" />
                <p className="max-w-3xl text-[1.02rem] leading-relaxed text-ivory/85">{project.summary}</p>
                <div className="mt-6 grid gap-3 sm:grid-cols-3">
                  {[
                    { k: "Category", v: project.category },
                    { k: "Track", v: trackLabel[track] },
                    { k: "Year", v: project.year },
                  ].map((m) => (
                    <div key={m.k} className="rounded-xl border border-ivory/[0.08] bg-graphite/50 px-4 py-3.5">
                      <div className="mono-label text-dim">{m.k}</div>
                      <div className="mt-1 text-[0.9rem] text-ivory/90">{m.v}</div>
                    </div>
                  ))}
                </div>
              </section>

              {/* 02 Problem */}
              <section id="problem" className="scroll-mt-28">
                <SectionHead index="02" title="Problem statement" icon={<Circle size={15} className="text-matrix-blue" />} />
                <p className="max-w-3xl text-[1rem] leading-relaxed text-muted">{project.problem}</p>
              </section>

              {/* 03 Objectives */}
              {cs && (
                <section id="objectives" className="scroll-mt-28">
                  <SectionHead index="03" title="Project objectives" icon={<Target size={17} className="text-matrix-blue" />} />
                  <ul className="grid gap-3 sm:grid-cols-2">
                    {cs.objectives.map((o, i) => (
                      <li key={o} className="flex gap-3 rounded-xl border border-ivory/[0.08] bg-graphite/50 px-4 py-4">
                        <span className="font-mono text-[0.68rem] text-dim">{String(i + 1).padStart(2, "0")}</span>
                        <span className="text-[0.92rem] leading-relaxed text-ivory/85">{o}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {/* 04 Role */}
              <section id="role" className="scroll-mt-28">
                <SectionHead index="04" title="My role & contributions" icon={<ListChecks size={17} className="text-matrix-blue" />} />
                <p className="mb-5 max-w-3xl text-[0.98rem] leading-relaxed text-muted">{project.contribution}</p>
                {cs && (
                  <ul className="space-y-3">
                    {cs.contributions.map((c) => (
                      <li key={c} className="flex gap-3">
                        <CheckCircle2 size={16} className="mt-1 shrink-0 text-matrix-blue" />
                        <span className="text-[0.94rem] leading-relaxed text-ivory/85">{c}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              {/* 05 Architecture */}
              {cs && (
                <section id="architecture" className="scroll-mt-28">
                  <SectionHead index="05" title="Technical architecture" icon={<Layers size={17} className="text-matrix-blue" />} />
                  <p className="mb-6 max-w-3xl text-[0.98rem] leading-relaxed text-muted">{cs.architectureSummary}</p>
                  <Reveal>
                    <ArchitectureDiagram layers={cs.architecture} accent={project.accent} />
                  </Reveal>
                  <p className="mt-3 font-mono text-[0.66rem] tracking-wide text-dim">
                    Data flows left to right on desktop and top to bottom on small screens.
                  </p>
                </section>
              )}

              {/* 06 Stack */}
              <section id="stack" className="scroll-mt-28">
                <SectionHead index="06" title="Technology stack" icon={<Wrench size={16} className="text-matrix-blue" />} />
                {cs ? (
                  <div className="grid gap-4 sm:grid-cols-2">
                    {cs.stackGroups.map((g, i) => (
                      <Reveal key={g.label} delay={(i % 2) * 0.05}>
                        <div className="card h-full p-5">
                          <div className="mb-3.5 flex items-center justify-between">
                            <span className="font-display text-[0.98rem] font-semibold">{g.label}</span>
                            <span className="font-mono text-[0.64rem] text-dim">{String(g.items.length).padStart(2, "0")}</span>
                          </div>
                          <ul className="flex flex-wrap gap-1.5">
                            {g.items.map((item) => (
                              <li key={item} className="chip" style={{ borderColor: `${project.accent}3a`, background: `${project.accent}0f` }}>
                                {item}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </Reveal>
                    ))}
                  </div>
                ) : (
                  <ul className="flex flex-wrap gap-1.5">
                    {project.stack.map((s) => (
                      <li key={s} className="chip">{s}</li>
                    ))}
                  </ul>
                )}
              </section>

              {/* 07 Workflow */}
              {cs && (
                <section id="workflow" className="scroll-mt-28">
                  <SectionHead index="07" title="Implementation workflow" icon={<Workflow size={17} className="text-matrix-blue" />} />
                  <ol className="relative ml-3 space-y-7 border-l border-ivory/10 pl-8">
                    {cs.workflow.map((step, i) => (
                      <li key={step.title} className="relative">
                        <span
                          className="absolute -left-[45px] top-0 grid h-7 w-7 place-items-center rounded-full border bg-obsidian font-mono text-[0.62rem]"
                          style={{ borderColor: `${project.accent}66`, color: project.accent }}
                          aria-hidden="true"
                        >
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <Reveal delay={0.03}>
                          <h3 className="font-display text-[1.02rem] font-semibold leading-snug">{step.title}</h3>
                          <p className="mt-1.5 max-w-2xl text-[0.92rem] leading-relaxed text-muted">{step.detail}</p>
                        </Reveal>
                      </li>
                    ))}
                  </ol>
                </section>
              )}

              {/* 08 Features */}
              <section id="features" className="scroll-mt-28">
                <SectionHead index="08" title="Important features" icon={<CheckCircle2 size={17} className="text-matrix-blue" />} />
                <ul className="grid gap-3 sm:grid-cols-2">
                  {project.features.map((f) => (
                    <li key={f} className="flex gap-2.5 rounded-xl border border-ivory/[0.08] bg-graphite/50 px-4 py-3.5">
                      <span className="mt-[0.55rem] h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: project.accent }} aria-hidden="true" />
                      <span className="text-[0.9rem] leading-relaxed">{f}</span>
                    </li>
                  ))}
                </ul>
              </section>

              {/* 09 Challenges */}
              {cs && (
                <section id="challenges" className="scroll-mt-28">
                  <SectionHead index="09" title="Engineering challenges & solutions" icon={<TriangleAlert size={16} className="text-matrix-blue" />} />
                  <div className="space-y-4">
                    {cs.challenges.map((c, i) => (
                      <Reveal key={i} delay={0.03}>
                        <div className="card grid overflow-hidden md:grid-cols-2">
                          <div className="border-b border-ivory/[0.08] p-5 md:border-b-0 md:border-r">
                            <div className="mono-label mb-2 flex items-center gap-2 text-matrix-blue">
                              <TriangleAlert size={13} /> Challenge
                            </div>
                            <p className="text-[0.92rem] leading-relaxed text-muted">{c.challenge}</p>
                          </div>
                          <div className="bg-matrix-blue/[0.14] p-5">
                            <div className="mono-label mb-2 flex items-center gap-2 text-matrix-blue">
                              <Lightbulb size={13} /> Solution
                            </div>
                            <p className="text-[0.92rem] leading-relaxed text-ivory/85">{c.solution}</p>
                          </div>
                        </div>
                      </Reveal>
                    ))}
                  </div>
                </section>
              )}

              {/* 10 Results */}
              <section id="results" className="scroll-mt-28">
                <SectionHead index="10" title="Results & outcomes" />
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {project.results.map((r) => (
                    <Reveal key={r.label}>
                      <div className="glass h-full rounded-2xl px-4 py-4">
                        <CountUp
                          value={r.value}
                          className="font-display text-[1.4rem] font-bold tracking-[-0.03em]"
                          style={{ color: project.accent }}
                        />
                        <div className="mt-1 text-[0.74rem] leading-tight text-muted">{r.label}</div>
                      </div>
                    </Reveal>
                  ))}
                </div>
                {cs && <p className="mt-6 max-w-3xl text-[0.98rem] leading-relaxed text-ivory/85">{cs.outcome}</p>}
                <p className="mt-3 font-mono text-[0.66rem] tracking-wide text-dim">
                  Figures come from each repository README and evaluation outputs. No numbers are estimated or rounded up.
                </p>
              </section>

              {/* Gallery */}
              {cs && galleryIndex && (
                <section id="gallery" className="scroll-mt-28">
                  <SectionHead index={galleryIndex} title="Evaluation gallery" icon={<Images size={16} className="text-matrix-blue" />} />
                  <div className="grid gap-5 sm:grid-cols-2">
                    {cs.gallery.map((g, i) => (
                      <Reveal key={g.src} delay={(i % 2) * 0.05}>
                        <figure>
                          <a href={g.src} target="_blank" rel="noreferrer" className="gallery-item relative block aspect-[16/10] bg-[#101017]" aria-label={`Open larger image: ${g.caption}`}>
                            <Image
                              src={g.src}
                              alt={g.caption}
                              fill
                              sizes="(max-width: 640px) 100vw, 460px"
                              className="object-contain p-2"
                            />
                          </a>
                          <figcaption className="mt-2.5 text-[0.8rem] leading-snug text-muted">{g.caption}</figcaption>
                        </figure>
                      </Reveal>
                    ))}
                  </div>
                  <p className="mt-4 font-mono text-[0.66rem] tracking-wide text-dim">
                    Output figures from the repository. Click a chart to open it full size.
                  </p>
                </section>
              )}

              {/* Source excerpt */}
              {sourceIndex && (
                <section id="source" className="scroll-mt-28">
                  <SectionHead
                    index={sourceIndex}
                    title="Source excerpt"
                    icon={<FileCode2 size={17} className="text-matrix-blue" />}
                  />
                  <p className="mb-6 max-w-3xl text-[0.98rem] leading-relaxed text-muted">
                    A real function from the repository, read straight from the source. Copy it or open the
                    project in CodeSandbox to explore the rest of the codebase.
                  </p>
                  <CodeViewer slug={slug} title={project.title} />
                </section>
              )}

              {/* Links */}
              <section id="links" className="scroll-mt-28">
                <SectionHead index={linksIndex} title="Code, demo & next steps" />
                <div className="grid gap-4 sm:grid-cols-2">
                  <a
                    href={project.github}
                    target="_blank"
                    rel="noreferrer"
                    className="card group flex items-center justify-between gap-4 p-6"
                  >
                    <div className="flex items-center gap-4">
                      <span className="grid h-11 w-11 place-items-center rounded-xl border border-ivory/10 bg-ivory/[0.04] text-ink">
                        <GithubIcon className="h-5 w-5" />
                      </span>
                      <div>
                        <div className="mono-label text-dim">Source code</div>
                        <div className="mt-0.5 text-[0.95rem] font-medium text-ink">GitHub repository</div>
                      </div>
                    </div>
                    <ArrowUpRight size={18} className="text-dim transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-matrix-green" />
                  </a>

                  {cs?.demo ? (
                    <a href={cs.demo} target="_blank" rel="noreferrer" className="card group flex items-center justify-between gap-4 p-6">
                      <div>
                        <div className="mono-label text-dim">Live demo</div>
                        <div className="mt-0.5 text-[0.95rem] font-medium text-ink">Open the app</div>
                      </div>
                      <ArrowUpRight size={18} className="text-dim transition-colors group-hover:text-matrix-green" />
                    </a>
                  ) : (
                    <div className="flex flex-col justify-center rounded-2xl border border-ivory/[0.08] bg-graphite/50 p-6">
                      <div className="mono-label text-dim">Live demo</div>
                      <p className="mt-1.5 text-[0.88rem] leading-relaxed text-muted">
                        No hosted demo is published for this project. Run it locally with the setup steps in the repository README.
                      </p>
                    </div>
                  )}
                </div>

                <Reveal>
                  <Link
                    href={`/projects/${next.slug}`}
                    className="group mt-8 flex flex-col justify-between gap-4 rounded-3xl border border-ivory/[0.08] bg-graphite/50 p-7 transition-all duration-300 hover:border-matrix-blue/60 hover:bg-graphite/70 sm:flex-row sm:items-center"
                  >
                    <div>
                      <div className="mono-label mb-2 text-matrix-blue">Next case study</div>
                      <div className="font-display text-[1.3rem] font-semibold tracking-tight group-hover:text-white">{next.title}</div>
                      <div className="mt-1 font-mono text-[0.7rem] text-dim">{next.category}</div>
                    </div>
                    <span className="inline-flex items-center gap-2 font-mono text-[0.74rem] text-muted transition-colors group-hover:text-matrix-green">
                      Open <ArrowRight size={16} className="transition-transform duration-300 group-hover:translate-x-1" />
                    </span>
                  </Link>
                </Reveal>
              </section>
            </article>
          </div>
        </div>
      </main>
    </>
  );
}
