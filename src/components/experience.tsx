"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { education, experience } from "@/data/content";
import { Reveal, SectionHeading } from "@/components/reveal";
import { ExperiencePin } from "@/components/experience-pin";
import { prefersReducedMotion } from "@/lib/motion";

export function Experience() {
  const listRef = useRef<HTMLDivElement>(null);

  // Progressive timeline: the connecting line draws with scroll and each
  // milestone node lights up as it enters the reading zone.
  useEffect(() => {
    const list = listRef.current;
    if (!list || prefersReducedMotion()) return;
    gsap.registerPlugin(ScrollTrigger);
    list.classList.add("tl-animated");

    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".timeline-progress",
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: "none",
          scrollTrigger: {
            trigger: list,
            start: "top 72%",
            end: "bottom 68%",
            scrub: 0.5,
          },
        },
      );
      // A small indicator travels with the filled part of the line.
      gsap.fromTo(
        ".timeline-head",
        { y: 0, opacity: 0 },
        {
          y: () => list.scrollHeight - 22,
          opacity: 1,
          ease: "none",
          scrollTrigger: {
            trigger: list,
            start: "top 72%",
            end: "bottom 68%",
            scrub: 0.5,
          },
        },
      );
      gsap.utils.toArray<HTMLElement>(".timeline-node").forEach((node) => {
        ScrollTrigger.create({
          trigger: node,
          start: "top 72%",
          onEnter: () => node.classList.add("is-lit"),
          onLeaveBack: () => node.classList.remove("is-lit"),
        });
      });
    }, list);

    return () => {
      ctx.revert();
      list.classList.remove("tl-animated");
    };
  }, []);

  return (
    <section id="experience" aria-labelledby="experience-title" className="section-paper relative bg-paper py-28 md:py-40">
      <div className="container-x">
        <div data-handoff>
          <Reveal>
            <SectionHeading
              id="experience-title"
              tone="light"
              index="05"
              eyebrow="Experience & Education"
              title="Where I have worked and what I studied."
              description="Industry roles, internships and leadership, next to the education that supports them."
            />
          </Reveal>
        </div>

        <div className="grid gap-16 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-7">
            <div className="mb-8 flex items-center justify-between border-b border-carbon/15 pb-4">
              <h3 className="flex items-center gap-2.5 font-mono text-[0.66rem] tracking-[0.18em] text-matrix-green-ink uppercase">
                <span className="h-1.5 w-1.5 rounded-full bg-matrix-green-ink" aria-hidden="true" />
                Professional experience
              </h3>
              <span className="font-mono text-[0.66rem] tracking-[0.14em] text-ash">
                {String(experience.length).padStart(2, "0")} roles
              </span>
            </div>
            <ExperiencePin />
            <div ref={listRef} className="timeline relative">
              <span className="timeline-progress" aria-hidden="true" />
              <span className="timeline-head" aria-hidden="true" />
              <ol className="space-y-10 pl-9">
              {experience.map((item, i) => (
                <li key={`${item.company}-${item.role}`} className="relative">
                  <span className="timeline-node" aria-hidden="true" />
                  <Reveal y={26} delay={i * 0.05}>
                    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                      <h4 className="max-w-xl font-display text-[1.08rem] font-medium leading-snug tracking-tight text-carbon md:text-[1.18rem]">
                        {item.role}
                      </h4>
                      <span className="font-mono text-[0.68rem] tracking-[0.08em] text-ash uppercase">{item.period}</span>
                    </div>
                    <div className="mt-1.5 text-[0.9rem] font-medium text-matrix-green-ink">
                      {item.company}
                      {item.location && <span className="font-normal text-ash"> · {item.location}</span>}
                    </div>
                    <ul className="mt-3 space-y-1.5">
                      {item.points.map((pt) => (
                        <li key={pt} className="flex gap-2.5 text-[0.9rem] leading-relaxed text-ash">
                          <span className="mt-[0.6rem] h-1 w-1 shrink-0 rounded-full bg-matrix-green-ink/70" aria-hidden="true" />
                          {pt}
                        </li>
                      ))}
                    </ul>
                  </Reveal>
                </li>
              ))}
              </ol>
            </div>
          </div>

          <div className="lg:sticky lg:top-28 lg:col-span-5 lg:self-start">
            <div className="mb-8 flex items-center justify-between border-b border-carbon/15 pb-4">
              <h3 className="flex items-center gap-2.5 font-mono text-[0.66rem] tracking-[0.18em] text-matrix-green-ink uppercase">
                <span className="h-1.5 w-1.5 rounded-full bg-matrix-green-ink" aria-hidden="true" />
                Education
              </h3>
              <span className="font-mono text-[0.66rem] tracking-[0.14em] text-ash">
                {String(education.length).padStart(2, "0")} institutions
              </span>
            </div>

            <div className="space-y-3">
              {education.map((ed, i) => (
                <Reveal key={ed.school} delay={i * 0.08} y={26}>
                  <div className="card-light p-5" data-spot data-spot-light="">
                    <div className="mb-2 font-mono text-[0.66rem] tracking-[0.12em] text-matrix-green-ink uppercase">{ed.period}</div>
                    <div className="font-display text-[1.02rem] font-medium leading-snug tracking-tight text-carbon">
                      {ed.school}
                    </div>
                    <div className="mt-1 text-[0.88rem] text-ash">{ed.degree}</div>
                  </div>
                </Reveal>
              ))}
            </div>

            <Reveal delay={0.15}>
              <div className="mt-7 rounded-[26px] bg-obsidian p-6 text-ivory shadow-[0_30px_70px_-42px_rgba(17,17,22,0.8)]" data-spot>
                <div className="mb-4 flex items-center gap-2 font-mono text-[0.62rem] tracking-[0.18em] text-matrix-blue uppercase">
                  <span className="eyebrow-dot" aria-hidden="true" /> Milestones
                </div>
                <ul className="space-y-3 text-[0.88rem] leading-relaxed text-ivory/75">
                  <li className="flex gap-3">
                    <span className="mt-[0.6rem] h-1 w-1 shrink-0 rounded-full bg-matrix-blue" aria-hidden="true" />
                    Started B.Tech CSE at KMIT in 2024.
                  </li>
                  <li className="flex gap-3">
                    <span className="mt-[0.6rem] h-1 w-1 shrink-0 rounded-full bg-matrix-blue" aria-hidden="true" />
                    First portfolio project published in February 2026, then a 12-week Java and full-stack build series.
                  </li>
                  <li className="flex gap-3">
                    <span className="mt-[0.6rem] h-1 w-1 shrink-0 rounded-full bg-matrix-blue" aria-hidden="true" />
                    Selected as POC &amp; Mentor for Google Student Ambassadors 2026.
                  </li>
                  <li className="flex gap-3">
                    <span className="mt-[0.6rem] h-1 w-1 shrink-0 rounded-full bg-matrix-blue" aria-hidden="true" />
                    Published 9 data analytics projects in December 2026.
                  </li>
                </ul>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
