"use client";

import { useEffect, useRef } from "react";
import { isLowPowerDevice, prefersReducedMotion } from "@/lib/motion";

type Shape = "default" | "pointer" | "text" | "grab" | "grabbing" | "crosshair";

/**
 * Gradient blob cursor for desktop pointers. The blob changes shape with the
 * element under it: link, text field, draggable/grab area or a 3D canvas.
 * Hidden for touch devices, reduced motion and lower-powered devices.
 */
export function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefersReducedMotion() || isLowPowerDevice()) return;
    if (window.matchMedia("(pointer: coarse)").matches) return;

    const dot = dotRef.current;
    const ring = ringRef.current;
    if (!dot || !ring) return;

    let mx = window.innerWidth / 2;
    let my = window.innerHeight / 2;
    let rx = mx;
    let ry = my;
    let frame = 0;
    let pressed = false;
    let baseShape: Shape = "default";

    const shapeFor = (el: HTMLElement | null): Shape => {
      if (!el?.closest) return "default";
      if (el.closest("input, textarea, [contenteditable='true'], [data-cursor='text']")) return "text";
      if (el.closest("canvas, .hero-canvas-shell, .skills-stage-canvas, [data-cursor='crosshair']")) return "crosshair";
      if (el.closest("[data-cursor='grab'], [draggable='true']")) return "grab";
      if (el.closest("a, button, [role='button'], summary, select, label")) return "pointer";
      return "default";
    };

    const renderShape = () => {
      const shape: Shape = pressed && baseShape === "grab" ? "grabbing" : baseShape;
      ring.dataset.shape = shape;
    };

    const onMove = (e: MouseEvent) => {
      mx = e.clientX;
      my = e.clientY;
      dot.style.opacity = "1";
      ring.style.opacity = "1";
      dot.style.transform = `translate(${mx}px, ${my}px)`;
      baseShape = shapeFor(e.target as HTMLElement | null);
      renderShape();
    };

    const onDown = () => {
      pressed = true;
      ring.setAttribute("data-pressed", "true");
      if (baseShape === "grab") baseShape = "grab";
      renderShape();
    };
    const onUp = () => {
      pressed = false;
      ring.setAttribute("data-pressed", "false");
      renderShape();
    };
    const onLeave = () => {
      dot.style.opacity = "0";
      ring.style.opacity = "0";
    };

    const loop = () => {
      rx += (mx - rx) * 0.16;
      ry += (my - ry) * 0.16;
      ring.style.transform = `translate(${rx}px, ${ry}px)`;
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);

    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("mousedown", onDown);
    window.addEventListener("mouseup", onUp);
    document.documentElement.addEventListener("mouseleave", onLeave);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mousedown", onDown);
      window.removeEventListener("mouseup", onUp);
      document.documentElement.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  return (
    <>
      <div ref={dotRef} className="cursor-dot" aria-hidden="true" />
      <div ref={ringRef} className="cursor-ring" data-shape="default" aria-hidden="true" />
    </>
  );
}
