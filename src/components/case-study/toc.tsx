"use client";

import { useEffect, useState } from "react";

export interface TocItem {
  id: string;
  label: string;
  index: string;
}

/** Sticky table of contents with active-section highlighting. */
export function CaseStudyToc({ items }: { items: TocItem[] }) {
  const [active, setActive] = useState(items[0]?.id ?? "");

  useEffect(() => {
    const sections = items
      .map((i) => document.getElementById(i.id))
      .filter((el): el is HTMLElement => !!el);
    if (!sections.length) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (visible) setActive(visible.target.id);
      },
      { rootMargin: "-20% 0px -65% 0px", threshold: [0, 0.2] },
    );
    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, [items]);

  return (
    <nav aria-label="Case study sections" className="toc">
      <div className="mono-label mb-3 text-dim">On this page</div>
      <ul className="space-y-0.5">
        {items.map((item) => (
          <li key={item.id}>
            <a href={`#${item.id}`} className="toc-link" data-active={active === item.id}>
              <span className="toc-index">{item.index}</span>
              <span>{item.label}</span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
