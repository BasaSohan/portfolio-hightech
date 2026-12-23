"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { prefersReducedMotion } from "@/lib/motion";

interface ParsedMetric {
  prefix: string;
  value: number;
  suffix: string;
  decimals: number;
  grouped: boolean;
  /** Width of a zero-padded integer such as "06" (0 when not padded). */
  pad: number;
}

/** Splits "96.00%", "0.9953", "$15,805" or "12 mo" into number and affixes. */
function parseMetric(raw: string): ParsedMetric | null {
  const match = raw.match(/^([^\d]*)([\d,]*\d(?:\.\d+)?)(.*)$/);
  if (!match) return null;
  const [, prefix, body, suffix] = match;
  const value = Number(body.replace(/,/g, ""));
  if (!Number.isFinite(value)) return null;
  const dot = body.indexOf(".");
  const integer = body.split(".")[0];
  return {
    prefix,
    value,
    suffix,
    decimals: dot === -1 ? 0 : body.length - dot - 1,
    grouped: body.includes(","),
    pad: integer.length > 1 && integer.startsWith("0") ? integer.length : 0,
  };
}

function formatMetric(metric: ParsedMetric, amount: number) {
  let text = amount.toLocaleString("en-US", {
    minimumFractionDigits: metric.decimals,
    maximumFractionDigits: metric.decimals,
    useGrouping: metric.grouped,
  });
  if (metric.pad) {
    const [whole, fraction] = text.split(".");
    text = `${whole.padStart(metric.pad, "0")}${fraction ? `.${fraction}` : ""}`;
  }
  return `${metric.prefix}${text}${metric.suffix}`;
}

/**
 * Counts a real figure up to its value once it enters the viewport. The exact
 * string from the data renders first, so server and client markup match and
 * readers without motion see the final number immediately.
 */
export function CountUp({
  value,
  className,
  style,
  duration = 1100,
}: {
  value: string;
  className?: string;
  style?: CSSProperties;
  duration?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const parsed = useMemo(() => parseMetric(value), [value]);
  const [text, setText] = useState(value);
  const [burst, setBurst] = useState(false);

  // A reused instance (Next case study link) must show the new figure, not the old one.
  useEffect(() => {
    setText(value);
  }, [value]);

  useEffect(() => {
    if (!parsed || prefersReducedMotion()) return;
    const el = ref.current;
    if (!el) return;
    let frame = 0;
    let burstTimer = 0;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        // Short metric burst: one glow and scale pop on the first reveal.
        setBurst(true);
        burstTimer = window.setTimeout(() => setBurst(false), 900);
        const start = performance.now();
        const tick = (now: number) => {
          const t = Math.min(1, (now - start) / duration);
          const eased = 1 - Math.pow(1 - t, 3);
          setText(formatMetric(parsed, parsed.value * eased));
          if (t < 1) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(frame);
      window.clearTimeout(burstTimer);
    };
  }, [parsed, duration]);

  return (
    <span ref={ref} className={`${className ?? ""}${burst ? " metric-burst" : ""}`} style={style}>
      {text}
    </span>
  );
}
