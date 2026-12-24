import type { Project } from "@/data/content";

/**
 * Deterministic, code-drawn artwork for each project.
 * No external images: every visual is an SVG composition in the project accent colour.
 */
export function ProjectVisual({
  project,
  className,
  uid = "",
}: {
  project: Project;
  className?: string;
  /** Makes SVG ids unique when the same project is drawn twice on one page. */
  uid?: string;
}) {
  const { visual, accent, slug } = project;
  const idBase = uid ? `${slug}-${uid}` : slug;
  const seed = Array.from(slug).reduce((a, c) => a + c.charCodeAt(0), 0);
  // Round so server and client emit identical SVG opacity values (no hydration mismatch).
  const rnd = (i: number) => {
    const x = Math.sin(seed * 12.9898 + i * 78.233) * 43758.5453;
    return Math.round((x - Math.floor(x)) * 10000) / 10000;
  };
  // Trig-derived coordinates can differ in the last bit between server and
  // browser math libraries. Fixed decimals keep SSR and hydration identical.
  const coord = (n: number) => n.toFixed(2);

  return (
    <div
      className={`pv relative h-full w-full overflow-hidden ${className ?? ""}`}
      style={{
        background: `radial-gradient(120% 90% at 78% 12%, ${accent}33 0%, transparent 55%), radial-gradient(90% 80% at 12% 100%, #00ff4126 0%, transparent 60%), linear-gradient(160deg, #14141d 0%, #0b0b10 100%)`,
      }}
      aria-hidden="true"
    >
      {/* fine grid */}
      <svg className="absolute inset-0 h-full w-full opacity-[0.16]" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id={`grid-${idBase}`} width="26" height="26" patternUnits="userSpaceOnUse">
            <path d="M 26 0 L 0 0 0 26" fill="none" stroke="#ffffff" strokeWidth="0.5" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#grid-${idBase})`} />
      </svg>

      <svg
        className="absolute inset-0 h-full w-full"
        viewBox="0 0 400 220"
        preserveAspectRatio="xMidYMid slice"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id={`g-${idBase}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#c9ff3d" />
            <stop offset="55%" stopColor={accent} />
            <stop offset="100%" stopColor="#7a6bff" />
          </linearGradient>
          <radialGradient id={`glow-${idBase}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={accent} stopOpacity="0.9" />
            <stop offset="100%" stopColor={accent} stopOpacity="0" />
          </radialGradient>
          <filter id={`blur-${idBase}`}>
            <feGaussianBlur stdDeviation="5" />
          </filter>
        </defs>

        {visual === "pulse" && (
          <g>
            <circle cx="290" cy="110" r="70" fill={`url(#glow-${idBase})`} opacity="0.35" />
            {[30, 52, 74].map((r) => (
              <circle key={r} cx="290" cy="110" r={r} fill="none" stroke={accent} strokeOpacity="0.35" strokeDasharray="3 7" />
            ))}
            <circle cx="290" cy="110" r="24" fill="none" stroke={`url(#g-${idBase})`} strokeWidth="2" />
            <path d="M20 150 L80 150 L100 150 L112 110 L126 182 L142 72 L158 150 L200 150 L230 150 L242 128 L252 162 L264 150 L340 150"
              fill="none" stroke={`url(#g-${idBase})`} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="142" cy="72" r="4" fill={accent} />
            {Array.from({ length: 9 }).map((_, i) => (
              <rect key={i} x={i * 40 + 10} y={196} width="26" height="3" rx="1.5" fill="#ffffff" opacity={0.12 + rnd(i) * 0.2} />
            ))}
          </g>
        )}

        {visual === "shield" && (
          <g>
            <circle cx="300" cy="100" r="80" fill={`url(#glow-${idBase})`} opacity="0.3" />
            {[24, 46, 68, 90].map((r, i) => (
              <circle key={r} cx="300" cy="100" r={r} fill="none" stroke={accent} strokeOpacity={0.5 - i * 0.09} strokeWidth="1" />
            ))}
            <circle cx="300" cy="100" r="6" fill={accent} />
            {Array.from({ length: 46 }).map((_, i) => {
              const x = 24 + rnd(i) * 230;
              const y = 26 + rnd(i + 50) * 170;
              const d = Math.hypot(x - 300, y - 100);
              return <circle key={i} cx={x} cy={y} r={d < 46 ? 2.4 : 1.4} fill={d < 46 ? accent : "#ffffff"} opacity={d < 46 ? 0.95 : 0.28} />;
            })}
            <path d="M40 190 C 100 170, 150 120, 220 60" fill="none" stroke={`url(#g-${idBase})`} strokeWidth="1.5" strokeDasharray="4 5" opacity="0.7" />
          </g>
        )}

        {visual === "chart" && (
          <g>
            <circle cx="300" cy="80" r="76" fill={`url(#glow-${idBase})`} opacity="0.28" />
            <line x1="30" y1="178" x2="370" y2="178" stroke="#ffffff" strokeOpacity="0.18" />
            {Array.from({ length: 12 }).map((_, i) => {
              const h = 20 + rnd(i) * 104;
              return (
                <rect key={i} x={40 + i * 26} y={178 - h} width="14" height={h} rx="3" fill={`url(#g-${idBase})`} opacity={0.25 + (i / 12) * 0.55} />
              );
            })}
            <path d="M40 158 L78 140 L118 146 L158 112 L198 118 L238 86 L278 92 L326 58" fill="none" stroke={accent} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            {[40, 78, 118, 158, 198, 238, 278, 326].map((x, i) => (
              <circle key={x} cx={x} cy={[158, 140, 146, 112, 118, 86, 92, 58][i]} r="3" fill="#0b0b10" stroke={accent} strokeWidth="1.6" />
            ))}
            <path d="M290 40 C330 40 356 30 376 18" fill="none" stroke={accent} strokeOpacity="0.4" strokeDasharray="3 4" />
          </g>
        )}

        {visual === "wave" && (
          <g>
            <circle cx="200" cy="110" r="90" fill={`url(#glow-${idBase})`} opacity="0.22" />
            {[0, 1, 2, 3, 4].map((i) => (
              <path
                key={i}
                d={`M 0 ${90 + i * 18} C 70 ${50 + i * 16}, 120 ${150 - i * 10}, 190 ${105 + i * 8} S 320 ${70 + i * 20}, 400 ${112 + i * 6}`}
                fill="none"
                stroke={`url(#g-${idBase})`}
                strokeWidth={i === 2 ? 2.4 : 1.2}
                opacity={1 - i * 0.17}
              />
            ))}
            {Array.from({ length: 7 }).map((_, i) => (
              <rect key={i} x={250 + (i % 3) * 26} y={30 + Math.floor(i / 3) * 24} width="18" height="18" rx="5" fill={accent} opacity={0.15 + rnd(i) * 0.4} />
            ))}
          </g>
        )}

        {visual === "cluster" && (
          <g>
            {[
              { cx: 110, cy: 90, n: 26, c: accent },
              { cx: 290, cy: 78, n: 20, c: "#c9ff3d" },
              { cx: 220, cy: 158, n: 14, c: "#7a6bff" },
            ].map((cl, ci) => (
              <g key={ci}>
                <circle cx={cl.cx} cy={cl.cy} r="48" fill={cl.c} opacity="0.08" />
                <circle cx={cl.cx} cy={cl.cy} r="48" fill="none" stroke={cl.c} strokeOpacity="0.45" strokeDasharray="2 6" />
                {Array.from({ length: cl.n }).map((_, i) => {
                  const a = rnd(ci * 40 + i) * Math.PI * 2;
                  const r = Math.sqrt(rnd(ci * 40 + i + 9)) * 42;
                  return <circle key={i} cx={coord(cl.cx + Math.cos(a) * r)} cy={coord(cl.cy + Math.sin(a) * r)} r={1.8 + rnd(i + ci) * 1.6} fill={cl.c} opacity="0.85" />;
                })}
              </g>
            ))}
          </g>
        )}

        {visual === "grid" && (
          <g>
            <circle cx="280" cy="100" r="86" fill={`url(#glow-${idBase})`} opacity="0.22" />
            {Array.from({ length: 35 }).map((_, i) => {
              const col = i % 7;
              const row = Math.floor(i / 7);
              const hot = rnd(i) > 0.62;
              return (
                <rect key={i} x={44 + col * 34} y={48 + row * 30} width="26" height="22" rx="6"
                  fill={hot ? accent : "#ffffff"} opacity={hot ? 0.25 + rnd(i + 5) * 0.65 : 0.05} stroke={hot ? accent : "#ffffff"} strokeOpacity={hot ? 0.5 : 0.1} />
              );
            })}
            <rect x="282" y="58" width="26" height="22" rx="6" fill="none" stroke={accent} strokeWidth="1.5" />
          </g>
        )}

        {visual === "text" && (
          <g style={{ fontFamily: "var(--font-mono)" }}>
            <circle cx="300" cy="100" r="80" fill={`url(#glow-${idBase})`} opacity="0.2" />
            <rect x="46" y="58" width="240" height="34" rx="10" fill="#ffffff" fillOpacity="0.05" stroke={accent} strokeOpacity="0.55" />
            <rect x="160" y="70" width="2" height="14" fill={accent} />
            {["foot", "strategy", "mystery"].map((w, i) => (
              <g key={w}>
                <rect x="46" y={104 + i * 30} width="150" height="24" rx="7" fill="#ffffff" fillOpacity={i === 0 ? 0.09 : 0.04} />
              </g>
            ))}
            <path d="M250 140 C280 130, 300 150, 336 120" fill="none" stroke={`url(#g-${idBase})`} strokeWidth="1.6" />
            <circle cx="336" cy="120" r="4" fill={accent} />
          </g>
        )}

        {visual === "wine" && (
          <g>
            <circle cx="292" cy="106" r="78" fill={`url(#glow-${idBase})`} opacity="0.3" />
            {Array.from({ length: 18 }).map((_, i) => {
              const h = 30 + rnd(i) * 100;
              const x = 36 + i * 12;
              const v = 176 - h;
              return <circle key={i} cx={x} cy={v} r={2.2 + rnd(i + 3) * 2.6} fill={i > 11 ? "#c9ff3d" : accent} opacity={0.35 + rnd(i + 7) * 0.6} />;
            })}
            <line x1="30" y1="180" x2="220" y2="180" stroke="#ffffff" strokeOpacity="0.15" />
            <circle cx="292" cy="106" r="42" fill="none" stroke={`url(#g-${idBase})`} strokeWidth="2" />
            <circle cx="292" cy="106" r="28" fill="none" stroke={accent} strokeOpacity="0.45" strokeDasharray="2 5" />
            <circle cx="292" cy="106" r="7" fill={accent} />
          </g>
        )}

        {visual === "mesh" && (
          <g>
            <circle cx="290" cy="100" r="86" fill={`url(#glow-${idBase})`} opacity="0.24" />
            {(() => {
              const pts = Array.from({ length: 14 }).map((_, i) => ({
                x: 36 + rnd(i) * 330,
                y: 30 + rnd(i + 20) * 160,
              }));
              const links: [number, number][] = [];
              pts.forEach((p, i) => {
                pts.forEach((q, j) => {
                  if (j > i && Math.hypot(p.x - q.x, p.y - q.y) < 92) links.push([i, j]);
                });
              });
              return (
                <>
                  {links.map(([a, b], k) => (
                    <line key={k} x1={pts[a].x} y1={pts[a].y} x2={pts[b].x} y2={pts[b].y} stroke={`url(#g-${idBase})`} strokeWidth="1" opacity="0.4" />
                  ))}
                  {pts.map((p, i) => (
                    <g key={i}>
                      <circle cx={p.x} cy={p.y} r={i % 4 === 0 ? 8 : 4.5} fill="#101017" stroke={accent} strokeWidth="1.4" />
                      {i % 4 === 0 && <circle cx={p.x} cy={p.y} r="2.2" fill={accent} />}
                    </g>
                  ))}
                </>
              );
            })()}
          </g>
        )}

        {visual === "eeg" && (
          <g>
            <circle cx="112" cy="110" r="76" fill={`url(#glow-${idBase})`} opacity="0.3" />
            {/* electrode cap */}
            <circle cx="112" cy="112" r="58" fill="none" stroke="#ffffff" strokeOpacity="0.22" strokeWidth="1.2" />
            <circle cx="112" cy="112" r="37" fill="none" stroke="#ffffff" strokeOpacity="0.1" strokeDasharray="2 6" />
            <path d="M104 56 L112 38 L120 56" fill="none" stroke="#ffffff" strokeOpacity="0.28" strokeWidth="1.2" strokeLinejoin="round" />
            {[
              { x: 112, y: 76, hot: true },
              { x: 88, y: 90 },
              { x: 136, y: 90 },
              { x: 78, y: 116, hot: true },
              { x: 146, y: 116 },
              { x: 112, y: 112 },
              { x: 96, y: 138 },
              { x: 128, y: 138 },
              { x: 112, y: 156, hot: true },
            ].map((e, i) => (
              <g key={i}>
                {e.hot && <circle cx={e.x} cy={e.y} r="9" fill="none" stroke={accent} strokeOpacity="0.5" strokeWidth="1" />}
                <circle cx={e.x} cy={e.y} r={e.hot ? 4 : 2.8} fill={e.hot ? accent : "#f3f0e8"} opacity={e.hot ? 1 : 0.55} />
              </g>
            ))}
            {/* C3 / Cz / C4 traces */}
            {[
              { y: 72, color: accent, phase: 0.4 },
              { y: 108, color: "#c9ff3d", phase: 1.9 },
              { y: 144, color: "#7a6bff", phase: 3.2 },
            ].map((ch, ci) => {
              const pts = Array.from({ length: 32 }, (_, k) => {
                const x = 196 + k * 6.2;
                const env = Math.exp(-Math.pow((k - 17) / 9, 2));
                const y = ch.y + (Math.sin(k * 0.85 + ch.phase) * 9 + Math.sin(k * 1.9 + ch.phase) * 4) * env;
                return `${coord(x)},${coord(y)}`;
              }).join(" ");
              return (
                <g key={ci}>
                  <line x1="196" y1={ch.y} x2="392" y2={ch.y} stroke="#ffffff" strokeOpacity="0.07" />
                  <polyline points={pts} fill="none" stroke={ch.color} strokeWidth={ci === 0 ? 2.2 : 1.5} strokeLinecap="round" strokeLinejoin="round" />
                  <circle cx="296.4" cy={coord(ch.y - 11)} r="3" fill={ch.color} />
                </g>
              );
            })}
            <rect x="196" y="36" width="44" height="18" rx="9" fill={accent} opacity="0.18" stroke={accent} strokeOpacity="0.5" />
            <circle cx="208" cy="45" r="3" fill={accent} />
            <rect x="216" y="42" width="18" height="2.5" rx="1.25" fill={accent} opacity="0.75" />
          </g>
        )}

        {visual === "orbit" && (
          <g>
            <circle cx="220" cy="110" r="26" fill={`url(#glow-${idBase})`} opacity="0.7" />
            <circle cx="220" cy="110" r="10" fill="none" stroke={accent} strokeWidth="2" />
            {[34, 62, 90].map((r, i) => (
              <ellipse key={r} cx="220" cy="110" rx={r + 22} ry={r * 0.55} fill="none" stroke={i === 1 ? accent : "#c9ff3d"} strokeOpacity={0.55 - i * 0.1} strokeWidth="1.1" />
            ))}
            {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
              const a = (i / 8) * Math.PI * 2;
              const r = i % 2 === 0 ? 56 : 84;
              const x = 220 + Math.cos(a) * (r + 18);
              const y = 110 + Math.sin(a) * r * 0.55;
              return (
                <g key={i}>
                  <circle cx={coord(x)} cy={coord(y)} r="13" fill="#101017" stroke={accent} strokeOpacity="0.6" />
                  <circle cx={coord(x)} cy={coord(y)} r="3.5" fill={accent} opacity="0.9" />
                </g>
              );
            })}
          </g>
        )}
      </svg>

      {/* soft vignette */}
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,transparent_55%,rgba(11,11,16,0.8)_100%)]" />
    </div>
  );
}
