import { ImageResponse } from "next/og";

export const alt = "Summatim";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Latin text only: the built-in font of ImageResponse is not reliable for Cyrillic.
export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", gap: 36, padding: 96, background: "#000c1f", color: "#fff" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          {[520, 340, 180].map((width) => (
            <div key={width} style={{ width, height: 30, borderRadius: 15, background: "#66aef5" }} />
          ))}
        </div>
        <div style={{ fontSize: 150, letterSpacing: -5 }}>Summatim</div>
      </div>
    ),
    size,
  );
}
