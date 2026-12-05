import { ImageResponse } from "next/og";

export const size = { width: 32, height: 32 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div style={{ width: 32, height: 32, background: "#f3f0e4", display: "flex" }}>
        <div style={{ width: 8, height: 32, background: "#143d28" }} />
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", gap: 3, paddingLeft: 4 }}>
          <div style={{ width: 14, height: 3, background: "#1f6a45" }} />
          <div style={{ width: 10, height: 3, background: "#17241c" }} />
          <div style={{ width: 14, height: 3, background: "#1f6a45" }} />
        </div>
      </div>
    ),
    size,
  );
}
