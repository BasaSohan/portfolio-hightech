"use client";

import { useEffect, useRef } from "react";

/**
 * HeroField — the single animated backdrop of the hero.
 * A lightweight 2D canvas that fills the whole hero width: slow roaming
 * aurora light plus soft drifting motes. No connecting lines and no WebGL, so
 * it runs on every device. The loop stops when hidden and when motion is
 * reduced (one still frame is drawn instead).
 */

type Tint = readonly [number, number, number];

interface Mote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  depth: number;
  phase: number;
  pulse: number;
  tint: Tint;
}

interface Blob {
  tint: Tint;
  alpha: number;
  x: number;
  y: number;
  ox: number;
  oy: number;
  sx: number;
  sy: number;
  phase: number;
  r: number;
}

const GREEN: Tint = [201, 255, 61];
const BLUE: Tint = [122, 107, 255];
const IVORY: Tint = [243, 240, 232];
const AMBER: Tint = [255, 122, 82];
const TAU = Math.PI * 2;

/** Slow aurora light that crosses the full hero width, left side included. */
const BLOBS: readonly Blob[] = [
  { tint: GREEN, alpha: 0.085, x: 0.2, y: 0.36, ox: 0.16, oy: 0.16, sx: 0.09, sy: 0.07, phase: 0, r: 0.5 },
  { tint: BLUE, alpha: 0.14, x: 0.1, y: 0.8, ox: 0.14, oy: 0.1, sx: 0.06, sy: 0.085, phase: 1.7, r: 0.48 },
  { tint: GREEN, alpha: 0.075, x: 0.78, y: 0.28, ox: 0.1, oy: 0.14, sx: 0.075, sy: 0.06, phase: 3.1, r: 0.46 },
  { tint: AMBER, alpha: 0.045, x: 0.42, y: 0.76, ox: 0.18, oy: 0.08, sx: 0.05, sy: 0.1, phase: 4.4, r: 0.36 },
];

function rgba(tint: Tint, alpha: number) {
  return `rgba(${tint[0]}, ${tint[1]}, ${tint[2]}, ${alpha})`;
}

function pickTint(): Tint {
  const v = Math.random();
  if (v < 0.4) return GREEN;
  if (v < 0.8) return BLUE;
  if (v < 0.92) return IVORY;
  return AMBER;
}

export function HeroField() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduced = motionQuery.matches;

    let w = 0;
    let h = 0;
    let motes: Mote[] = [];

    let raf = 0;
    let last = 0;
    let time = 0;

    let visible = true;
    let pageHidden = document.hidden;
    let pausedByMode = document.documentElement.dataset.focus === "1" || document.documentElement.dataset.code === "1";

    let rawX = 0;
    let rawY = 0;
    let pointerActive = false;
    let parallaxX = 0;
    let parallaxY = 0;

    const makeMote = (): Mote => {
      const r = 0.8 + Math.random() * 1.6;
      const vel = 3 + Math.random() * 8;
      const angle = Math.random() * TAU;
      return {
        x: Math.random() * w,
        y: Math.random() * h,
        vx: Math.cos(angle) * vel,
        vy: Math.sin(angle) * vel,
        r,
        depth: 0.4 + (r / 2.4) * 0.6,
        phase: Math.random() * TAU,
        pulse: 0.5 + Math.random() * 1.1,
        tint: pickTint(),
      };
    };

    const draw = (t: number, dt: number) => {
      ctx.clearRect(0, 0, w, h);

      // 1. Aurora light: soft colour fields that roam across the whole hero.
      const diag = Math.max(w, h);
      for (const b of BLOBS) {
        const bx = (b.x + Math.cos(t * b.sx + b.phase) * b.ox) * w;
        const by = (b.y + Math.sin(t * b.sy + b.phase) * b.oy) * h;
        const rad = diag * b.r;
        const grad = ctx.createRadialGradient(bx, by, 0, bx, by, rad);
        grad.addColorStop(0, rgba(b.tint, b.alpha));
        grad.addColorStop(0.55, rgba(b.tint, b.alpha * 0.35));
        grad.addColorStop(1, rgba(b.tint, 0));
        ctx.fillStyle = grad;
        ctx.fillRect(bx - rad, by - rad, rad * 2, rad * 2);
      }

      // 2. Pointer parallax: the field leans gently toward the cursor.
      const rect = canvas.getBoundingClientRect();
      const localX = rawX - rect.left;
      const localY = rawY - rect.top;
      const over = pointerActive && localX >= 0 && localX <= w && localY >= 0 && localY <= h;
      const tx = over ? localX / w - 0.5 : 0;
      const ty = over ? localY / h - 0.5 : 0;
      const ease = Math.min(1, dt * 3.5);
      parallaxX += (tx * 26 - parallaxX) * ease;
      parallaxY += (ty * 18 - parallaxY) * ease;

      // 3. Drift the motes and paint them with a faint halo and a slow twinkle.
      for (const p of motes) {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.x < -24) p.x = w + 24;
        else if (p.x > w + 24) p.x = -24;
        if (p.y < -24) p.y = h + 24;
        else if (p.y > h + 24) p.y = -24;
        const sx = p.x + parallaxX * p.depth;
        const sy = p.y + parallaxY * p.depth;
        const tw = 0.55 + 0.45 * Math.sin(t * p.pulse + p.phase);
        const rad = p.r * (1 + 0.3 * tw);
        ctx.fillStyle = rgba(p.tint, 0.07 + 0.07 * tw);
        ctx.beginPath();
        ctx.arc(sx, sy, rad * 3.4, 0, TAU);
        ctx.fill();
        ctx.fillStyle = rgba(p.tint, 0.3 + 0.34 * tw);
        ctx.beginPath();
        ctx.arc(sx, sy, rad, 0, TAU);
        ctx.fill();
      }
    };

    const resize = () => {
      const cw = canvas.clientWidth || window.innerWidth;
      const ch = canvas.clientHeight || window.innerHeight;
      if (cw === w && ch === h) return;
      w = cw;
      h = ch;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round(Math.max(30, Math.min(110, (w * h) / 13000)));
      motes = Array.from({ length: count }, makeMote);
      // Paint one frame immediately so the backdrop is never empty.
      draw(time, reduced ? 0 : 0.016);
    };

    const tick = (now: number) => {
      raf = 0;
      if (!visible || pageHidden || pausedByMode || reduced) return;
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016;
      last = now;
      time += dt;
      draw(time, dt);
      raf = requestAnimationFrame(tick);
    };

    const stop = () => {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    };

    const start = () => {
      if (raf || reduced || !visible || pageHidden || pausedByMode) return;
      last = 0;
      raf = requestAnimationFrame(tick);
    };

    const onMotionChange = () => {
      reduced = motionQuery.matches;
      if (reduced) {
        stop();
        draw(time, 0);
      } else {
        start();
      }
    };

    const onVisibility = () => {
      pageHidden = document.hidden;
      if (pageHidden) stop();
      else start();
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      rawX = event.clientX;
      rawY = event.clientY;
      pointerActive = true;
    };

    const onPointerLeave = () => {
      pointerActive = false;
    };

    // Pause while focus mode or code mode hides the decoration.
    const modeObserver = new MutationObserver(() => {
      const html = document.documentElement;
      pausedByMode = html.dataset.focus === "1" || html.dataset.code === "1";
      if (pausedByMode) stop();
      else start();
    });
    modeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-focus", "data-code"],
    });

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) start();
        else stop();
      },
      { threshold: 0.01 },
    );
    io.observe(canvas);

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    motionQuery.addEventListener("change", onMotionChange);
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("pointerleave", onPointerLeave);
    window.addEventListener("blur", onPointerLeave);

    resize();
    start();

    return () => {
      stop();
      io.disconnect();
      ro.disconnect();
      modeObserver.disconnect();
      motionQuery.removeEventListener("change", onMotionChange);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("blur", onPointerLeave);
    };
  }, []);

  return <canvas ref={ref} className="hero-field" aria-hidden="true" />;
}
