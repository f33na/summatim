import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { ImageResponse } from "next/og";

import { MARK_COLOR, MARK_PATH } from "@/shared/config";

export const alt = "Summatim";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Only the wordmark: its font file holds no other letters.
export default async function OpenGraphImage() {
  const font = await readFile(join(process.cwd(), "app/fonts/wordmark.ttf"));

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: 44, background: "#000c1f", color: "#fff" }}>
        <svg viewBox="0 0 32 32" width="180" height="180">
          <rect width="32" height="32" rx="8" fill={MARK_COLOR} />
          <path d={MARK_PATH} fill="#fff" />
        </svg>
        <div style={{ fontFamily: "Wordmark", fontSize: 160, letterSpacing: -5 }}>Summatim</div>
      </div>
    ),
    { ...size, fonts: [{ name: "Wordmark", data: font, weight: 400 }] },
  );
}
