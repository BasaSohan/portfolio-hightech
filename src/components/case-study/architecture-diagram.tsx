import { ArrowDown, ArrowRight } from "lucide-react";
import type { ArchLayer } from "@/data/case-studies";

/**
 * Data-driven architecture diagram: ordered layers with component chips and
 * directional connectors. Horizontal on desktop, vertical on small screens.
 */
export function ArchitectureDiagram({ layers, accent }: { layers: ArchLayer[]; accent: string }) {
  return (
    <div className="arch-wrap">
      <ol className="arch-flow" aria-label="Architecture layers">
        {layers.map((layer, i) => (
          <li key={layer.title} className="arch-step">
            <div className="arch-node" style={{ borderColor: `${accent}40`, background: `linear-gradient(180deg, ${accent}1c, rgba(11,13,16,0.72))` }}>
              <div className="arch-node-head">
                <span className="arch-node-index" style={{ color: accent }}>
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h4 className="arch-node-title">{layer.title}</h4>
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
  );
}
