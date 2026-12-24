"use client";

import { useEffect, useState } from "react";

const FEEDBACK_MS = 2000;

/** Writes to the clipboard and remembers for a moment which button did it, and whether it worked. */
export function useCopy<Id extends string>() {
  const [copied, setCopied] = useState<{ id: Id; ok: boolean } | null>(null);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(null), FEEDBACK_MS);
    return () => window.clearTimeout(timer);
  }, [copied]);

  async function copy(id: Id, value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopied({ id, ok: true });
    } catch {
      setCopied({ id, ok: false });
    }
  }

  return { copied, copy };
}
