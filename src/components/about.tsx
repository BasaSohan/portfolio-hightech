import Image from "next/image";
import { aboutParagraphs, profile, quickFacts } from "@/data/content";
import { Reveal, SectionHeading } from "@/components/reveal";
import { CountUp } from "@/components/case-study/count-up";

const principles = [
  { k: "Analyse", d: "Start from the question. Clean the data. Find the signal." },
  { k: "Build", d: "Write the pipeline, the API and the interface. Ship it." },
  { k: "Verify", d: "Publish the metrics, the tests and the limits of the result." },
];

export function About() {
  const [lead, ...rest] = aboutParagraphs;

  return (
    <section id="about" aria-labelledby="about-title" className="section-paper relative overflow-hidden bg-paper py-28 md:py-40">
      <div className="bg-grid-light absolute inset-0 opacity-70" aria-hidden="true" />
      <div className="container-x relative">
        <div data-handoff>
          <Reveal>
            <SectionHeading
              id="about-title"
              tone="light"
              index="02"
              eyebrow="About"
              title="Engineering with evidence, not guesswork."
            />
          </Reveal>
        </div>

        {/* Bento layout: statement, working style and principles on the left,
            sticky profile card on the right. */}
        <div className="grid gap-4 lg:grid-cols-12">
          <div className="grid content-start gap-4 lg:col-span-8">
            <Reveal>
              <article className="bento bento-light flex flex-col gap-8 p-7 md:p-10" data-spot data-spot-light="">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <span className="flex items-center gap-3">
                    <span
                      className="inline-flex rounded-full p-[2px]"
                      style={{ background: "conic-gradient(from 140deg, #3e6400, #7a6bff, #ff7a52, #3e6400)" }}
                    >
                      <Image
                        src={profile.avatar}
                        alt={`Portrait of ${profile.name}`}
                        width={48}
                        height={48}
                        className="h-11 w-11 rounded-full border-2 border-paper object-cover"
                      />
                    </span>
                    <span>
                      <span className="block font-display text-[0.98rem] font-semibold tracking-tight text-carbon">
                        {profile.name}
                      </span>
                      <span className="mt-0.5 block font-mono text-[0.6rem] tracking-[0.12em] text-ash uppercase">
                        {profile.location}
                      </span>
                    </span>
                  </span>
                  <span className="hidden font-mono text-[0.62rem] tracking-[0.16em] text-ash uppercase sm:inline">
                    01 / 03
                  </span>
                </div>

                <p className="max-w-[30ch] font-display text-[1.5rem] leading-[1.14] font-semibold tracking-[-0.03em] text-carbon sm:text-[2.05rem] md:text-[2.4rem]">
                  {lead}
                </p>
              </article>
            </Reveal>

            <div className="grid gap-4 md:grid-cols-2">
              {rest.map((p, i) => (
                <Reveal key={i} delay={0.05 + i * 0.05} className="h-full">
                  <article className="bento bento-light h-full p-6 md:p-7" data-spot data-spot-light="">
                    <div className="mb-4 flex items-center justify-between">
                      <span className="font-mono text-[0.62rem] tracking-[0.16em] text-matrix-green-ink uppercase">
                        {String(i + 2).padStart(2, "0")} / 03
                      </span>
                      <span className="h-px w-8 bg-carbon/15" aria-hidden="true" />
                    </div>
                    <p className="text-[0.95rem] leading-[1.85] text-ash md:text-[1rem]">{p}</p>
                  </article>
                </Reveal>
              ))}
            </div>

            <Reveal delay={0.08}>
              <div className="grid gap-4 md:grid-cols-3">
                {principles.map((item, i) => (
                  <div key={item.k} className="bento bento-light flex flex-col gap-4 p-6" data-spot data-spot-light="">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[0.64rem] tracking-[0.18em] text-matrix-green-ink">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span className="h-1.5 w-1.5 rounded-full bg-matrix-green-ink" aria-hidden="true" />
                    </div>
                    <div>
                      <div className="font-display text-[1.45rem] leading-none font-semibold tracking-[-0.03em] text-carbon">
                        {item.k}
                      </div>
                      <p className="mt-3 text-[0.9rem] leading-relaxed text-ash">{item.d}</p>
                    </div>
                  </div>
                ))}
              </div>
            </Reveal>
          </div>

          <Reveal delay={0.1} className="lg:col-span-4">
            <aside className="flex h-full flex-col gap-4 lg:sticky lg:top-28">
              <div className="bento bento-light p-6 md:p-7" data-spot data-spot-light="">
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

                <div className="mt-6 grid grid-cols-2 gap-3 border-t border-carbon/10 pt-5">
                  {profile.stats.map((s) => (
                    <div key={s.label}>
                      <CountUp
                        value={s.value}
                        className="block font-display text-[1.4rem] font-bold leading-none tracking-[-0.03em] text-matrix-green-ink"
                      />
                      <span className="mt-1 block font-mono text-[0.58rem] tracking-[0.14em] text-ash uppercase">
                        {s.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div
                className="card spotlight relative overflow-hidden rounded-[26px] !border-ivory/10 p-6 text-ivory md:p-7"
                data-spot
              >
                <div className="aurora -top-20 -right-16 h-48 w-48 bg-matrix-green/20" aria-hidden="true" />
                <div className="relative">
                  <div className="mb-2.5 flex items-center gap-2 font-mono text-[0.66rem] tracking-[0.16em] text-matrix-blue uppercase">
                    <span className="eyebrow-dot" aria-hidden="true" /> Currently exploring
                  </div>
                  <p className="text-[0.88rem] leading-relaxed text-ivory/75">
                    AI/ML, Data Analytics and Software Development roles where I can learn from experienced engineers and
                    contribute to real products.
                  </p>
                </div>
              </div>
            </aside>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
