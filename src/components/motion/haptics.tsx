"use client";

import { useEffect } from "react";

/**
 * Short vibration on touch devices only. Primary actions use the [5, 10, 5]
 * pattern; other controls get a light pulse. Browsers without the Vibration
 * API do nothing.
 */
export function Haptics() {
  useEffect(() => {
    const onUp = (event: PointerEvent) => {
      if (event.pointerType !== "touch") return;
      if (typeof navigator.vibrate !== "function") return;
      const target = event.target as Element | null;
      if (target?.closest?.(".btn-primary, .nav-resume, .carousel-arrow, .carousel-dot")) {
        navigator.vibrate([5, 10, 5]);
      } else if (target?.closest?.("a.btn, button, [role='button']")) {
        navigator.vibrate(8);
      }
    };
    window.addEventListener("pointerup", onUp, { passive: true });
    return () => window.removeEventListener("pointerup", onUp);
  }, []);
  return null;
}
