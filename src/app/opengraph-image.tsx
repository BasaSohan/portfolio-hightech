import { ImageResponse } from "next/og";

export const alt = "Sohan Basa — Data Analytics, AI/ML and Software Development";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Share card in the site's Obsidian × Cobalt style. */
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          position: "relative",
          padding: "64px 72px",
          background: "linear-gradient(135deg, #0a1a14 0%, #0b0d10 58%)",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: "linear-gradient(115deg, rgba(0,255,65,0.22) 0%, rgba(0,255,65,0.04) 40%, rgba(11,13,16,0) 64%)",
          }}
        />
        <div
          style={{
            position: "absolute",
            right: -90,
            top: -130,
            width: 520,
            height: 520,
            borderRadius: 260,
            border: "1px solid rgba(0,85,255,0.6)",
          }}
        />
        <div
          style={{
            position: "absolute",
            right: 20,
            top: 40,
            width: 300,
            height: 300,
            borderRadius: 150,
            border: "1px solid rgba(255,170,0,0.28)",
          }}
        />

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", position: "relative" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: 58,
                height: 58,
                borderRadius: 29,
                border: "1px solid rgba(242,240,232,0.22)",
                background: "rgba(242,240,232,0.06)",
                color: "#F2F0E8",
                fontSize: 22,
                fontWeight: 600,
                letterSpacing: -0.5,
              }}
            >
              SB
            </div>
            <div style={{ display: "flex", fontSize: 18, letterSpacing: 3, color: "#9298A3" }}>PORTFOLIO 2026</div>
          </div>
          <div style={{ display: "flex", fontSize: 18, letterSpacing: 2, color: "#9298A3" }}>HYDERABAD, INDIA</div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", position: "relative" }}>
          <div style={{ display: "flex", fontSize: 100, lineHeight: 1, letterSpacing: -3, color: "#F2F0E8", fontWeight: 500 }}>
            Sohan Basa
          </div>
          <div style={{ display: "flex", fontSize: 31, marginTop: 22, color: "#A3A8B3", letterSpacing: -0.3 }}>
            Data Analytics · AI/ML · Software Development
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", position: "relative" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 19, color: "#858B97" }}>
            <div style={{ display: "flex", width: 44, height: 2, background: "#00ff41" }} />
            Building with data, models and code
          </div>
          <div style={{ display: "flex", fontSize: 19, color: "#858B97" }}>github.com/BasaSohan</div>
        </div>
      </div>
    ),
    { ...size },
  );
}
