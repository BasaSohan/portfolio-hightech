"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight, Check, Copy, Mail } from "lucide-react";
import { contactLinks, profile } from "@/data/content";
import { Reveal } from "@/components/reveal";
import { GithubIcon, LinkedinIcon } from "@/components/brand-icons";
import { Magnetic } from "@/components/motion/magnetic";
import { prefersReducedMotion } from "@/lib/motion";

export function Contact() {
  const root = useRef<HTMLElement>(null);
  const emailRef = useRef<HTMLSpanElement>(null);
  const timerRef = useRef<number | null>(null);
  const [copied, setCopied] = useState<"idle" | "done" | "manual">("idle");

  const copyEmail = async () => {
    let ok = false;
    try {
      await navigator.clipboard.writeText(profile.email);
      ok = true;
    } catch {
      // Fallback for browsers that block the async clipboard API.
      try {
        const area = document.createElement("textarea");
        area.value = profile.email;
        area.setAttribute("readonly", "");
        area.style.position = "fixed";
        area.style.opacity = "0";
        document.body.appendChild(area);
        area.select();
        ok = document.execCommand("copy");
        area.remove();
      } catch {
        ok = false;
      }
    }
    if (!ok) {
      // Copy is still blocked: select the address so the visitor can copy it.
      const node = emailRef.current;
      if (!node) return;
      const range = document.createRange();
      range.selectNodeContents(node);
      const selection = window.getSelection();
      selection?.removeAllRanges();
      selection?.addRange(range);
    }
    setCopied(ok ? "done" : "manual");
    if (ok && typeof navigator.vibrate === "function") navigator.vibrate(8);
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setCopied("idle"), 1800);
  };

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  // Slow drift of the background glow as the closing section passes through.
  useEffect(() => {
    if (!root.current || prefersReducedMotion()) return;
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".contact-aura",
        { yPercent: -10 },
        {
          yPercent: 10,
          ease: "none",
          scrollTrigger: {
            trigger: root.current,
            start: "top bottom",
            end: "bottom top",
            scrub: 0.5,
          },
        },
      );
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section
      id="contact"
      ref={root}
      aria-labelledby="contact-title"
      className="relative overflow-hidden bg-obsidian py-28 md:py-40"
    >
      <div
        className="contact-aura aurora left-1/2 top-1/2 h-[560px] w-[780px] -translate-x-1/2 -translate-y-1/2 bg-matrix-green/10"
        aria-hidden="true"
      />
      <div className="bg-grid absolute inset-0 opacity-50" aria-hidden="true" />

      <div className="container-x relative">
        <div data-handoff>
        <Reveal>
          <div className="mb-6 flex items-center gap-3">
            <span className="sec-index">08</span>
            <span className="h-px w-10 origin-left bg-matrix-blue/60" aria-hidden="true" />
            <span className="mono-label text-slate">Contact</span>
          </div>
          <h2 id="contact-title" className="max-w-[16ch] font-display font-bold text-[clamp(2.9rem,7.4vw,6.6rem)] leading-[0.9] tracking-[-0.03em] text-ivory">
            Let&apos;s build something <span className="editorial-accent text-gradient inline-block">that works.</span>
          </h2>
          <p className="mt-7 max-w-xl text-[1rem] leading-[1.75] text-muted">
            I am open to internships and entry-level roles in data analytics, AI/ML and software development. Send a message and I
            will reply.
          </p>
        </Reveal>
        </div>

        <div className="mt-14 grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
          <Reveal y={32}>
            <div className="card flex h-full flex-col justify-between p-7 sm:p-9 md:p-10" data-spot>
              <div>
                <div className="mb-5 flex items-center gap-2 font-mono text-[0.66rem] tracking-[0.16em] text-matrix-blue uppercase">
                  <span className="eyebrow-dot" aria-hidden="true" /> Best way to reach me
                </div>
                <a
                  href={`mailto:${profile.email}`}
                  className="group inline-flex min-h-11 flex-wrap items-center gap-x-3 gap-y-2 py-1 font-display text-[1.7rem] font-bold leading-[1.05] tracking-[-0.03em] text-ivory transition-colors hover:text-matrix-green sm:text-[2.35rem]"
                >
                  <Mail size={24} className="text-matrix-blue" />
                  <span ref={emailRef} className="contact-email">
                    {profile.email}
                  </span>
                  <ArrowUpRight
                    size={22}
                    className="text-dim transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-matrix-green"
                  />
                </a>
                <button
                  type="button"
                  onClick={copyEmail}
                  aria-label="Copy email address"
                  className="mt-4 inline-flex min-h-9 items-center gap-1.5 rounded-full border border-ivory/12 bg-ivory/[0.03] px-3.5 font-mono text-[0.62rem] tracking-[0.14em] text-slate uppercase transition-colors hover:border-matrix-green/50 hover:text-matrix-green"
                >
                  {copied === "done" ? <Check size={13} aria-hidden="true" /> : <Copy size={13} aria-hidden="true" />}
                  <span aria-live="polite">
                    {copied === "done" ? "Email copied" : copied === "manual" ? "Press Ctrl/⌘+C" : "Copy email"}
                  </span>
                </button>
                <p className="mt-5 max-w-md text-[0.94rem] leading-[1.75] text-muted">
                  Based in {profile.location}. I reply to every professional message, and I am happy to share code walkthroughs or
                  references from my projects.
                </p>
              </div>
              <div className="mt-9 flex flex-wrap gap-3">
                <Magnetic strength={8}>
                  <a href={`mailto:${profile.email}`} className="btn btn-primary btn-sheen">
                    <Mail size={15} /> Send an email
                  </a>
                </Magnetic>
                <a href={profile.linkedin} target="_blank" rel="noreferrer" className="btn btn-ghost">
                  Connect on LinkedIn
                </a>
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.12} y={32}>
            <div className="grid h-full gap-4">
              {contactLinks
                .filter((l) => l.icon !== "mail")
                .map((link) => (
                  <a
                    key={link.label}
                    href={link.href}
                    target="_blank"
                    rel="noreferrer"
                    className="card group flex items-center justify-between gap-4 p-6"
                    data-spot
                  >
                    <div className="flex items-center gap-4">
                      <span className="grid h-11 w-11 place-items-center rounded-full border border-ivory/12 bg-ivory/[0.04] text-ivory transition-transform duration-300 group-hover:scale-110 group-hover:border-matrix-green/50 group-hover:text-matrix-green">
                        {link.icon === "github" ? <GithubIcon className="h-5 w-5" /> : <LinkedinIcon className="h-5 w-5" />}
                      </span>
                      <div>
                        <div className="mono-label !text-[0.66rem] text-dim">{link.label}</div>
                        <div className="mt-1 text-[0.98rem] font-medium text-ivory">{link.value}</div>
                      </div>
                    </div>
                    <ArrowUpRight
                      size={18}
                      className="text-dim transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-matrix-green"
                    />
                  </a>
                ))}
              <div className="glass flex items-center gap-3 rounded-[24px] p-6">
                <span className="relative flex h-2.5 w-2.5 shrink-0">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-matrix-amber opacity-60" />
                  <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-matrix-amber" />
                </span>
                <p className="text-[0.9rem] leading-relaxed text-muted">
                  <span className="text-ivory">Open to opportunities</span> — internships and entry-level roles in Hyderabad or
                  remote.
                </p>
              </div>
            </div>
          </Reveal>
        </div>

        {/* Giant email CTA: outlined by default, gradient fill on hover. */}
        <a
          href={`mailto:${profile.email}`}
          className="contact-wordmark mt-16 text-center text-[clamp(2.6rem,13vw,11rem)] md:mt-20"
          aria-label={`Email ${profile.email}`}
        >
          SOHAN@
        </a>
      </div>
    </section>
  );
}
