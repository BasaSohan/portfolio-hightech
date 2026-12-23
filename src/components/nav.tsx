"use client";

import { useEffect, useRef, useState, type MouseEvent as ReactMouseEvent } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { BookOpen, Download, Menu, Search, X } from "lucide-react";
import { profile } from "@/data/content";
import { useFocusMode } from "@/lib/focus-mode";
import { inViewportBand } from "@/lib/viewport";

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
  const [focusMode, setFocusMode] = useFocusMode();

  // Progress bar: written straight to the DOM, so React never renders per frame.
  const progressRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const bar = progressRef.current;
    let last = window.scrollY > 32;
    let frame = 0;
    const onScroll = () => {
      const next = window.scrollY > 32;
      if (next !== last) {
        last = next;
        setScrolled(next);
      }
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const span = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        const p = Math.min(1, Math.max(0, window.scrollY / span));
        if (bar) {
          bar.style.transform = `scaleX(${p.toFixed(4)})`;
          bar.classList.toggle("visible", p > 0.1);
        }
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    if (!isHome) return;
    const ids = ["top", ...links.map((l) => l.id)];
    const sections = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => !!el);
    if (!sections.length) return;
    // Only the link whose section spans the reading line is highlighted, so
    // the pill clears while passing through the sections without a link
    // (Engineering, Achievements, Lab) instead of sticking to the last one.
    const update = () => {
      const line = window.innerHeight * 0.4;
      const current = sections.find((el) => {
        const rect = el.getBoundingClientRect();
        return rect.top <= line && rect.bottom > line;
      });
      setActive(current ? current.id : "");
    };
    const observer = new IntersectionObserver(update, {
      rootMargin: "-40% 0px -60% 0px",
      threshold: 0,
    });
    sections.forEach((s) => observer.observe(s));
    update();
    window.addEventListener("resize", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
    };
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

  // Close the mobile sheet when the viewport grows to desktop, so the
  // scroll lock never stays on for the desktop layout.
  useEffect(() => {
    if (!open) return;
    const mq = window.matchMedia("(min-width: 768px)");
    const onChange = (event: MediaQueryListEvent) => {
      if (event.matches) setOpen(false);
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [open]);

  // Close the mobile sheet with Escape.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  // Arrow keys move to the previous or next section on the home page. Inputs,
  // open dialogs, Code Mode and arrow-owned widgets (the project carousel) keep
  // their own arrow keys.
  useEffect(() => {
    if (!isHome) return;
    const order = [
      "top",
      "engineering",
      "about",
      "skills",
      "projects",
      "experience",
      "achievements",
      "lab",
      "contact",
    ];
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      if (target?.closest?.("[data-arrow-owner]")) return;
      // An arrow-owned widget in view (the projects carousel) takes priority
      // over section navigation for left/right arrows.
      if (inViewportBand(document.querySelector("[data-arrow-owner]"))) return;
      if (document.documentElement.dataset.code === "1") return;
      if (document.querySelector('[role="dialog"]')) return;
      const sections = order
        .map((id) => document.getElementById(id))
        .filter((el): el is HTMLElement => !!el);
      if (sections.length < 2) return;
      const marker = window.innerHeight * 0.4;
      let current = 0;
      sections.forEach((el, i) => {
        if (el.getBoundingClientRect().top <= marker) current = i;
      });
      const next = (current + (e.key === "ArrowRight" ? 1 : -1) + sections.length) % sections.length;
      const dest = sections[next];
      e.preventDefault();
      const unhandled = window.dispatchEvent(
        new CustomEvent("sb-scroll-to", { detail: dest.id, cancelable: true }),
      );
      if (unhandled) dest.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isHome, reduced]);

  const hrefFor = (id: string) => (isHome ? `#${id}` : `/#${id}`);

  // On the home page the logo scrolls back to the top instead of re-navigating.
  const onLogoClick = (event: ReactMouseEvent<HTMLAnchorElement>) => {
    if (!isHome || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const unhandled = window.dispatchEvent(new CustomEvent("sb-scroll-top", { cancelable: true }));
    if (unhandled) window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
  };

  return (
    <header className="fixed inset-x-0 top-0 z-50 pt-3 sm:pt-4">
      <div className="container-x">
        <nav
          className={`nav-pill ${scrolled || !isHome || open ? "is-scrolled" : ""}`}
          aria-label="Main navigation"
        >
          <Link href="/" onClick={onLogoClick} className="group -my-1 flex shrink-0 items-center gap-2.5 py-1 pr-1">
            <span className="brand-mark relative grid h-9 w-9 place-items-center rounded-full border border-ivory/15 bg-ivory/[0.05] text-[1.35rem] text-ivory transition-colors group-hover:border-matrix-green/70">
              SB
              <span className="absolute right-0 top-0 h-1.5 w-1.5 rounded-full bg-matrix-amber shadow-[0_0_10px_#ff7a52]" />
            </span>
            <span className="hidden font-display text-[0.92rem] font-medium tracking-tight text-ivory sm:inline">
              Sohan Basa
            </span>
            <span className="sr-only">— home</span>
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
            <button
              type="button"
              className="nav-search hidden xl:inline-flex"
              aria-label="Quick search: sections and projects (Control or Command + K)"
              title="Quick search · Ctrl/⌘ K"
              onClick={() => window.dispatchEvent(new Event("sb-open-search"))}
            >
              <Search size={13} aria-hidden="true" />
              <span>Search</span>
              <kbd className="nav-kbd">⌘K</kbd>
            </button>
            <span className="xl:hidden">
              <button
                type="button"
                className="nav-icon-btn"
                aria-label="Quick search: sections and projects"
                title="Quick search · Ctrl/⌘ K"
                onClick={() => window.dispatchEvent(new Event("sb-open-search"))}
              >
                <Search size={16} />
              </button>
            </span>
            <span className="hidden sm:block">
              <a href={hrefFor("contact")} className="nav-talk" title="Keyboard: ← → move between sections, ? shows all shortcuts">
                Let&apos;s talk
              </a>
            </span>
            <span className="hidden lg:block">
              <a href={profile.resume} download className="nav-resume">
                <Download size={14} /> Resume
              </a>
            </span>
            <button
              type="button"
              className="nav-icon-btn"
              aria-pressed={focusMode}
              aria-label={focusMode ? "Exit focus mode" : "Focus mode: hide motion and effects"}
              title={focusMode ? "Exit focus mode" : "Focus mode: hide motion and effects"}
              onClick={() => setFocusMode(!focusMode)}
            >
              <BookOpen size={16} />
            </button>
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

          <div ref={progressRef} className="nav-progress" aria-hidden="true" />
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
                  className={`flex items-center justify-between py-4 font-display text-[1.7rem] font-bold leading-none tracking-[-0.03em] text-ivory transition-all duration-500 ${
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
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                window.dispatchEvent(new Event("sb-open-search"));
              }}
              className="btn btn-ghost !py-2.5 text-xs"
            >
              <Search size={14} /> Search
            </button>
            <a href={hrefFor("contact")} onClick={() => setOpen(false)} className="btn btn-primary btn-sheen !py-2.5 text-xs">
              Let&apos;s talk
            </a>
            <a href={profile.resume} download className="btn btn-ghost !py-2.5 text-xs">
              <Download size={14} /> Resume
            </a>
          </div>
        </div>
      </div>
    </header>
  );
}
