"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { isCoarsePointer, isLowPowerDevice, prefersReducedMotion } from "@/lib/motion";

/**
 * Magnetic pull for primary actions. The wrapper follows the pointer by a few
 * pixels and eases back on leave. Off for touch, reduced motion and low-power
 * devices.
 */
export function Magnetic({
  children,
  strength = 7,
  className,
}: {
  children: ReactNode;
  strength?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (prefersReducedMotion() || isCoarsePointer() || isLowPowerDevice()) return;

    let raf = 0;
    let tx = 0;
    let ty = 0;
    let x = 0;
    let y = 0;
    let active = false;

    const loop = () => {
      x += (tx - x) * 0.16;
      y += (ty - y) * 0.16;
      el.style.transform =
        Math.abs(tx - x) < 0.05 && Math.abs(ty - y) < 0.05 && !active
          ? ""
          : `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
      if (active || Math.abs(tx - x) >= 0.05 || Math.abs(ty - y) >= 0.05) {
        raf = requestAnimationFrame(loop);
      } else {
        raf = 0;
      }
    };

    const onMove = (event: MouseEvent) => {
      const r = el.getBoundingClientRect();
      const dx = event.clientX - (r.left + r.width / 2);
      const dy = event.clientY - (r.top + r.height / 2);
      const radius = Math.max(r.width, r.height) * 0.85 + 26;
      if (Math.hypot(dx, dy) < radius) {
        tx = Math.max(-strength, Math.min(strength, (dx / radius) * strength));
        ty = Math.max(-strength, Math.min(strength, (dy / radius) * strength));
        active = true;
      } else {
        active = false;
        tx = 0;
        ty = 0;
      }
      if (!raf) raf = requestAnimationFrame(loop);
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    return () => {
      window.removeEventListener("mousemove", onMove);
      cancelAnimationFrame(raf);
      el.style.transform = "";
    };
  }, [strength]);

  return (
    <span ref={ref} className={`magnetic inline-flex ${className ?? ""}`}>
      {children}
    </span>
  );
}
