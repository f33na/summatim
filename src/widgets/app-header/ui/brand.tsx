import localFont from "next/font/local";

import { MARK_COLOR, MARK_PATH } from "@/shared/config";

// Noto Serif Display, cut down to the letters of the wordmark (license: app/fonts/OFL.txt).
// No other text may use it: every other letter would fall back to a system font.
const wordmark = localFont({ src: "../../../../app/fonts/wordmark.ttf", weight: "400" });

export function Brand() {
  return (
    <p className="flex items-center gap-2.5">
      <svg viewBox="0 0 32 32" className="size-8" aria-hidden="true">
        <rect width="32" height="32" rx="8" fill={MARK_COLOR} />
        <path d={MARK_PATH} fill="#fff" />
      </svg>
      <span className={`${wordmark.className} text-2xl leading-none tracking-display`}>Summatim</span>
    </p>
  );
}
