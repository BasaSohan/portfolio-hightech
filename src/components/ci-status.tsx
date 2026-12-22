"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";

interface WorkflowRun {
  status?: string;
  conclusion?: string | null;
  name?: string;
  html_url?: string;
  updated_at?: string;
  head_branch?: string;
}

type State =
  | { kind: "loading" }
  | { kind: "run"; run: WorkflowRun; repo: string }
  | { kind: "none"; repo: string }
  | { kind: "error"; repo: string };

const repos = [
  { repo: "nexus-saas", label: "Nexus SaaS" },
  { repo: "week11-ecommerce-microservices", label: "E-Commerce Microservices" },
  { repo: "DataAnalytics-L2-FraudDetection", label: "Fraud Detection" },
];

function statusTone(state: State): { dot: string; label: string } {
  if (state.kind === "loading") return { dot: "bg-matrix-blue", label: "Checking" };
  if (state.kind === "error") return { dot: "bg-matrix-blue", label: "Unavailable" };
  if (state.kind === "none") return { dot: "bg-matrix-amber", label: "No workflow runs" };
  const { status, conclusion } = state.run;
  if (status && status !== "completed") return { dot: "bg-matrix-amber", label: status };
  if (conclusion === "success") return { dot: "bg-matrix-green", label: "Passing" };
  if (conclusion === "failure" || conclusion === "timed_out" || conclusion === "cancelled") {
    return { dot: "bg-matrix-amber", label: conclusion.replace("_", " ") };
  }
  return { dot: "bg-matrix-blue", label: conclusion ?? "Unknown" };
}

function timeAgo(iso?: string) {
  if (!iso) return "";
  const then = new Date(iso).getTime();
  if (!Number.isFinite(then)) return "";
  const mins = Math.max(0, Math.round((Date.now() - then) / 60000));
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.round(hours / 24)}d ago`;
}

/**
 * Live CI status for three public repositories, read from the GitHub Actions
 * API when the panel enters the viewport. Errors and empty histories are shown
 * as they are: no fake pass/fail states.
 */
export function CiStatus() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  const [states, setStates] = useState<Record<string, State>>(() =>
    Object.fromEntries(repos.map((r) => [r.repo, { kind: "loading" } as State])),
  );

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { rootMargin: "160px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!inView) return;
    let cancelled = false;
    repos.forEach(({ repo }) => {
      const key = `sb-ci-${repo}`;
      try {
        const cached = window.sessionStorage.getItem(key);
        if (cached) {
          const parsed = JSON.parse(cached) as State;
          setStates((prev) => ({ ...prev, [repo]: parsed }));
          return;
        }
      } catch {
        /* private mode: ignore */
      }
      fetch(`https://api.github.com/repos/BasaSohan/${repo}/actions/runs?per_page=1`)
        .then((res) => (res.ok ? res.json() : Promise.reject(new Error("GitHub API error"))))
        .then((data: { total_count?: number; workflow_runs?: WorkflowRun[] }) => {
          if (cancelled) return;
          const run = data.workflow_runs?.[0];
          const next: State = run ? { kind: "run", run, repo } : { kind: "none", repo };
          setStates((prev) => ({ ...prev, [repo]: next }));
          try {
            window.sessionStorage.setItem(key, JSON.stringify(next));
          } catch {
            /* private mode: ignore */
          }
        })
        .catch(() => {
          if (cancelled) return;
          setStates((prev) => ({ ...prev, [repo]: { kind: "error", repo } }));
        });
    });
    return () => {
      cancelled = true;
    };
  }, [inView]);

  return (
    <div ref={rootRef} className="grid gap-2.5">
      {repos.map(({ repo, label }) => {
        const state = states[repo];
        const tone = statusTone(state);
        const detail =
          state.kind === "run"
            ? `${state.run.name ?? "Workflow"}${state.run.head_branch ? ` · ${state.run.head_branch}` : ""}`
            : state.kind === "none"
              ? "Repository has no Actions runs"
              : state.kind === "error"
                ? "GitHub API unavailable or rate-limited"
                : "Reading latest run";
        const view = state.kind === "run" ? state.run.html_url : `https://github.com/BasaSohan/${repo}/actions`;
        return (
          <a
            key={repo}
            href={view ?? `https://github.com/BasaSohan/${repo}/actions`}
            target="_blank"
            rel="noreferrer"
            className="group flex items-center justify-between gap-4 rounded-2xl border border-ivory/[0.08] bg-obsidian/50 px-4 py-3 transition-colors hover:border-matrix-blue/50"
          >
            <span className="flex min-w-0 items-center gap-3">
              <span className={`h-2 w-2 shrink-0 rounded-full ${tone.dot}`} aria-hidden="true" />
              <span className="min-w-0">
                <span className="block truncate font-display text-[0.92rem] font-medium text-ivory">{label}</span>
                <span className="mt-0.5 block truncate font-mono text-[0.6rem] uppercase tracking-[0.12em] text-dim">
                  {detail}
                  {state.kind === "run" && state.run.updated_at ? ` · ${timeAgo(state.run.updated_at)}` : ""}
                </span>
              </span>
            </span>
            <span className="flex shrink-0 items-center gap-2 font-mono text-[0.62rem] uppercase tracking-[0.14em] text-ivory/70">
              {tone.label}
              <ArrowUpRight
                size={13}
                className="text-dim transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </span>
          </a>
        );
      })}
    </div>
  );
}
