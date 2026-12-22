import { ImageResponse } from "next/og";

export const size = { width: 32, height: 32 };
export const contentType = "image/png";

/** Favicon: obsidian tile, ivory "S" and one amber signal dot. */
export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          position: "relative",
          background: "linear-gradient(140deg, #07331f 0%, #0b0d10 62%)",
        }}
      >
        <div style={{ display: "flex", fontSize: 19, fontWeight: 700, letterSpacing: -1, color: "#F2F0E8" }}>S</div>
        <div
          style={{
            position: "absolute",
            left: 25,
            top: 5,
            width: 4,
            height: 4,
            borderRadius: 2,
            background: "#FFAA00",
          }}
        />
      </div>
    ),
    { ...size },
  );
}
