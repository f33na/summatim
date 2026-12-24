"use client";

import { useRef, useState } from "react";

import type { Settings } from "@/entities/settings";

import { requestSummary } from "../api/request-summary";
import type { SummarizeState } from "./state";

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
