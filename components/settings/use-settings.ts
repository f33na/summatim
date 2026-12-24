"use client";

import { useSyncExternalStore } from "react";

import { DEFAULT_SETTINGS, settingsSchema, type Settings } from "@/lib/meeting/settings";

const STORAGE_KEY = "summatim:settings";
const listeners = new Set<() => void>();

// The last written value. It keeps the settings working when storage is blocked.
let memory: string | null = null;
let cache: { raw: string | null; value: Settings } = { raw: null, value: DEFAULT_SETTINGS };

function readRaw(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return memory;
  }
}

function parse(raw: string | null): Settings {
  if (raw === null) return DEFAULT_SETTINGS;
  try {
    return settingsSchema.safeParse(JSON.parse(raw)).data ?? DEFAULT_SETTINGS;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

// useSyncExternalStore needs the same object while the stored string does not change.
function getSnapshot(): Settings {
  const raw = readRaw();
  if (raw !== cache.raw) cache = { raw, value: parse(raw) };
  return cache.value;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

function save(next: Settings | null) {
  memory = next && JSON.stringify(next);
  try {
    if (memory === null) localStorage.removeItem(STORAGE_KEY);
    else localStorage.setItem(STORAGE_KEY, memory);
  } catch {
    // Storage is blocked; the value in memory still applies to this page view.
  }
  listeners.forEach((listener) => listener());
}

export function useSettings() {
  const settings = useSyncExternalStore(subscribe, getSnapshot, () => DEFAULT_SETTINGS);

  return {
    settings,
    update: (patch: Partial<Settings>) => save({ ...getSnapshot(), ...patch }),
    reset: () => save(null),
  };
}
