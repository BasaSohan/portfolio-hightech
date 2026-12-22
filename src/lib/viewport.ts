/** True when an element overlaps the central band of the viewport. */
export function inViewportBand(
  el: Element | null,
  topFraction = 0.15,
  bottomFraction = 0.85,
): boolean {
  if (!el) return false;
  const vh = window.innerHeight || document.documentElement.clientHeight;
  if (!vh) return false;
  const rect = el.getBoundingClientRect();
  if (rect.height <= 0) return false;
  return rect.bottom > vh * topFraction && rect.top < vh * bottomFraction;
}
