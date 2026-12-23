"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowRight } from "lucide-react";
import type { ArchLayer } from "@/data/case-studies";

interface Edge {
  d: string;
  end: { x: number; y: number };
}

/**
 * Data-driven architecture diagram. The layers stay real HTML for reading and
 * reflow; a measured SVG layer draws the connectors when the diagram scrolls
 * into view. Works horizontally on desktop and vertically on small screens.
 */
export function ArchitectureDiagram({ layers, accent }: { layers: ArchLayer[]; accent: string }) {
  const flowRef = useRef<HTMLOListElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState<Edge[]>([]);
  const [drawn, setDrawn] = useState(false);
  // Node under the reading line: glows in step with the table of contents.
  const [current, setCurrent] = useState(0);

  // Measure node edges and build one connector between each pair.
  useEffect(() => {
    const flow = flowRef.current;
    if (!flow) return;
    let frame = 0;
    let cancelled = false;

    const measure = () => {
      frame = 0;
      if (cancelled) return;
      const nodes = Array.from(flow.querySelectorAll<HTMLElement>(".arch-node"));
      if (nodes.length < 2) {
        setEdges([]);
        return;
      }
      const area = flow.getBoundingClientRect();
      const rects = nodes.map((n) => n.getBoundingClientRect());
      const horizontal = Math.abs(rects[1].left - rects[0].left) > 24;
      const next: Edge[] = [];

      for (let i = 0; i < rects.length - 1; i++) {
        const a = rects[i];
        const b = rects[i + 1];
        let sx: number;
        let sy: number;
        let ex: number;
        let ey: number;
        if (horizontal) {
          sx = a.right - area.left;
          sy = a.top - area.top + a.height / 2;
          ex = b.left - area.left;
          ey = b.top - area.top + b.height / 2;
        } else {
          sx = a.left - area.left + a.width / 2;
          sy = a.bottom - area.top;
          ex = b.left - area.left + b.width / 2;
          ey = b.top - area.top;
        }
        const mx = horizontal ? (sx + ex) / 2 : sx;
        const my = horizontal ? sy : (sy + ey) / 2;
        const d = horizontal
          ? `M ${sx} ${sy} C ${mx} ${sy}, ${mx} ${ey}, ${ex} ${ey}`
          : `M ${sx} ${sy} C ${sx} ${my}, ${ex} ${my}, ${ex} ${ey}`;
        next.push({ d, end: { x: ex, y: ey } });
      }
      setEdges(next);
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };

    schedule();
    const ro = new ResizeObserver(schedule);
    ro.observe(flow);
    window.addEventListener("resize", schedule);
    document.fonts?.ready.then(() => {
      if (!cancelled) schedule();
    }).catch(() => {});

    return () => {
      cancelled = true;
      if (frame) cancelAnimationFrame(frame);
      ro.disconnect();
      window.removeEventListener("resize", schedule);
    };
  }, [layers]);

  // Draw once, when the diagram first enters the reading zone.
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setDrawn(true);
          io.disconnect();
        }
      },
      { threshold: 0.15, rootMargin: "0px 0px -12% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Follow the reading line: the node nearest the viewport marker lights up.
  useEffect(() => {
    const flow = flowRef.current;
    if (!flow) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const nodes = Array.from(flow.querySelectorAll<HTMLElement>(".arch-node"));
      const marker = window.innerHeight * 0.45;
      let next = 0;
      nodes.forEach((node, i) => {
        if (node.getBoundingClientRect().top <= marker) next = i;
      });
      setCurrent((previous) => (previous === next ? previous : next));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [layers]);

  return (
    <div ref={wrapRef} className="arch-wrap" data-svg={edges.length > 0 ? "true" : "false"}>
      <div className="relative">
        {edges.length > 0 && (
          <svg
            className="arch-lines"
            viewBox={`0 0 ${flowRef.current?.clientWidth ?? 1} ${flowRef.current?.clientHeight ?? 1}`}
            preserveAspectRatio="none"
            aria-hidden="true"
            focusable="false"
          >
            {edges.map((edge, i) => (
              <g key={i}>
                <path
                  d={edge.d}
                  pathLength={1}
                  fill="none"
                  stroke={`${accent}99`}
                  strokeWidth={1.4}
                  strokeLinecap="round"
                  strokeDasharray="1"
                  strokeDashoffset={drawn ? 0 : 1}
                  style={{
                    transition: `stroke-dashoffset 900ms cubic-bezier(0.22, 1, 0.36, 1) ${i * 130}ms`,
                  }}
                />
                <circle
                  cx={edge.end.x}
                  cy={edge.end.y}
                  r={2.6}
                  fill={accent}
                  style={{
                    opacity: drawn ? 0.9 : 0,
                    transition: `opacity 380ms ease ${380 + i * 130}ms`,
                  }}
                />
              </g>
            ))}
          </svg>
        )}

        <ol ref={flowRef} className="arch-flow" aria-label="Architecture layers">
          {layers.map((layer, i) => (
            <li key={layer.title} className="arch-step">
              <div
                className="arch-node"
                data-current={current === i}
                style={{
                  borderColor: `${accent}40`,
                  background: `linear-gradient(180deg, ${accent}1c, rgba(11, 11, 16,0.72))`,
                }}
              >
                <div className="arch-node-head">
                  <span className="arch-node-index" style={{ color: accent }}>
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <h3 className="arch-node-title">{layer.title}</h3>
                </div>
                {layer.note && <div className="arch-node-note">{layer.note}</div>}
                <ul className="arch-node-items">
                  {layer.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
              {i < layers.length - 1 && (
                <span className="arch-arrow" aria-hidden="true">
                  <ArrowRight size={14} className="arch-arrow-h" />
                  <ArrowDown size={14} className="arch-arrow-v" />
                </span>
              )}
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
