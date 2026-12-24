import { flushSync } from "react-dom";

/** Morphs the layout between two states where the browser can and the user allows motion. */
export function withViewTransition(update: () => void) {
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (still || !document.startViewTransition) return update();
  document.startViewTransition(() => flushSync(update));
}
