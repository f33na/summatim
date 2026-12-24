"use client";

import { cn } from "@summatim/ui";
import { useRef, useState, type ReactNode } from "react";

import { Composer } from "./composer";
import { ResultPanel } from "./result-panel";
import { useSettings } from "./settings/use-settings";
import { useSummarize } from "./use-summarize";
import { playExit, prefersStillness, withViewTransition } from "./view-transition";

export function Summarizer({ hero }: { hero: ReactNode }) {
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

  return (
    <div ref={rootRef} className={cn("mx-auto w-full", active ? "max-w-6xl" : "max-w-3xl")}>
      <div
        key={round}
        className={cn(active ? "sr-only" : "mb-7 sm:mb-10", round > 0 && "[--enter-duration:0.6s]")}
      >
        {hero}
      </div>
      <div className={cn("grid grid-cols-1 items-start gap-5", active && "lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-8")}>
        <div className={cn("enter-item min-w-0 [--enter-delay:0.3s]", active && "lg:sticky lg:top-6")}>
          <Composer
            ref={fieldRef}
            text={text}
            compact={active}
            loading={state.status === "loading"}
            showEmptyError={showEmptyError}
            onChange={changeText}
            onSubmit={submit}
          />
        </div>
        <ResultPanel state={state} onRetry={retry} onReset={() => void goBack({ keepText: false })}
          onEdit={() => void goBack({ keepText: true })} />
      </div>
    </div>
  );
}
