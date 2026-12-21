"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { motion, useReducedMotion, useScroll, useSpring } from "framer-motion";
import { Download, Menu, X } from "lucide-react";
import { profile } from "@/data/content";

const links = [
  { id: "about", label: "About" },
  { id: "skills", label: "Skills" },
  { id: "projects", label: "Projects" },
  { id: "experience", label: "Experience" },
  { id: "contact", label: "Contact" },
];

export function Nav() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const reduced = useReducedMotion();
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState("top");
  const [open, setOpen] = useState(false);

  // Scroll progress runs on a motion value: no React re-render per frame.
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 260,
    damping: 40,
    restDelta: 0.001,
  });

  useEffect(() => {
    let last = window.scrollY > 32;
    const onScroll = () => {
      const next = window.scrollY > 32;
      if (next !== last) {
        last = next;
        setScrolled(next);
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!isHome) return;
    const ids = ["top", ...links.map((l) => l.id)];
    const sections = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => !!el);
    if (!sections.length) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) setActive(visible.target.id);
      },
      { rootMargin: "-35% 0px -55% 0px", threshold: [0.01, 0.15, 0.4] },
    );
    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, [isHome]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  // Close the mobile sheet with Escape.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const hrefFor = (id: string) => (isHome ? `#${id}` : `/#${id}`);

  return (
    <header className="fixed inset-x-0 top-0 z-50 pt-3 sm:pt-4">
      <div className="container-x">
        <nav
          className={`nav-pill ${scrolled || !isHome || open ? "is-scrolled" : ""}`}
          aria-label="Main navigation"
        >
          <Link href="/" className="group -my-1 flex shrink-0 items-center gap-2.5 py-1 pr-1" aria-label="Sohan Basa — home">
            <span className="relative grid h-9 w-9 place-items-center rounded-full border border-ivory/15 bg-ivory/[0.05] font-serif text-[1.05rem] italic leading-none text-ivory transition-colors group-hover:border-cobalt-soft/60">
              SB
              <span className="absolute right-0 top-0 h-1.5 w-1.5 rounded-full bg-lime shadow-[0_0_10px_#c7f36b]" />
            </span>
            <span className="hidden font-display text-[0.92rem] font-medium tracking-tight text-ivory sm:inline">
              Sohan Basa
            </span>
          </Link>

          <ul className="hidden items-center gap-1 md:flex">
            {links.map((l) => {
              const isActive = isHome && active === l.id;
              return (
                <li key={l.id}>
                  <a
                    className="nav-link px-3.5"
                    href={hrefFor(l.id)}
                    data-active={isActive}
                    aria-current={isActive ? "location" : undefined}
                  >
                    {l.label}
                    {isActive && (
                      <motion.span
                        layoutId="nav-active-indicator"
                        className="nav-indicator"
                        transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 360, damping: 32 }}
                      />
                    )}
                  </a>
                </li>
              );
            })}
          </ul>

          <div className="flex items-center gap-2">
            <span className="hidden sm:block">
              <Link href="/#contact" className="nav-talk">
                Let&apos;s talk
              </Link>
            </span>
            <span className="hidden lg:block">
              <a href={profile.resume} download className="nav-resume">
                <Download size={14} /> Resume
              </a>
            </span>
            <span className="md:hidden">
              <button
                type="button"
                className="nav-icon-btn"
                aria-label={open ? "Close menu" : "Open menu"}
                aria-expanded={open}
                aria-controls="mobile-menu"
                onClick={() => setOpen((v) => !v)}
              >
                {open ? <X size={18} /> : <Menu size={18} />}
              </button>
            </span>
          </div>

          <motion.div
            className="nav-progress"
            style={{ scaleX: reduced ? scrollYProgress : smoothProgress }}
            aria-hidden="true"
          />
        </nav>

        {/* mobile menu */}
        <div
          id="mobile-menu"
          aria-hidden={!open}
          inert={!open ? true : undefined}
          className={`nav-sheet transition-[max-height,opacity] duration-500 md:hidden ${
            open ? "visible max-h-[460px] opacity-100" : "invisible pointer-events-none max-h-0 opacity-0"
          }`}
        >
          <ul className="flex flex-col px-5 py-3">
            {links.map((l, i) => (
              <li key={l.id} className="border-b border-ivory/[0.07] last:border-0">
                <a
                  href={hrefFor(l.id)}
                  onClick={() => setOpen(false)}
                  className={`flex items-center justify-between py-4 font-serif text-[1.7rem] leading-none text-ivory transition-all duration-500 ${
                    open ? "translate-x-0 opacity-100" : "-translate-x-3 opacity-0"
                  }`}
                  style={{ transitionDelay: open ? `${80 + i * 45}ms` : "0ms" }}
                >
                  {l.label}
                  <span className="font-mono text-[0.68rem] tracking-[0.16em] text-dim">0{i + 1}</span>
                </a>
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-2 border-t border-ivory/[0.07] px-5 py-4">
            <Link href="/#contact" onClick={() => setOpen(false)} className="btn btn-primary btn-sheen !py-2.5 text-xs">
              Let&apos;s talk
            </Link>
            <a href={profile.resume} download className="btn btn-ghost !py-2.5 text-xs">
              <Download size={14} /> Resume
            </a>
          </div>
        </div>
      </div>
    </header>
  );
}
