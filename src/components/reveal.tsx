"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";
import { DURATION, EASE_OUT } from "@/lib/motion";
import { ScrambleText } from "@/components/scramble-text";

export function Reveal({
  children,
  delay = 0,
  y = 22,
  scale,
  className,
  isolate,
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  /** Optional subtle scale entrance (for cards and covers). */
  scale?: number;
  className?: string;
  /** Keep this block in its own stacking context above decorative layers. */
  isolate?: boolean;
}) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      className={`${isolate ? "relative isolate z-10 " : ""}${className ?? ""}`}
      initial={reduced ? false : { opacity: 0, y, ...(scale !== undefined ? { scale } : {}) }}
      whileInView={reduced ? undefined : { opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, margin: "-70px 0px" }}
      transition={{ duration: DURATION.reveal, delay, ease: EASE_OUT }}
    >
      {children}
    </motion.div>
  );
}

/**
 * Section heading with a masked word-by-word title reveal. The heading text is
 * always real text: reduced-motion users get the plain heading.
 * `tone="light"` adapts the colours for ivory editorial sections.
 */
export function SectionHeading({
  index,
  eyebrow,
  title,
  description,
  tone = "dark",
  className,
  id,
}: {
  index: string;
  eyebrow: string;
  title: string;
  description?: string;
  tone?: "dark" | "light";
  className?: string;
  /** Heading id, so the section can point at it with aria-labelledby. */
  id?: string;
}) {
  const reduced = useReducedMotion();
  const words = title.split(" ");
  const light = tone === "light";
  return (
    <div className={`relative max-w-3xl ${className ?? "mb-12 md:mb-16"}`}>
      <span
        aria-hidden="true"
        className={`sec-watermark hidden xl:block ${light ? "sec-watermark-light" : ""}`}
      >
        {index}
      </span>
      <motion.div
        className="mb-5 flex items-center gap-3"
        initial={reduced ? false : { opacity: 0, y: 10 }}
        whileInView={reduced ? undefined : { opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-60px 0px" }}
        transition={{ duration: 0.6, ease: EASE_OUT }}
      >
        <span className="sec-index">
          <ScrambleText text={index} seed={Number(index) * 11 || 3} />
        </span>
        <span
          className={`h-px w-10 origin-left ${light ? "bg-matrix-green-ink/50" : "bg-matrix-blue/60"}`}
          aria-hidden="true"
        />
        <span className={`mono-label ${light ? "text-ash" : "text-slate"}`}>{eyebrow}</span>
        <span
          className={`h-px min-w-6 flex-1 ${light ? "bg-carbon/12" : "bg-ivory/10"}`}
          aria-hidden="true"
        />
      </motion.div>

      {reduced ? (
        <h2 id={id} className="sec-title">
          {words.map((word, i) => (
            <span key={`${word}-${i}`}>
              {i === words.length - 1 ? <span className="editorial-accent">{word}</span> : word}
              {i < words.length - 1 ? " " : ""}
            </span>
          ))}
        </h2>
      ) : (
        // The observer sits on the unclipped heading. The masked words start
        // fully inside an overflow-hidden box, so observing them directly
        // would never report an intersection.
        <motion.h2
          id={id}
          className="sec-title"
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-10% 0px" }}
        >
          {words.map((word, i) => (
            <span key={`${word}-${i}`}>
              <span className="inline-block overflow-hidden pb-[0.1em] align-bottom">
                <motion.span
                  className={`inline-block ${i === words.length - 1 ? "editorial-accent" : ""}`}
                  variants={{
                    hidden: { y: "112%" },
                    show: { y: "0%", transition: { duration: 0.85, delay: i * 0.05, ease: EASE_OUT } },
                  }}
                >
                  {word}
                </motion.span>
              </span>
              {i < words.length - 1 ? " " : ""}
            </span>
          ))}
        </motion.h2>
      )}

      {description && (
        <motion.p
          className={`sec-desc mt-5 max-w-xl ${light ? "text-ash" : "text-muted"}`}
          initial={reduced ? false : { opacity: 0, y: 12 }}
          whileInView={reduced ? undefined : { opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-40px 0px" }}
          transition={{ duration: DURATION.base, delay: 0.2, ease: EASE_OUT }}
        >
          {description}
        </motion.p>
      )}
    </div>
  );
}
