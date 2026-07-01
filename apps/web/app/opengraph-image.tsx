import { ImageResponse } from "next/og";

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "1200px",
          height: "630px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: "#111827",
          color: "white",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
            marginBottom: "24px",
          }}
        >
          <div
            style={{
              width: "48px",
              height: "48px",
              backgroundColor: "#3b82f6",
              borderRadius: "10px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "20px",
              fontWeight: "bold",
            }}
          >
            DA
          </div>
        </div>
        <h1
          style={{
            fontSize: "72px",
            fontWeight: "800",
            textAlign: "center",
            lineHeight: 1.1,
          }}
        >
          Navigate the
        </h1>
        <h1
          style={{
            fontSize: "72px",
            fontWeight: "800",
            textAlign: "center",
            lineHeight: 1.1,
          }}
        >
          Developer Ecosystem
        </h1>
        <p
          style={{
            fontSize: "24px",
            color: "#9ca3af",
            textAlign: "center",
            marginTop: "20px",
          }}
        >
          Guides, tools, and resources for modern software development
        </p>
      </div>
    ),
    size,
  );
}
