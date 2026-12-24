import "server-only";

// In memory, so each server instance counts on its own. See the README.
export const RATE_LIMIT = 10;
const WINDOW_MS = 60_000;
const MAX_KEYS = 5_000;

const windows = new Map<string, { count: number; resetAt: number }>();

/** Returns 0 if the request is allowed, or the seconds to wait. */
export function takeRateLimit(key: string, now = Date.now()): number {
  const current = windows.get(key);

  if (!current || current.resetAt <= now) {
    if (windows.size >= MAX_KEYS) prune(now);
    windows.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return 0;
  }

  if (current.count >= RATE_LIMIT) return Math.ceil((current.resetAt - now) / 1000);

  current.count += 1;
  return 0;
}

function prune(now: number) {
  for (const [key, value] of windows) {
    if (value.resetAt <= now) windows.delete(key);
  }
  // Still full of live windows: drop the oldest to keep the memory bounded.
  const oldest = windows.keys().next();
  if (windows.size >= MAX_KEYS && !oldest.done) windows.delete(oldest.value);
}
