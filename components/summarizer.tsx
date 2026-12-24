"use client";

import { cn } from "@summatim/ui";
import { useRef, useState, type ReactNode } from "react";

import { Composer } from "./composer";
import { ExampleChips } from "./example-chips";
import { ResultPanel } from "./result-panel";
import { useSettings } from "./settings/use-settings";
import { useSummarize } from "./use-summarize";
import { withViewTransition } from "./view-transition";

export function Summarizer({ hero }: { hero: ReactNode }) {
  const [text, setText] = useState("");
  const [showEmptyError, setShowEmptyError] = useState(false);
  const { state, summarize, reset } = useSummarize();
  const { settings } = useSettings();
  const fieldRef = useRef<HTMLTextAreaElement>(null);
  const active = state.status !== "idle";

  function changeText(next: string) {
    setText(next);
    setShowEmptyError(false);
  }

  function submit() {
    if (!text.trim()) {
      setShowEmptyError(true);
      fieldRef.current?.focus();
      return;
    }
    const send = () => void summarize(text, settings);
    if (active) send();
    else withViewTransition(send);
  }

  function startOver() {
    withViewTransition(() => {
      reset();
      changeText("");
    });
    fieldRef.current?.focus();
  }

  return (
    <div className={cn("mx-auto w-full", active ? "max-w-6xl" : "max-w-3xl")}>
      <div className={active ? "sr-only" : "mb-8 sm:mb-10"}>{hero}</div>
      <div className={cn("grid grid-cols-1 items-start gap-5", active && "lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-8")}>
        <div className={cn("flex min-w-0 flex-col gap-5", active && "lg:sticky lg:top-6")}>
          <Composer
            ref={fieldRef}
            text={text}
            compact={active}
            loading={state.status === "loading"}
            showEmptyError={showEmptyError}
            onChange={changeText}
            onSubmit={submit}
          />
          {/* On a phone the chips would push the result further down. */}
          <div className={active ? "max-lg:hidden" : undefined}>
            <ExampleChips disabled={state.status === "loading"} onPick={changeText} />
          </div>
        </div>
        <ResultPanel state={state} onRetry={submit} onReset={startOver} />
      </div>
    </div>
  );
}
