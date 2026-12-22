"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Check, Copy, Terminal, X } from "lucide-react";
import type { Project } from "@/data/content";
import { caseStudies } from "@/data/case-studies";
import { snippets } from "@/data/snippets";
import { prefersReducedMotion } from "@/lib/motion";

/**
 * Terminal-style code viewer for one project. It types out the clone command
 * and a real code excerpt from the repository. Esc or the close button exits.
 */
export function TerminalModal({ project, onClose }: { project: Project; onClose: () => void }) {
  const snippet = snippets[project.slug];
  const study = caseStudies[project.slug];
  const closeRef = useRef<HTMLButtonElement>(null);
  const windowRef = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);
  const [copied, setCopied] = useState(false);

  const full = useMemo(() => {
    const repoName = project.github.split("/").filter(Boolean).pop() ?? project.slug;
    const lines = [
      `$ git clone ${project.github}.git`,
      `$ cd ${repoName}`,
      "",
      snippet
        ? `# ${snippet.file} · github.com/${snippet.repo}`
        : "# Source excerpt is not bundled for this project.",
    ];
    if (snippet) lines.push(...snippet.code.split("\n"));
    if (study) {
      lines.push("", "# Workflow");
      study.workflow.slice(0, 3).forEach((step, i) => lines.push(`# ${i + 1}. ${step.title}`));
    }
    return lines.join("\n");
  }, [project, snippet, study]);

  const [shown, setShown] = useState(0);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Modal behaviour: lock page scroll, move focus inside, trap Tab and
  // restore both scroll and focus when the viewer closes.
  useEffect(() => {
    if (!mounted) return;
    const previous = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    const focusables = () => {
      const root = windowRef.current;
      if (!root) return [] as HTMLElement[];
      return Array.from(
        root.querySelectorAll<HTMLElement>(
          'button:not([disabled]), a[href], input:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((el) => el.getClientRects().length > 0);
    };

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== "Tab") return;
      const items = focusables();
      if (!items.length) {
        event.preventDefault();
        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      const inside = !!windowRef.current && !!active && windowRef.current.contains(active);
      if (event.shiftKey) {
        if (!inside || active === first) {
          event.preventDefault();
          last.focus();
        }
      } else if (!inside || active === last) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
      previous?.focus?.();
    };
  }, [mounted, onClose]);

  useEffect(() => {
    setShown(0);
    if (prefersReducedMotion()) {
      setShown(full.length);
      return;
    }
    const start = performance.now();
    const duration = Math.min(2600, 500 + full.length * 3);
    let frame = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      setShown(Math.round(full.length * t));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [full]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(full);
      setCopied(true);
      if (typeof navigator.vibrate === "function") navigator.vibrate(8);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      /* clipboard blocked: ignore */
    }
  };

  if (!mounted) return null;

  return createPortal(
    <div className="terminal-panel" role="dialog" aria-modal="true" aria-label={`View code: ${project.title}`} onClick={onClose}>
      <div ref={windowRef} className="terminal-window" onClick={(event) => event.stopPropagation()}>
        <div className="flex items-center justify-between gap-3 border-b border-ivory/10 px-4 py-3">
          <span className="inline-flex items-center gap-2 font-mono text-[0.66rem] uppercase tracking-[0.16em] text-ivory/75">
            <Terminal size={13} className="text-matrix-green" aria-hidden="true" />
            {project.title}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={copy}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-ivory/12 px-3 font-mono text-[0.6rem] uppercase tracking-[0.14em] text-ivory/75 transition-colors hover:border-matrix-green/60 hover:text-matrix-green"
            >
              {copied ? <Check size={12} aria-hidden="true" /> : <Copy size={12} aria-hidden="true" />}
              {copied ? "Copied" : "Copy"}
            </button>
            <span className="hidden font-mono text-[0.6rem] uppercase tracking-[0.14em] text-ivory/40 sm:inline">
              Esc to close
            </span>
            <button ref={closeRef} type="button" className="nav-icon-btn !h-9 !w-9" aria-label="Close code viewer" onClick={onClose}>
              <X size={14} />
            </button>
          </div>
        </div>
        <pre className="terminal-code" aria-label="Code excerpt">
          <code>
            {full.slice(0, shown)}
            {shown < full.length && <span className="terminal-caret" aria-hidden="true" />}
          </code>
        </pre>
      </div>
    </div>,
    document.body,
  );
}
