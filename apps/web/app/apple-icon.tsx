import { ImageResponse } from "next/og";

export const size = {
  width: 180,
  height: 180,
};

export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "180px",
          height: "180px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#111827",
          borderRadius: "36px",
          color: "white",
          fontSize: "72px",
          fontWeight: "bold",
          fontFamily: "system-ui",
        }}
      >
        DA
      </div>
    ),
    size,
  );
}
