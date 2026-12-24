import { flushSync } from "react-dom";

const EXIT_MS = 280;

export function prefersStillness(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Morphs the layout between two states where the browser can and the user allows motion.
 * A browser without View Transitions cross-fades `fallback`. Resolves when the motion ends.
 */
export async function withViewTransition(update: () => void, fallback?: Element | null): Promise<void> {
  if (prefersStillness()) return flushSync(update);
  if (!document.startViewTransition) {
    flushSync(update);
    fallback?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, easing: "ease-out" });
    return;
  }
  const transition = document.startViewTransition(() => flushSync(update));
  // A newer transition skips this one, which rejects `ready`. That is expected.
  transition.ready.catch(() => {});
  await transition.finished;
}

/** Fades an element out before it is removed. It stays invisible until then. */
export async function playExit(element: Element | null | undefined): Promise<void> {
  if (!element || prefersStillness()) return;
  const exit = element.animate(
    [
      { opacity: 1, filter: "none", transform: "none" },
      { opacity: 0, filter: "blur(calc(6px * var(--motion-blur-scale)))", transform: "translateY(-6px) scale(0.99)" },
    ],
    { duration: EXIT_MS, easing: "cubic-bezier(0.4, 0, 1, 1)", fill: "forwards" },
  );
  // A cancelled animation rejects; the element is then removed anyway.
  await exit.finished.catch(() => {});
}
