"use client";

import { useEffect, useRef } from "react";

/**
 * Thin reading bar for case studies. It writes a scaleX transform from a
 * rAF-throttled scroll listener, so React does not render on every frame.
 */
export function ReadingProgress() {
  const fillRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const article = document.querySelector<HTMLElement>("article[aria-labelledby='cs-title']");
    const fill = fillRef.current;
    if (!article || !fill) return;

    let frame = 0;

    const update = () => {
      frame = 0;
      const top = article.getBoundingClientRect().top + window.scrollY;
      const span = Math.max(1, article.offsetHeight - window.innerHeight);
      const progress = Math.min(1, Math.max(0, (window.scrollY - top + window.innerHeight * 0.4) / span));
      fill.style.transform = `scaleX(${progress.toFixed(4)})`;
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div className="reading-progress" aria-hidden="true">
      <div ref={fillRef} className="reading-progress-fill" />
    </div>
  );
}
