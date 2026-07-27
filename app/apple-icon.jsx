import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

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
          background: "linear-gradient(160deg, #ffe1ee 0%, #f3d6ff 60%, #dcd6ff 100%)",
        }}
      >
        <div style={{ fontSize: 96 }}>💗</div>
      </div>
    ),
    size
  );
}
