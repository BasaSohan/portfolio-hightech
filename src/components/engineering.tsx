import { Reveal, SectionHeading } from "@/components/reveal";
import { CiStatus } from "@/components/ci-status";

const pipeline = [
  { step: "01", name: "Source", tool: "TypeScript · React 19", detail: "Typed components and data modules. One content file feeds every section and case study." },
  { step: "02", name: "Type check", tool: "tsc --noEmit", detail: "Strict mode with unused-local checks. The lint script is the same type check." },
  { step: "03", name: "Build", tool: "Next.js 16 · Turbopack", detail: "Server Components render static sections; client islands load only where motion or state is needed." },
  { step: "04", name: "Render", tool: "RSC + streaming", detail: "The page shell arrives as HTML first. 3D scenes mount after first paint, on desktop only." },
  { step: "05", name: "Ship", tool: "standalone output", detail: "Self-hosted fonts, responsive images and a standalone server bundle for deployment." },
];

const layers = [
  {
    name: "Routing and rendering",
    items: ["Next.js 16 App Router", "React 19 Server Components", "Static params for every case study", "File-based OG image routes"],
  },
  {
    name: "Styling system",
    items: ["Tailwind CSS v4 tokens", "Dark Matrix palette", "Fluid clamp type scale", "Reduced-motion rules"],
  },
  {
    name: "Motion runtime",
    items: ["Framer Motion for layout and reveals", "GSAP ScrollTrigger for scrub timelines", "Lenis for smooth scroll", "IntersectionObserver for section state"],
  },
  {
    name: "3D and effects",
    items: ["React Three Fiber + drei", "Bloom post-processing", "Adaptive DPR and events", "Level of detail under 768px"],
  },
  {
    name: "Content and data",
    items: ["Typed project and case-study data", "Real code excerpts from GitHub", "Live GitHub stats on active slides", "Session-cached CI status"],
  },
];

const architecture = [
  { tag: "Client", name: "Browser", detail: "Static HTML, self-hosted fonts, responsive images" },
  { tag: "Edge", name: "CDN / host", detail: "Cached pages, case-study routes and OG images" },
  { tag: "Server", name: "Next.js App Router", detail: "Server Components render layout and content" },
  { tag: "Islands", name: "Client components", detail: "3D scenes, carousel, lab, keyboard and cursor layers" },
  { tag: "Data", name: "Static data + GitHub API", detail: "Content is bundled; stars and CI status load live in the browser" },
];

export function Engineering() {
  return (
    <section
      id="engineering"
      aria-labelledby="engineering-title"
      className="relative overflow-hidden border-b border-ivory/[0.07] bg-obsidian py-28 md:py-36"
    >
      <div className="aurora left-[-16%] top-[12%] h-[440px] w-[440px] bg-matrix-blue/10" aria-hidden="true" />
      <div className="container-x relative">
        <Reveal>
          <SectionHeading
            id="engineering-title"
            index="01"
            eyebrow="Engineering Depth"
            title="How the work is built, shipped and checked."
            description="The pipeline behind this site and the platforms I build: typed source, a strict check, a server-rendered build, optimised assets and live signals from GitHub."
            className="mb-10 md:mb-12"
          />
        </Reveal>

        {/* Build pipeline */}
        <Reveal>
          <div className="rounded-[28px] border border-ivory/[0.08] bg-graphite/70 p-5 sm:p-7">
            <div className="mb-5 flex items-center justify-between gap-3">
              <span className="mono-label !text-matrix-blue">Build pipeline</span>
              <span className="font-mono text-[0.62rem] uppercase tracking-[0.14em] text-dim">Five stages</span>
            </div>
            <ol className="engineering-pipeline">
              {pipeline.map((item) => (
                <li key={item.step} className="relative rounded-2xl border border-ivory/[0.08] bg-obsidian/70 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[0.62rem] tracking-[0.16em] text-matrix-green">{item.step}</span>
                    <span className="h-1.5 w-1.5 rounded-full bg-matrix-green shadow-[0_0_10px_rgba(0,255,65,0.7)]" aria-hidden="true" />
                  </div>
                  <h3 className="mt-3 font-display text-[1.12rem] font-semibold leading-none tracking-[-0.02em] text-ivory">
                    {item.name}
                  </h3>
                  <div className="mt-2 font-mono text-[0.62rem] uppercase tracking-[0.12em] text-matrix-amber">
                    {item.tool}
                  </div>
                  <p className="mt-2.5 text-[0.84rem] leading-relaxed text-muted">{item.detail}</p>
                </li>
              ))}
            </ol>
          </div>
        </Reveal>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
          {/* Deployment architecture */}
          <Reveal>
            <div className="card h-full p-5 sm:p-7">
              <div className="mb-5 flex items-center justify-between gap-3">
                <span className="mono-label !text-matrix-blue">Deployment architecture</span>
                <span className="font-mono text-[0.62rem] uppercase tracking-[0.14em] text-dim">Request path</span>
              </div>
              <ol className="space-y-2.5">
                {architecture.map((node, i) => (
                  <li key={node.name}>
                    <div className="flex items-start gap-3 rounded-2xl border border-ivory/[0.08] bg-obsidian/60 p-4">
                      <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full border border-matrix-blue/40 bg-matrix-blue/10 font-mono text-[0.6rem] tracking-[0.1em] text-matrix-blue">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span className="min-w-0">
                        <span className="flex flex-wrap items-baseline gap-x-2.5">
                          <span className="font-display text-[1rem] font-semibold tracking-tight text-ivory">{node.name}</span>
                          <span className="font-mono text-[0.58rem] uppercase tracking-[0.16em] text-matrix-amber">{node.tag}</span>
                        </span>
                        <span className="mt-1 block text-[0.85rem] leading-relaxed text-muted">{node.detail}</span>
                      </span>
                    </div>
                    {i < architecture.length - 1 && (
                      <div className="ml-[1.9rem] h-4 w-px bg-[linear-gradient(180deg,rgba(0,255,65,0.6),rgba(0,85,255,0.4))]" aria-hidden="true" />
                    )}
                  </li>
                ))}
              </ol>
            </div>
          </Reveal>

          {/* Live CI status */}
          <Reveal delay={0.08}>
            <div className="card flex h-full flex-col p-5 sm:p-7">
              <div className="mb-5 flex items-center justify-between gap-3">
                <span className="mono-label !text-matrix-blue">CI/CD status</span>
                <span className="inline-flex items-center gap-2 font-mono text-[0.62rem] uppercase tracking-[0.14em] text-dim">
                  <span className="eyebrow-dot" aria-hidden="true" /> Live
                </span>
              </div>
              <CiStatus />
              <p className="mt-auto pt-5 font-mono text-[0.62rem] leading-relaxed tracking-[0.06em] text-dim">
                Latest GitHub Actions run for each repository. Read from the GitHub API in your browser when this
                panel enters view. No run, no problem: the row says so.
              </p>
            </div>
          </Reveal>
        </div>

        {/* Under the hood */}
        <Reveal>
          <div className="mt-6 rounded-[28px] border border-ivory/[0.08] bg-graphite/70 p-5 sm:p-7">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <span className="mono-label !text-matrix-blue">Under the hood</span>
              <span className="font-mono text-[0.62rem] uppercase tracking-[0.14em] text-dim">
                Stack deep dive · 5 layers
              </span>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {layers.map((layer, i) => (
                <div key={layer.name} className="rounded-2xl border border-ivory/[0.08] bg-obsidian/60 p-4">
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <h3 className="font-display text-[1rem] font-semibold tracking-tight text-ivory">{layer.name}</h3>
                    <span className="font-mono text-[0.6rem] tracking-[0.14em] text-dim">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <ul className="space-y-2">
                    {layer.items.map((item) => (
                      <li key={item} className="flex items-start gap-2 text-[0.84rem] leading-snug text-muted">
                        <span className="mt-[0.42rem] h-1 w-1 shrink-0 rounded-full bg-matrix-green" aria-hidden="true" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
