// Shared-element page transitions with the browser View Transitions API.
// No library is needed. Browsers without support get a normal navigation.

import { prefersReducedMotion } from "@/lib/motion";

type ViewTransitionDocument = Document & {
  startViewTransition?: (callback: () => Promise<void> | void) => { finished: Promise<void> };
};

export function supportsViewTransition(): boolean {
  if (typeof document === "undefined") return false;
  return "startViewTransition" in document;
}

// Timers keep running while the browser holds rendering for the transition,
// so poll with timers instead of requestAnimationFrame here.
function waitTick(ms = 16) {
  return new Promise<void>((resolve) => setTimeout(resolve, ms));
}

/**
 * Pushes a route and lets the browser morph the element named "project-cover"
 * from the card into the case-study header. We wait for the new route to mount
 * before the "new" snapshot, so the cover is measured at its final size.
 */
export function navigateWithTransition(
  push: (href: string) => void,
  href: string,
  cover?: HTMLElement | null,
) {
  const doc = document as ViewTransitionDocument;
  if (!doc.startViewTransition || prefersReducedMotion()) {
    push(href);
    return;
  }

  try {
    const transition = doc.startViewTransition(async () => {
      push(href);
      const deadline = performance.now() + 1200;
      while (performance.now() < deadline) {
        await waitTick();
        const target = new URL(href, window.location.origin);
        if (window.location.pathname === target.pathname && document.querySelector("[data-shared-cover]")) break;
      }
      // Let React finish the commit before the browser takes the new snapshot.
      await waitTick();
    });
    transition.finished
      .catch(() => {})
      .finally(() => cover?.style.removeProperty("view-transition-name"));
  } catch {
    push(href);
  }
}
