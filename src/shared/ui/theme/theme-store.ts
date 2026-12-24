import { THEME_STORAGE_KEY } from "./theme-script";

type Theme = "light" | "dark";
export type ThemePreference = Theme | "system";

const DARK_QUERY = "(prefers-color-scheme: dark)";
const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((listener) => listener());
}

function readStored(key: string): Theme | null {
  try {
    const value = localStorage.getItem(key);
    return value === "dark" || value === "light" ? value : null;
  } catch {
    return null;
  }
}

function applyTheme(theme: Theme) {
  document.documentElement.setAttribute("data-theme", theme);
}

/**
 * The user's choice: a stored theme, or "system" when nothing is stored.
 * While nothing is stored, the subscription also keeps data-theme in step with the OS.
 */
export function subscribeThemePreference(key: string, callback: () => void) {
  const media = matchMedia(DARK_QUERY);
  const onSystemChange = () => {
    if (readStored(key) === null) applyTheme(media.matches ? "dark" : "light");
  };
  listeners.add(callback);
  media.addEventListener("change", onSystemChange);
  window.addEventListener("storage", callback);
  return () => {
    listeners.delete(callback);
    media.removeEventListener("change", onSystemChange);
    window.removeEventListener("storage", callback);
  };
}

export function getThemePreference(key: string = THEME_STORAGE_KEY): ThemePreference {
  return readStored(key) ?? "system";
}

export const getServerThemePreference = (): ThemePreference => "system";

export function setThemePreference(preference: ThemePreference, key: string = THEME_STORAGE_KEY) {
  if (preference === "system") {
    applyTheme(matchMedia(DARK_QUERY).matches ? "dark" : "light");
  } else {
    applyTheme(preference);
  }
  try {
    if (preference === "system") localStorage.removeItem(key);
    else localStorage.setItem(key, preference);
  } catch {
    // Storage can be blocked; the theme still applies for this page view.
  }
  notify();
}
