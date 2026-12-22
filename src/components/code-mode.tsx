"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy, X } from "lucide-react";
import { projects } from "@/data/content";
import { snippets } from "@/data/snippets";
import { useCodeMode } from "@/lib/code-mode";

/**
 * Code Mode overlay: Cmd/Ctrl + Shift + C opens a plain screen with real code
 * excerpts from the public repositories. Esc exits. No glow, no motion, no
 * decorative layers.
 */
export function CodeMode() {
  const [on, setOn] = useCodeMode();
  const onRef = useRef(on);
  onRef.current = on;
  const closeRef = useRef<HTMLButtonElement>(null);
  const [copied, setCopied] = useState<string | null>(null);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const isToggle =
        (event.metaKey || event.ctrlKey) &&
        event.shiftKey &&
        (event.code === "KeyC" || event.key.toLowerCase() === "c");
      if (isToggle) {
        event.preventDefault();
        setOn(!onRef.current);
        return;
      }
      if (event.key === "Escape" && onRef.current) {
        event.preventDefault();
        setOn(false);
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [setOn]);

  useEffect(() => {
    if (!on) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = previous;
    };
  }, [on]);

  const copy = async (slug: string, code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(slug);
      if (typeof navigator.vibrate === "function") navigator.vibrate(8);
      window.setTimeout(() => setCopied((current) => (current === slug ? null : current)), 1600);
    } catch {
      /* clipboard blocked: ignore */
    }
  };

  if (!on) return null;

  const items = projects.filter((project) => snippets[project.slug]);

  return (
    <div className="code-screen" role="dialog" aria-modal="true" aria-label="Code Mode — source excerpts">
      <div className="mx-auto max-w-4xl">
        <header className="flex items-start justify-between gap-4 border-b border-ivory/10 pb-5">
          <div>
            <div className="font-mono text-[0.66rem] uppercase tracking-[0.18em] text-matrix-green">Code mode</div>
            <h2 className="mt-2 font-display text-[2rem] font-bold leading-none tracking-[-0.03em] sm:text-[2.5rem]">
              Sohan Basa / source excerpts
            </h2>
            <p className="mt-3 max-w-xl text-[0.92rem] leading-relaxed text-ivory/70">
              Plain code from the public repositories. Press <kbd className="shortcut-key">Esc</kbd> to exit, or{" "}
              <kbd className="shortcut-key">Ctrl/⌘</kbd> <kbd className="shortcut-key">Shift</kbd>{" "}
              <kbd className="shortcut-key">C</kbd> to open or close this view.
            </p>
          </div>
          <button
            ref={closeRef}
            type="button"
            className="nav-icon-btn shrink-0"
            aria-label="Exit code mode"
            onClick={() => setOn(false)}
          >
            <X size={16} />
          </button>
        </header>

        <ol className="mt-8 space-y-8">
          {items.map((project, i) => {
            const snippet = snippets[project.slug];
            return (
              <li key={project.slug}>
                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                  <h3 className="font-display text-[1.1rem] font-semibold tracking-tight text-ivory">
                    <span className="mr-2 font-mono text-[0.64rem] font-normal tracking-[0.16em] text-ivory/40">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    {project.title}
                  </h3>
                  <a
                    href={snippet.url}
                    target="_blank"
                    rel="noreferrer"
                    className="font-mono text-[0.66rem] uppercase tracking-[0.14em] text-matrix-blue hover:text-matrix-green"
                  >
                    {snippet.file}
                  </a>
                </div>
                <div className="code-block mt-3">
                  <div className="flex items-center justify-between gap-3 border-b border-ivory/10 px-4 py-2">
                    <span className="font-mono text-[0.62rem] uppercase tracking-[0.16em] text-ivory/50">
                      {snippet.lang} · {snippet.repo}
                    </span>
                    <button
                      type="button"
                      onClick={() => copy(project.slug, snippet.code)}
                      className="inline-flex items-center gap-1.5 font-mono text-[0.62rem] uppercase tracking-[0.14em] text-ivory/70 transition-colors hover:text-matrix-green"
                    >
                      {copied === project.slug ? <Check size={12} /> : <Copy size={12} />}
                      {copied === project.slug ? "Copied" : "Copy"}
                    </button>
                  </div>
                  <pre className="code-pre">
                    <code>{snippet.code}</code>
                  </pre>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
