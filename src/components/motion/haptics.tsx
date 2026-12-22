"use client";

import { useEffect } from "react";

/**
 * Short vibration on touch devices only. Primary actions get a stronger pulse
 * than secondary controls. Browsers without the Vibration API do nothing.
 */
export function Haptics() {
  useEffect(() => {
    const onUp = (event: PointerEvent) => {
      if (event.pointerType !== "touch") return;
      if (typeof navigator.vibrate !== "function") return;
      const target = event.target as Element | null;
      if (target?.closest?.(".btn-primary")) {
        navigator.vibrate(18);
      } else if (target?.closest?.("a.btn, button, [role='button']")) {
        navigator.vibrate(8);
      }
    };
    window.addEventListener("pointerup", onUp, { passive: true });
    return () => window.removeEventListener("pointerup", onUp);
  }, []);
  return null;
}
