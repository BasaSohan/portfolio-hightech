import { aboutParagraphs, quickFacts } from "@/data/content";
import { Reveal, SectionHeading } from "@/components/reveal";
import { Parallax } from "@/components/motion/parallax";

const principles = [
  { k: "Analyse", d: "Start from the question. Clean the data. Find the signal." },
  { k: "Build", d: "Write the pipeline, the API and the interface. Ship it." },
  { k: "Verify", d: "Publish the metrics, the tests and the limits of the result." },
];

export function About() {
  return (
    <section id="about" aria-labelledby="about-title" className="section-paper relative bg-paper py-28 md:py-40">
      <div className="bg-grid-light absolute inset-0 opacity-70" aria-hidden="true" />
      <div className="container-x relative">
        <Reveal>
          <SectionHeading
            id="about-title"
            tone="light"
            index="01"
            eyebrow="About"
            title="Engineering with evidence, not guesswork."
          />
        </Reveal>

        <div className="grid gap-14 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-7">
            {aboutParagraphs.map((p, i) => (
              <Reveal key={i} delay={i * 0.07}>
                <p
                  className={
                    i === 0
                      ? "max-w-2xl text-[1.35rem] leading-[1.4] tracking-[-0.01em] text-carbon md:text-[1.65rem]"
                      : "mt-6 max-w-[58ch] text-[0.98rem] leading-[1.85] text-ash md:text-[1.02rem]"
                  }
                >
                  {p}
                </p>
              </Reveal>
            ))}

            <Reveal delay={0.2}>
              <Parallax speed={12} className="mt-12">
                <div className="border-t border-carbon/15">
                  {principles.map((item, i) => (
                    <div
                      key={item.k}
                      className="grid grid-cols-[2.6rem_1fr] items-baseline gap-x-4 gap-y-1 border-b border-carbon/10 py-5 sm:grid-cols-[3.2rem_9rem_1fr] sm:gap-x-6"
                    >
                      <span className="font-mono text-[0.66rem] tracking-[0.18em] text-matrix-green-ink">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span className="font-display text-[1.05rem] font-medium tracking-tight text-carbon">
                        {item.k}
                      </span>
                      <span className="col-start-2 text-[0.92rem] leading-relaxed text-ash sm:col-start-auto">
                        {item.d}
                      </span>
                    </div>
                  ))}
                </div>
              </Parallax>
            </Reveal>
          </div>

          <Reveal delay={0.12} className="lg:col-span-4 lg:col-start-9">
            <aside className="rounded-[28px] border border-carbon/10 bg-paper-2 p-7 lg:sticky lg:top-28 md:p-8">
              <div className="mb-6 flex items-center justify-between gap-3">
                <span className="mono-label !text-ash">Profile</span>
                <span className="inline-flex items-center gap-2 rounded-full border border-matrix-green-ink/25 bg-matrix-green-ink/[0.07] px-3 py-1.5 font-mono text-[0.64rem] tracking-[0.14em] text-matrix-green-ink uppercase">
                  <span className="h-1.5 w-1.5 rounded-full bg-matrix-green-ink" aria-hidden="true" />
                  Open to work
                </span>
              </div>

              <dl>
                {quickFacts.map((f) => (
                  <div key={f.k} className="border-b border-carbon/10 py-4 first:pt-0 last:border-0 last:pb-0">
                    <dt className="font-mono text-[0.66rem] tracking-[0.16em] text-ash uppercase">{f.k}</dt>
                    <dd className="mt-1.5 font-display text-[0.95rem] leading-snug text-carbon">{f.v}</dd>
                  </div>
                ))}
              </dl>

              <div className="mt-7 rounded-2xl bg-obsidian p-5 text-ivory">
                <div className="mb-2.5 flex items-center gap-2 font-mono text-[0.66rem] tracking-[0.16em] text-matrix-blue uppercase">
                  <span className="eyebrow-dot" aria-hidden="true" /> Currently exploring
                </div>
                <p className="text-[0.86rem] leading-relaxed text-ivory/75">
                  AI/ML, Data Analytics and Software Development roles where I can learn from experienced engineers and
                  contribute to real products.
                </p>
              </div>
            </aside>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
