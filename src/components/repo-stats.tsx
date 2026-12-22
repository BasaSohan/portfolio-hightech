"use client";

import { useEffect, useMemo, useState } from "react";
import { Star } from "lucide-react";

interface Stats {
  stars: number;
  forks: number;
}

/**
 * Live GitHub stats for one repository. The request only runs while the card
 * is the active slide, and the result is cached for the session. If the GitHub
 * API is rate-limited or offline, the badge shows a dash instead of a number.
 */
export function RepoStats({ github, active }: { github: string; active: boolean }) {
  const repo = useMemo(() => {
    try {
      const url = new URL(github);
      const parts = url.pathname.replace(/^\/|\/$/g, "").split("/");
      return parts.length >= 2 ? `${parts[0]}/${parts[1]}` : "";
    } catch {
      return "";
    }
  }, [github]);

  const [stats, setStats] = useState<Stats | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!repo || !active) return;
    const key = `sb-repo-${repo}`;
    try {
      const cached = window.sessionStorage.getItem(key);
      if (cached) {
        setStats(JSON.parse(cached) as Stats);
        return;
      }
    } catch {
      /* private mode: ignore */
    }
    let cancelled = false;
    fetch(`https://api.github.com/repos/${repo}`)
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error("GitHub API error"))))
      .then((data: { stargazers_count?: number; forks_count?: number }) => {
        if (cancelled) return;
        const next: Stats = {
          stars: Number(data.stargazers_count ?? 0),
          forks: Number(data.forks_count ?? 0),
        };
        setStats(next);
        try {
          window.sessionStorage.setItem(key, JSON.stringify(next));
        } catch {
          /* private mode: ignore */
        }
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [repo, active]);

  return (
    <span
      className="inline-flex items-center gap-2 rounded-full border border-ivory/12 bg-obsidian/70 px-3 py-1.5 font-mono text-[0.62rem] uppercase tracking-[0.14em] text-ivory/80 backdrop-blur-md"
      title="Live from the GitHub API"
      aria-label={
        stats
          ? `${stats.stars} GitHub stars and ${stats.forks} forks`
          : failed
            ? "GitHub stats unavailable"
            : "Loading GitHub stats"
      }
    >
      <Star size={11} className="text-matrix-amber" aria-hidden="true" />
      {stats ? stats.stars : failed ? "—" : "···"}
      <span className="text-ivory/35" aria-hidden="true">
        /
      </span>
      {stats ? stats.forks : failed ? "—" : "···"}
      <span className="sr-only">stars / forks</span>
    </span>
  );
}
