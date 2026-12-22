"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { isLowPowerDevice, prefersReducedMotion } from "@/lib/motion";

/**
 * Wraps children in a subtle 3D tilt that follows the pointer.
 * Purely visual: falls back to a flat card for touch devices, reduced motion
 * and lower-powered devices.
 */
export function TiltCard({
  children,
  className,
  maxTilt = 4,
  glare = true,
}: {
  children: ReactNode;
  className?: string;
  maxTilt?: number;
  glare?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const enabled = useRef(false);

  useEffect(() => {
    enabled.current =
      !prefersReducedMotion() &&
      !isLowPowerDevice() &&
      window.matchMedia("(pointer: fine)").matches;
  }, []);

  const handleMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse" || !enabled.current) return;
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width - 0.5;
    const py = (event.clientY - rect.top) / rect.height - 0.5;
    el.style.transform = `perspective(1100px) rotateX(${(-py * maxTilt).toFixed(2)}deg) rotateY(${(px * maxTilt).toFixed(2)}deg) translateY(-6px) scale(1.012)`;
    el.style.setProperty("--glare-x", `${((px + 0.5) * 100).toFixed(1)}%`);
    el.style.setProperty("--glare-y", `${((py + 0.5) * 100).toFixed(1)}%`);
    el.style.setProperty("--glare-o", "1");
  };

  const handleLeave = () => {
    const el = ref.current;
    if (!el) return;
    el.style.transform = "";
    el.style.setProperty("--glare-o", "0");
  };

  return (
    <div
      ref={ref}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      className={`tilt-card ${glare ? "tilt-glare" : ""} ${className ?? ""}`}
    >
      {children}
    </div>
  );
}
