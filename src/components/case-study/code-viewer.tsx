"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowUpRight, Check, Copy, ExternalLink, FileCode2, Terminal } from "lucide-react";
import { snippets } from "@/data/snippets";

/**
 * Readable source excerpt for a case study. Lines light up in sequence when
 * the viewer scrolls into view, the copy button confirms with a check, and
 * the CodeSandbox link previews its terminal command while the repo opens.
 */
export function CodeViewer({ slug, title }: { slug: string; title: string }) {
  const snippet = snippets[slug];
  const rootRef = useRef<HTMLDivElement>(null);
  const copyTimer = useRef<number | null>(null);
  const sandboxTimer = useRef<number | null>(null);
  const [lit, setLit] = useState(false);
  const [copied, setCopied] = useState(false);
  const [opening, setOpening] = useState(false);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setLit(true);
          io.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(
    () => () => {
      if (copyTimer.current) window.clearTimeout(copyTimer.current);
      if (sandboxTimer.current) window.clearTimeout(sandboxTimer.current);
    },
    [],
  );

  if (!snippet) return null;

  const lines = snippet.code.split("\n");
  const sandboxHref = `https://codesandbox.io/s/github/BasaSohan/${snippet.repo}`;

  const copy = async () => {
    let copiedOk = false;
    try {
      await navigator.clipboard.writeText(snippet.code);
      copiedOk = true;
    } catch {
      // Fallback for browsers that block the async clipboard API.
      try {
        const area = document.createElement("textarea");
        area.value = snippet.code;
        area.setAttribute("readonly", "");
        area.style.position = "fixed";
        area.style.opacity = "0";
        document.body.appendChild(area);
        area.select();
        copiedOk = document.execCommand("copy");
        area.remove();
      } catch {
        copiedOk = false;
      }
    }
    if (!copiedOk) return;
    setCopied(true);
    if (typeof navigator.vibrate === "function") navigator.vibrate(8);
    if (copyTimer.current) window.clearTimeout(copyTimer.current);
    copyTimer.current = window.setTimeout(() => setCopied(false), 1800);
  };

  const openSandbox = () => {
    setOpening(true);
    if (sandboxTimer.current) window.clearTimeout(sandboxTimer.current);
    sandboxTimer.current = window.setTimeout(() => setOpening(false), 2400);
  };

  return (
    <div ref={rootRef} className="cv" data-lit={lit ? "true" : "false"}>
      <div className="cv-bar">
        <div className="cv-dots" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        <span className="cv-file">
          <FileCode2 size={14} className="text-matrix-green" aria-hidden="true" />
          <span className="truncate">{snippet.file}</span>
        </span>
        <span className="cv-meta">
          {snippet.lang} · {lines.length} lines
        </span>
        <div className="cv-actions">
          <button
            type="button"
            onClick={copy}
            className="cv-btn"
            data-copied={copied ? "true" : "false"}
            aria-label={copied ? "Copied source excerpt" : "Copy source excerpt"}
          >
            {copied ? <Check size={13} aria-hidden="true" /> : <Copy size={13} aria-hidden="true" />}
            <span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
          </button>
          <a
            href={sandboxHref}
            target="_blank"
            rel="noreferrer"
            onClick={openSandbox}
            className="cv-btn cv-btn-accent"
          >
            <ExternalLink size={13} aria-hidden="true" />
            <span>Open in CodeSandbox</span>
            <span className="sr-only"> — {title} repository, opens in a new tab</span>
          </a>
        </div>
      </div>

      <pre className="cv-code" tabIndex={0} aria-label={`${snippet.file} excerpt from ${title}`}>
        <code>
          {lines.map((line, i) => (
            <span
              key={i}
              className="cv-line"
              data-line={i + 1}
              style={{ "--i": Math.min(i, 28) } as CSSProperties}
            >
              <span className="cv-ln" aria-hidden="true">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="cv-text">{line || " "}</span>
            </span>
          ))}
        </code>
      </pre>

      <div className="cv-foot">
        <a href={snippet.url} target="_blank" rel="noreferrer" className="cv-repo">
          github.com/BasaSohan/{snippet.repo}
          <ArrowUpRight size={12} aria-hidden="true" />
        </a>
        <span className="cv-term" data-open={opening ? "true" : "false"} aria-hidden="true">
          <Terminal size={12} />
          <span className="cv-term-line">
            $ npx codesandbox github/BasaSohan/{snippet.repo}
          </span>
          <span className="terminal-caret" />
        </span>
      </div>
    </div>
  );
}
