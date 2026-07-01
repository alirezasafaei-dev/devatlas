import { ImageResponse } from "next/og";

export const size = {
  width: 32,
  height: 32,
};

export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "32px",
          height: "32px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#111827",
          borderRadius: "6px",
          color: "white",
          fontSize: "14px",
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
