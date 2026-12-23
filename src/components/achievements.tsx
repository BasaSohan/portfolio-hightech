"use client";

import { useState } from "react";
import { Award, ExternalLink } from "lucide-react";
import { certifications, leadership, learning, profile } from "@/data/content";
import { Reveal, SectionHeading } from "@/components/reveal";
import { CountUp } from "@/components/case-study/count-up";

const authorities = ["All", ...Array.from(new Set(certifications.map((c) => c.authority)))];

export function Achievements() {
  const [filter, setFilter] = useState("All");
  const shown = filter === "All" ? certifications : certifications.filter((c) => c.authority === filter);

  return (
    <section id="achievements" aria-labelledby="achievements-title" className="relative overflow-hidden bg-obsidian py-28 md:py-40">
      <div className="bg-grid absolute inset-0 opacity-40" aria-hidden="true" />
      <div className="container-x relative">
        <Reveal>
          <SectionHeading
            id="achievements-title"
            index="06"
            eyebrow="Achievements & Leadership"
            title="Leadership, certifications and verified milestones."
            description="Role details, credentials and course progress come from LinkedIn profile data and public credential links."
          />
        </Reveal>

        <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {profile.stats.map((s, i) => (
            <Reveal key={s.label} delay={i * 0.04}>
              <div className="card p-5" data-spot>
                <CountUp
                  value={s.value}
                  className="block font-display text-[1.7rem] font-bold leading-none tracking-[-0.03em] text-matrix-green"
                />
                <div className="mt-2 font-mono text-[0.6rem] tracking-[0.14em] text-dim uppercase">{s.label}</div>
              </div>
            </Reveal>
          ))}
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {leadership.map((item, i) => (
            <Reveal key={item.title} delay={i * 0.07} className="h-full">
              <div className="card h-full p-6 sm:p-7" data-spot>
                <div className="mb-6 flex items-center justify-between">
                  <span className="grid h-11 w-11 place-items-center rounded-full border border-matrix-blue/40 bg-matrix-blue/15 text-matrix-blue">
                    <Award size={18} />
                  </span>
                  <span className="font-mono text-[0.66rem] tracking-[0.16em] text-dim">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                </div>
                <h3 className="font-display text-[1.08rem] font-medium leading-snug tracking-tight text-ivory">
                  {item.title}
                </h3>
                <div className="mt-2 font-mono text-[0.68rem] tracking-[0.06em] text-matrix-blue">{item.org}</div>
                <p className="mt-3.5 text-[0.9rem] leading-[1.7] text-muted">{item.detail}</p>
              </div>
            </Reveal>
          ))}
        </div>

        <div className="mt-20 grid gap-12 border-t border-ivory/10 pt-12 lg:grid-cols-[1.45fr_0.65fr] lg:gap-14">
          <div>
            <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
              <h3 className="font-display font-bold text-[2.1rem] leading-none tracking-[-0.03em] text-ivory">
                Certifications{" "}
                <span className="align-middle font-mono text-[0.68rem] tracking-[0.14em] text-dim">
                  {String(certifications.length).padStart(2, "0")}
                </span>
              </h3>
              <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter certifications by issuer">
                {authorities.map((a) => (
                  <button
                    key={a}
                    type="button"
                    aria-pressed={filter === a}
                    onClick={() => setFilter(a)}
                    className={`inline-flex min-h-11 items-center rounded-full border px-3.5 py-1.5 font-mono text-[0.68rem] uppercase tracking-[0.14em] transition-all duration-300 ${
                      filter === a
                        ? "border-matrix-green bg-matrix-green font-semibold text-obsidian"
                        : "border-ivory/12 bg-ivory/[0.03] text-slate hover:border-ivory/30 hover:text-ivory"
                    }`}
                  >
                    {a}
                  </button>
                ))}
              </div>
            </div>

            <ul className="grid gap-2.5 sm:grid-cols-2">
              {shown.map((cert, i) => (
                <li key={cert.name} className="h-full">
                  <Reveal delay={(i % 2) * 0.03} className="h-full">
                    <a
                      href={cert.url}
                      target="_blank"
                      rel="noreferrer"
                      className="group relative flex h-full items-start justify-between gap-3 rounded-2xl border border-ivory/[0.08] bg-graphite/70 px-4 py-4 transition-all duration-300 hover:border-matrix-blue/60 hover:bg-graphite"
                      data-spot
                    >
                      <div>
                        <div className="text-[0.9rem] font-medium leading-snug text-ivory/95">{cert.name}</div>
                        <div className="mt-1.5 font-mono text-[0.66rem] tracking-[0.04em] text-dim">
                          {cert.authority}
                          {cert.date ? ` · ${cert.date}` : ""}
                        </div>
                      </div>
                      <ExternalLink size={14} className="mt-1 shrink-0 text-dim transition-colors group-hover:text-matrix-green" />
                    </a>
                  </Reveal>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="mb-7 font-display font-bold text-[2.1rem] leading-none tracking-[-0.03em] text-ivory">Continuous learning</h3>
            <div className="space-y-2.5">
              {learning.map((l, i) => (
                <Reveal key={l.name} delay={i * 0.06}>
                  <div className="rounded-2xl border border-ivory/[0.08] bg-graphite/70 px-4 py-4">
                    <div className="text-[0.9rem] font-medium leading-snug text-ivory/95">{l.name}</div>
                    <div className="mt-1.5 font-mono text-[0.66rem] tracking-[0.04em] text-dim">
                      {l.source} · {l.status}
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>

            <Reveal delay={0.15}>
              <div className="mt-6 rounded-2xl border border-ivory/[0.08] bg-graphite/50 p-5">
                <div className="mono-label mb-3 !text-[0.66rem] text-dim">Issuers</div>
                <div className="flex flex-wrap gap-1.5">
                  {["IBM", "Cisco", "Kaggle", "Forage", "Cognitive Class", "Accenture", "Deloitte", "Tata", "JPMorganChase", "Microsoft"].map(
                    (iss) => (
                      <span key={iss} className="chip">
                        {iss}
                      </span>
                    ),
                  )}
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
