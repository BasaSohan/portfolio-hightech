// Shared motion tokens and capability checks.
// One easing curve and one timing scale across GSAP, Framer Motion and CSS.

/** Primary easing for entrances (matches cubic-bezier(0.22, 1, 0.36, 1)). */
export const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];
/** GSAP name for the same curve. */
export const GSAP_EASE = "power3.out";

export const DURATION = {
  fast: 0.45,
  base: 0.8,
  slow: 1.05,
  reveal: 0.8,
} as const;

export const STAGGER = {
  tight: 0.04,
  base: 0.07,
  loose: 0.1,
} as const;

/** One wide stagger step for hero and showcase sequences. */
export const STAGGER_STEP = 0.15;

/** Shared transition factory: one curve, optional delay. */
export const TRANSITION = (delay = 0) => ({
  duration: 0.8,
  ease: EASE_OUT,
  delay,
});

/** Slow hue rotation for accent lights and decorative gradients. */
export const COLOR_SHIFT = (t: number) => `hsl(${(t * 137.5) % 360}, 80%, 55%)`;

/** True when the user asks for reduced motion. Safe on the server. */
export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** True on touch-first devices. Safe on the server. */
export function isCoarsePointer(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(pointer: coarse)").matches;
}

/**
 * Heuristic for lower-powered devices: saves data, few CPU threads or low
 * memory. Used to skip expensive effects such as WebGL scenes and pointer
 * followers. Never used to change content.
 */
export function isLowPowerDevice(): boolean {
  if (typeof navigator === "undefined") return false;
  const nav = navigator as Navigator & {
    deviceMemory?: number;
    connection?: { saveData?: boolean };
  };
  if (nav.connection?.saveData) return true;
  // Very small devices: few threads and low memory together.
  const cores = nav.hardwareConcurrency ?? 8;
  const memory = nav.deviceMemory ?? 8;
  if (memory <= 2) return true;
  if (cores <= 2 && memory <= 4) return true;
  return false;
}
