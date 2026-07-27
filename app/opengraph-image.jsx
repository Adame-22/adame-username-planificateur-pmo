import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(160deg, #ffe1ee 0%, #f3d6ff 50%, #dcd6ff 100%)",
          fontFamily: "serif",
        }}
      >
        <div style={{ fontSize: 140 }}>💌</div>
        <div
          style={{
            fontSize: 64,
            color: "#5b2a52",
            marginTop: 20,
            textAlign: "center",
          }}
        >
          Une question pour toi
        </div>
      </div>
    ),
    size
  );
}
