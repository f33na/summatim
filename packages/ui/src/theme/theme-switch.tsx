"use client";

import { useCallback, useRef, useSyncExternalStore, type ComponentProps, type KeyboardEvent, type ReactNode } from "react";
import { cn } from "../lib/cn";
import { LaptopIcon, MoonIcon, SunIcon } from "./icons";
import { THEME_STORAGE_KEY } from "./theme-script";
import {
  getServerThemePreference,
  getThemePreference,
  setThemePreference,
  subscribeThemePreference,
  type ThemePreference,
} from "./theme-store";

const ORDER: ThemePreference[] = ["system", "light", "dark"];
const ICONS: Record<ThemePreference, ReactNode> = {
  system: <LaptopIcon width={16} height={16} />,
  light: <SunIcon width={16} height={16} />,
  dark: <MoonIcon width={16} height={16} />,
};

export type ThemeSwitchLabels = {
  /** Name of the whole control. */
  group: string;
  system: string;
  light: string;
  dark: string;
};

const defaultLabels: ThemeSwitchLabels = {
  group: "Theme",
  system: "Match system",
  light: "Light theme",
  dark: "Dark theme",
};

export type ThemeSwitchProps = Omit<ComponentProps<"div">, "children" | "role" | "aria-label"> & {
  /** "touch" keeps 36px options at every width; "responsive" shrinks them to 28px from md. */
  size?: "touch" | "responsive";
  storageKey?: string;
  labels?: Partial<ThemeSwitchLabels>;
};

export function ThemeSwitch({
  size = "touch",
  storageKey = THEME_STORAGE_KEY,
  labels,
  className,
  ...props
}: ThemeSwitchProps) {
  const text = { ...defaultLabels, ...labels };
  const subscribe = useCallback(
    (callback: () => void) => subscribeThemePreference(storageKey, callback),
    [storageKey],
  );
  const getSnapshot = useCallback(() => getThemePreference(storageKey), [storageKey]);
  const preference = useSyncExternalStore(subscribe, getSnapshot, getServerThemePreference);
  const refs = useRef<Record<ThemePreference, HTMLButtonElement | null>>({ system: null, light: null, dark: null });

  const select = (next: ThemePreference) => {
    setThemePreference(next, storageKey);
    refs.current[next]?.focus();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const step =
      event.key === "ArrowRight" || event.key === "ArrowDown" ? 1 : event.key === "ArrowLeft" || event.key === "ArrowUp" ? -1 : 0;
    if (step === 0) return;
    event.preventDefault();
    const next = ORDER[(ORDER.indexOf(preference) + step + ORDER.length) % ORDER.length];
    if (next) select(next);
  };

  return (
    <div
      data-slot="theme-switch"
      role="radiogroup"
      aria-label={text.group}
      onKeyDown={onKeyDown}
      className={cn("relative flex gap-1 rounded-full bg-background-tertiary p-1", className)}
      {...props}
    >
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute top-1 left-1 size-9 rounded-full bg-background-primary shadow-widget transition-transform duration-250 ease-out motion-reduce:transition-none",
          size === "responsive" && "md:size-7",
        )}
        style={{ translate: `calc(${Math.max(0, ORDER.indexOf(preference))} * (100% + 4px))` }}
      />
      {ORDER.map((option) => {
        const checked = option === preference;
        return (
          <button
            key={option}
            ref={(node) => {
              refs.current[option] = node;
            }}
            type="button"
            role="radio"
            aria-checked={checked}
            aria-label={text[option]}
            tabIndex={checked ? 0 : -1}
            onClick={() => select(option)}
            className={cn(
              "relative flex size-9 cursor-pointer items-center justify-center rounded-full transition-colors focus-visible:shadow-focus-ring focus-visible:outline-none motion-reduce:transition-none",
              size === "responsive" && "md:size-7",
              checked ? "text-text-primary" : "text-text-secondary hover:text-text-primary",
            )}
          >
            {ICONS[option]}
          </button>
        );
      })}
    </div>
  );
}