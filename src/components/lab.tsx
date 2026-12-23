"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowUpRight, Pause, Play, RotateCcw } from "lucide-react";
import { Reveal, SectionHeading } from "@/components/reveal";

const TERM_LINES = [
  "$ git clone https://github.com/BasaSohan/DataAnalytics-L1-SentimentAnalysis.git",
  "Cloning into 'DataAnalytics-L1-SentimentAnalysis'... done.",
  "$ pytest -q",
  "39 passed in 4.12s",
];

/** Terminal readout that types once when it scrolls into view. */
function TerminalReadout() {
  const ref = useRef<HTMLDivElement>(null);
  const frameRef = useRef(0);
  const full = TERM_LINES.join("\n");
  const offsets = TERM_LINES.map((_, i) =>
    TERM_LINES.slice(0, i).reduce((sum, line) => sum + line.length + 1, 0),
  );
  const [pos, setPos] = useState(0);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setPos(full.length);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        setStarted(true);
        const start = performance.now();
        const tick = (now: number) => {
          const next = Math.min(full.length, Math.floor((now - start) / 12));
          setPos(next);
          if (next < full.length) frameRef.current = requestAnimationFrame(tick);
        };
        frameRef.current = requestAnimationFrame(tick);
      },
      { threshold: 0.3 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(frameRef.current);
    };
  }, [full.length]);

  return (
    <div ref={ref} className="lab-terminal" aria-label="Example repository check">
      <div className="lab-term-bar">
        <span className="cv-dots" aria-hidden="true"><span /><span /><span /></span>
        <span className="font-mono text-[0.6rem] uppercase tracking-[0.16em] text-dim">Repository check</span>
        <span className="ml-auto font-mono text-[0.6rem] uppercase tracking-[0.14em] text-matrix-green">{started ? "live" : "idle"}</span>
      </div>
      <pre className="lab-term-code" aria-hidden="true">
        {TERM_LINES.map((line, i) => {
          const start = offsets[i];
          const shown = full.slice(start, Math.min(start + line.length, pos));
          return (
            <span key={i} className="lab-term-line" data-prompt={line.startsWith("$")}>
              {shown}
              {pos > start && pos < start + line.length && <span className="terminal-caret" />}
            </span>
          );
        })}
      </pre>
      <span className="sr-only">{TERM_LINES.join(". ")}</span>
    </div>
  );
}

const workingOn = [
  "Real-time analytics dashboard",
  "LLM-powered code assistant",
  "Kubernetes cluster visualizer",
];

/** Short "Currently Building" list, kept next to the lab section. */
export function WorkingOn() {
  return (
    <section
      id="working-on"
      aria-labelledby="working-on-title"
      className="relative overflow-x-clip border-t border-ivory/[0.07] bg-graphite py-24 md:py-32"
    >
      <div className="container-x">
        <Reveal>
          <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-5">
              <div className="mono-label mb-4 flex items-center gap-2 !text-matrix-blue">
                <span className="eyebrow-dot" aria-hidden="true" /> Currently
              </div>
              <h2
                id="working-on-title"
                className="font-display font-bold text-[2.4rem] leading-[0.98] tracking-[-0.03em] sm:text-[3rem]"
              >
                Currently <span className="editorial-accent">building.</span>
              </h2>
            </div>
            <ul className="lg:col-span-7">
              {workingOn.map((item, i) => (
                <li
                  key={item}
                  className="group relative overflow-hidden border-t border-ivory/[0.08] last:border-b"
                >
                  <div className="flex items-center gap-4 py-6 transition-[padding] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:pl-3 sm:gap-6">
                    <span className="font-mono text-[0.64rem] tracking-[0.16em] text-dim transition-colors group-hover:text-matrix-green">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="font-display text-[1.35rem] leading-tight font-semibold tracking-[-0.03em] text-ivory transition-colors group-hover:text-matrix-green sm:text-[1.85rem]">
                      {item}
                    </span>
                    <span className="ml-auto grid h-9 w-9 shrink-0 place-items-center rounded-full border border-ivory/12 text-dim transition-all duration-300 group-hover:border-matrix-green/60 group-hover:text-matrix-green">
                      <ArrowUpRight size={15} aria-hidden="true" />
                    </span>
                  </div>
                  <span
                    className="absolute bottom-0 left-0 h-px w-0 bg-gradient-to-r from-matrix-green via-matrix-blue to-matrix-amber transition-[width] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:w-full"
                    aria-hidden="true"
                  />
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

interface Pt {
  x: number;
  y: number;
}

function makeData(): Pt[] {
  const pts: Pt[] = [];
  const rnd = (i: number) => {
    const v = Math.sin(i * 91.7 + 13.1) * 43758.5453;
    return v - Math.floor(v);
  };
  const round = (v: number) => Math.round(v * 1000) / 1000;
  for (let i = 0; i < 58; i++) {
    // Round values so server and client render identical coordinates (no hydration mismatch).
    const x = round(Math.min(0.99, Math.max(0.01, 0.03 + (i / 57) * 0.94 + (rnd(i) - 0.5) * 0.02)));
    const y = round(Math.min(4.25, Math.max(0.12, 0.72 + 3.05 * x + (rnd(i + 100) - 0.5) * 0.62)));
    pts.push({ x, y });
  }
  return pts;
}

const W = 420;
const H = 230;
const PAD = 26;
// Rounded so the server and the browser emit identical SVG attributes.
const r2 = (v: number) => Math.round(v * 100) / 100;
const sx = (x: number) => r2(PAD + x * (W - PAD * 2));
const sy = (y: number) => r2(H - PAD - (y / 4.5) * (H - PAD * 2));

/**
 * Gradient Descent Lab — a small live experiment that fits a line to noisy data
 * with batch gradient descent. Everything runs in the browser.
 */
export function Lab() {
  const data = useMemo(makeData, []);
  const [m, setM] = useState(0);
  const [b, setB] = useState(0);
  const [loss, setLoss] = useState<number | null>(null);
  const [iter, setIter] = useState(0);
  const [lr, setLr] = useState(0.2);
  const [running, setRunning] = useState(false);
  const [diverged, setDiverged] = useState(false);

  const state = useRef({ m: 0, b: 0, iter: 0 });
  const lrRef = useRef(lr);
  lrRef.current = lr;

  const lossOf = (mm: number, bb: number) => {
    let total = 0;
    for (const p of data) {
      const e = mm * p.x + bb - p.y;
      total += e * e;
    }
    return total / data.length;
  };

  useEffect(() => {
    setLoss(lossOf(0, 0));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!running) return;
    let frame = 0;
    const tick = () => {
      const s = state.current;
      const rate = lrRef.current;
      for (let k = 0; k < 2; k++) {
        let dm = 0;
        let db = 0;
        for (const p of data) {
          const e = s.m * p.x + s.b - p.y;
          dm += e * p.x;
          db += e;
        }
        dm = (2 / data.length) * dm;
        db = (2 / data.length) * db;
        s.m -= rate * dm;
        s.b -= rate * db;
        s.iter += 1;
      }
      const l = lossOf(s.m, s.b);
      setIter(s.iter);
      // The learning rate was too high: stop and keep the last finite values.
      if (!Number.isFinite(s.m) || !Number.isFinite(s.b) || !Number.isFinite(l)) {
        setDiverged(true);
        setRunning(false);
        return;
      }
      setM(s.m);
      setB(s.b);
      setLoss(l);
      if (s.iter >= 500 || l < 0.0005) {
        setRunning(false);
        return;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [running, data]);

  // Training is finished when it hits the iteration cap or converges.
  const done = iter >= 500 || (loss !== null && loss < 0.0005);

  const reset = () => {
    state.current = { m: 0, b: 0, iter: 0 };
    setRunning(false);
    setDiverged(false);
    setM(0);
    setB(0);
    setIter(0);
    setLoss(lossOf(0, 0));
  };

  const toggleTraining = () => {
    if (running) {
      setRunning(false);
      return;
    }
    // "Train again" after convergence, the cap or divergence starts from zero.
    if (done || diverged) {
      state.current = { m: 0, b: 0, iter: 0 };
      setM(0);
      setB(0);
      setIter(0);
      setLoss(lossOf(0, 0));
      setDiverged(false);
    }
    setRunning(true);
  };

  const x1 = 0;
  const x2 = 1;
  const y1 = m * x1 + b;
  const y2 = m * x2 + b;

  return (
    <section id="lab" aria-labelledby="lab-title" className="section-paper relative bg-paper py-28 md:py-40">
      <div className="container-x">
        <Reveal>
          <SectionHeading
            id="lab-title"
            tone="light"
            index="07"
            eyebrow="Interactive Lab"
            title="Gradient descent, live in your browser."
            description="A small experiment that shows how a model learns. Press Train and watch a line move toward the data as the loss drops."
          />
        </Reveal>

        <Reveal>
          <TerminalReadout />
        </Reveal>

        <Reveal>
          <div className="grid gap-6 lg:grid-cols-[1.25fr_0.75fr]">
            {/* plot lives on a dark instrument panel for contrast and legibility */}
            <div className="rounded-[28px] border border-ivory/10 bg-obsidian p-4 text-ivory shadow-[0_36px_80px_-46px_rgba(17,17,22,0.7)] sm:p-6">
              <div className="mb-3 flex items-center justify-between px-1">
                <span className="font-mono text-[0.62rem] tracking-[0.18em] text-dim uppercase">Linear regression · batch GD</span>
                <span className="flex items-center gap-2 font-mono text-[0.62rem] tracking-[0.12em] text-dim uppercase">
                  <span className="eyebrow-dot" aria-hidden="true" /> live
                </span>
              </div>
              <svg
                viewBox={`0 0 ${W} ${H}`}
                className="h-auto w-full"
                role="img"
                aria-label="Scatter plot of noisy linear data with the current model line"
              >
                <defs>
                  <linearGradient id="lab-line" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#c9ff3d" />
                    <stop offset="100%" stopColor="#ff7a52" />
                  </linearGradient>
                </defs>
                {[0, 1, 2, 3, 4].map((g) => (
                  <g key={g}>
                    <line x1={PAD} x2={W - PAD} y1={sy(g)} y2={sy(g)} stroke="#f3f0e8" strokeOpacity="0.07" />
                    <text x={6} y={sy(g) + 3} fontSize="8" fill="#6e7480" fontFamily="var(--font-mono)">
                      {g}
                    </text>
                  </g>
                ))}
                {data.map((p, i) => {
                  const pred = m * p.x + b;
                  const err = Math.abs(pred - p.y);
                  return (
                    <g key={i}>
                      <line
                        x1={sx(p.x)}
                        y1={sy(p.y)}
                        x2={sx(p.x)}
                        y2={sy(pred)}
                        stroke="#c9ff3d"
                        strokeOpacity={Math.min(0.55, err * 0.4)}
                        strokeWidth="1"
                      />
                      <circle cx={sx(p.x)} cy={sy(p.y)} r="3.4" fill="#ff7a52" fillOpacity="0.6" />
                    </g>
                  );
                })}
                <line
                  x1={sx(x1)}
                  y1={sy(Math.max(-0.5, Math.min(4.6, y1)))}
                  x2={sx(x2)}
                  y2={sy(Math.max(-0.5, Math.min(4.6, y2)))}
                  stroke="url(#lab-line)"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                />
              </svg>

              <div className="mt-5 flex flex-wrap items-center gap-2.5 border-t border-ivory/[0.08] pt-5">
                <button type="button" className="btn btn-primary btn-sheen min-h-11 !px-5 !py-2.5 text-xs" onClick={toggleTraining}>
                  {running ? <Pause size={14} /> : <Play size={14} />}
                  {running ? "Pause" : diverged || done ? (iter === 0 ? "Train" : "Train again") : iter === 0 ? "Train" : "Resume"}
                </button>
                <button type="button" className="btn btn-ghost min-h-11 !px-4 !py-2.5 text-xs" onClick={reset}>
                  <RotateCcw size={13} /> Reset
                </button>
                <label className="ml-auto flex items-center gap-3 text-[0.82rem] text-muted">
                  <span className="whitespace-nowrap font-mono text-[0.66rem] tracking-[0.12em] text-slate uppercase">Learning rate</span>
                  <input
                    type="range"
                    min={0.01}
                    max={0.6}
                    step={0.01}
                    value={lr}
                    onChange={(e) => setLr(Number(e.target.value))}
                    className="lab-slider w-28"
                    aria-label="Learning rate"
                  />
                  <span className="w-9 font-mono text-[0.72rem] text-matrix-amber">{lr.toFixed(2)}</span>
                </label>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 content-start">
              <div className="card-light p-5">
                <div className="mono-label !text-[0.6rem] text-ash">Mean squared error</div>
                <div className="mt-2.5 font-display text-[1.7rem] font-bold leading-none tracking-[-0.03em] text-matrix-green-ink">
                  {diverged || (loss !== null && !Number.isFinite(loss))
                    ? "Diverged"
                    : loss === null
                      ? "—"
                      : loss < 10
                        ? loss.toFixed(4)
                        : loss.toFixed(1)}
                </div>
              </div>
              <div className="card-light p-5">
                <div className="mono-label !text-[0.6rem] text-ash">Iterations</div>
                <div className="mt-2.5 font-display text-[1.7rem] font-bold leading-none tracking-[-0.03em] text-carbon">
                  {iter}
                </div>
              </div>
              <div className="card-light p-5">
                <div className="mono-label !text-[0.6rem] text-ash">Slope (w)</div>
                <div className="mt-2.5 font-display text-[1.7rem] font-bold leading-none tracking-[-0.03em] text-matrix-green-ink">
                  {m.toFixed(3)}
                </div>
              </div>
              <div className="card-light p-5">
                <div className="mono-label !text-[0.6rem] text-ash">Intercept (b)</div>
                <div className="mt-2.5 font-display text-[1.7rem] font-bold leading-none tracking-[-0.03em] text-matrix-green-ink">
                  {b.toFixed(3)}
                </div>
              </div>
              <div className="card-light col-span-2 p-5">
                <p className="text-[0.88rem] leading-[1.75] text-ash">
                  The dataset is generated from <span className="font-mono text-[0.82rem] text-matrix-green-ink">y = 3.05x + 0.72</span> plus
                  noise. Each frame runs batch gradient descent on all 58 points. A very high learning rate can make the loss diverge,
                  so try the slider.
                </p>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
