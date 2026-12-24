"use client";

import { useRef, useState } from "react";

import { errorResponseSchema, type ErrorCode } from "@/lib/meeting/errors";
import { resultLanguage, type ResultLanguage } from "@/lib/meeting/language";
import { summarySchema, type MeetingSummary } from "@/lib/meeting/schema";
import type { Settings } from "@/lib/meeting/settings";

export type SummarizeState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "error"; code: ErrorCode }
  | { status: "success"; result: MeetingSummary; language: ResultLanguage; id: number };

// Longer than the server timeout, so the server's answer wins.
const CLIENT_TIMEOUT_MS = 65_000;

async function requestSummary(text: string, settings: Settings, id: number): Promise<SummarizeState> {
  try {
    const response = await fetch("/api/summarize", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, settings }),
      signal: AbortSignal.timeout(CLIENT_TIMEOUT_MS),
    });
    const body: unknown = await response.json().catch(() => null);

    if (!response.ok) {
      // A platform error page has no code of ours, for example a gateway timeout.
      const fallback = response.status === 504 ? "TIMEOUT" : "PROVIDER_ERROR";
      const code = errorResponseSchema.safeParse(body).data?.error ?? fallback;
      return { status: "error", code };
    }

    const result = summarySchema.safeParse(body).data;
    if (!result) return { status: "error", code: "INVALID_ANSWER" };
    return { status: "success", result, language: resultLanguage(settings.language, result), id };
  } catch (error) {
    const timedOut = error instanceof DOMException && error.name === "TimeoutError";
    return { status: "error", code: timedOut ? "TIMEOUT" : "NETWORK" };
  }
}

export function useSummarize() {
  const [state, setState] = useState<SummarizeState>({ status: "idle" });
  // State updates too late to stop a double Ctrl+Enter.
  const busy = useRef(false);
  const counter = useRef(0);

  async function summarize(text: string, settings: Settings) {
    if (busy.current) return;
    busy.current = true;
    counter.current += 1;
    setState({ status: "loading" });
    setState(await requestSummary(text, settings, counter.current));
    busy.current = false;
  }

  /** Only for a finished request: the button that calls it is hidden while one runs. */
  function reset() {
    setState({ status: "idle" });
  }

  return { state, summarize, reset };
}
