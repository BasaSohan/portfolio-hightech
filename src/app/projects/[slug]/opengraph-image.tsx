import { ImageResponse } from "next/og";
import { projects } from "@/data/content";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Alt text for the share card, read by social platforms and screen readers. */
export function generateImageMetadata({ params }: { params: { slug: string } }) {
  const project = projects.find((p) => p.slug === params.slug);
  return [
    {
      id: "card",
      alt: project ? `${project.title} — ${project.subtitle}` : "Sohan Basa — Case Study",
      size,
      contentType,
    },
  ];
}

/**
 * Share card per case study, built only from real project data.
 * A PNG route (not an SVG file) is used because social platforms do not
 * accept SVG for og:image.
 */
export default async function ProjectOpengraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
  id?: Promise<string>;
}) {
  const { slug } = await params;
  const project = projects.find((p) => p.slug === slug);
  const accent = project?.accent ?? "#c9ff3d";
  const title = project?.title ?? "Sohan Basa — Case Study";
  const subtitle = project?.subtitle ?? "Data Analytics · AI/ML · Software Development";
  const category = project?.category ?? "Case Study";
  const results = project?.results.slice(0, 4) ?? [];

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
          padding: "58px 72px",
          background: "linear-gradient(135deg, #13131b 0%, #0b0b10 62%)",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            display: "flex",
            background: accent,
            opacity: 0.12,
          }}
        />
        <div
          style={{
            position: "absolute",
            right: -130,
            top: -150,
            width: 540,
            height: 540,
            borderRadius: 270,
            border: `1px solid ${accent}`,
            opacity: 0.4,
          }}
        />

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", position: "relative" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: 50,
                height: 50,
                borderRadius: 25,
                border: "1px solid rgba(243, 240, 232,0.22)",
                color: "#f3f0e8",
                fontSize: 20,
                fontWeight: 600,
              }}
            >
              SB
            </div>
            <div style={{ display: "flex", fontSize: 18, letterSpacing: 2, color: "#b6b3c4" }}>CASE STUDY</div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 18, letterSpacing: 2, color: accent }}>
            <div style={{ display: "flex", width: 10, height: 10, borderRadius: 5, background: accent }} />
            {category.toUpperCase()}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", position: "relative" }}>
          <div
            style={{
              display: "flex",
              fontSize: 74,
              lineHeight: 1.05,
              letterSpacing: -2.5,
              color: "#f3f0e8",
              fontWeight: 500,
              maxWidth: 1020,
            }}
          >
            {title}
          </div>
          <div style={{ display: "flex", fontSize: 30, marginTop: 18, color: "#b6b3c4" }}>{subtitle}</div>
        </div>

        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", position: "relative" }}>
          <div style={{ display: "flex", gap: 36 }}>
            {results.map((r) => (
              <div key={r.label} style={{ display: "flex", flexDirection: "column", maxWidth: 210 }}>
                <div style={{ display: "flex", fontSize: 30, fontWeight: 600, color: accent }}>{r.value}</div>
                <div style={{ display: "flex", fontSize: 15, color: "#b6b3c4", marginTop: 4 }}>{r.label}</div>
              </div>
            ))}
          </div>
          <div style={{ display: "flex", fontSize: 18, color: "#8b889c" }}>Sohan Basa</div>
        </div>
      </div>
    ),
    { ...size },
  );
}
