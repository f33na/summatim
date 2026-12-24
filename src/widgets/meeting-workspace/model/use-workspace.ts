"use client";

import { useRef, useState } from "react";

import { useSettings } from "@/entities/settings";
import { useSummarize } from "@/features/summarize-meeting";

import { playExit, prefersStillness, withViewTransition } from "../lib/view-transition";

/** The text, the request and the motion between the start screen and the result screen. */
export function useWorkspace() {
  const [text, setText] = useState("");
  const [showEmptyError, setShowEmptyError] = useState(false);
  const { state, summarize, reset } = useSummarize();
  const { settings } = useSettings();
  const fieldRef = useRef<HTMLTextAreaElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const leaving = useRef(false);
  // A new key remounts the hero, so that its entrance plays again.
  const [round, setRound] = useState(0);
  const active = state.status !== "idle";

  function changeText(next: string) {
    setText(next);
    setShowEmptyError(false);
  }

  function submit() {
    if (leaving.current) return;
    if (!text.trim()) {
      setShowEmptyError(true);
      fieldRef.current?.focus();
      return;
    }
    const send = () => void summarize(text, settings);
    if (active) send();
    else void withViewTransition(send);
  }

  // The error leaves before the loading state comes in.
  const retry = () => void withViewTransition(submit);

  // The mirror of submit: the result leaves first, then the field glides back to the middle.
  async function goBack({ keepText }: { keepText: boolean }) {
    if (leaving.current) return;
    leaving.current = true;
    await playExit(rootRef.current?.querySelector(".result-card"));
    const settled = withViewTransition(() => {
      reset();
      if (!keepText) changeText("");
      setRound((value) => value + 1);
    }, rootRef.current);
    await settled;
    leaving.current = false;
    fieldRef.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: prefersStillness() ? "auto" : "smooth" });
  }

  return { text, showEmptyError, state, active, round, fieldRef, rootRef, changeText, submit, retry, goBack };
}
