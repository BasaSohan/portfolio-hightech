import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

/** Home-screen icon, same mark as the favicon at a larger size. */
export default function AppleIcon() {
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
          background: "linear-gradient(145deg, #07331f 0%, #0b0b10 66%)",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 18,
            top: 18,
            width: 144,
            height: 144,
            borderRadius: 72,
            border: "1px solid rgba(201, 255, 61, 0.3)",
          }}
        />
        <div style={{ display: "flex", fontSize: 62, fontWeight: 600, letterSpacing: -4, color: "#f3f0e8" }}>SB</div>
        <div
          style={{
            position: "absolute",
            left: 122,
            top: 44,
            width: 10,
            height: 10,
            borderRadius: 5,
            background: "#ff7a52",
          }}
        />
      </div>
    ),
    { ...size },
  );
}
