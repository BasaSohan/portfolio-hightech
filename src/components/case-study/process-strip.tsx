import type { Project } from "@/data/content";

/**
 * Process strip: Problem → Approach → Results. On wide screens the three
 * stages sit side by side; on small screens they stack. Nothing is pinned,
 * so the card never leaves empty viewport space around it.
 */
export function ProcessStrip({ project }: { project: Project }) {
  const stages = [
    {
      key: "Problem",
      body: <p className="proc-text">{project.problem}</p>,
    },
    {
      key: "Approach",
      body: (
        <ul className="proc-list">
          {project.approach.slice(0, 4).map((step, i) => (
            <li key={step}>
              <span className="proc-num" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
              <span>{step}</span>
            </li>
          ))}
        </ul>
      ),
    },
    {
      key: "Results",
      body: (
        <>
          <div className="proc-results">
            {project.results.map((r) => (
              <div key={r.label} className="proc-result">
                <span className="proc-value" style={{ color: project.accent }}>{r.value}</span>
                <span className="proc-label">{r.label}</span>
              </div>
            ))}
          </div>
          <p className="proc-text mt-4">{project.impact}</p>
        </>
      ),
    },
  ];

  return (
    <div
      className="proc-region"
      role="region"
      aria-label="How the project moved from problem to results"
    >
      <div className="proc-inner">
        <div className="proc-head">
          <span className="mono-label text-dim">The process</span>
          <span className="proc-count">03 stages</span>
        </div>
        <div className="proc-body" data-pinned="false">
          {stages.map((s) => (
            <div key={s.key} className="proc-stage" data-active="true">
              <h3 className="proc-title">{s.key}</h3>
              {s.body}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
