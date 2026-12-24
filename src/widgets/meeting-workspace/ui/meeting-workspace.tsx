"use client";

import type { ReactNode } from "react";

import { Composer } from "@/features/summarize-meeting";
import { cn } from "@/shared/lib";

import { useWorkspace } from "../model/use-workspace";
import { ResultPanel } from "./result-panel";

export function MeetingWorkspace({ hero }: { hero: ReactNode }) {
  const { text, showEmptyError, state, active, round, fieldRef, rootRef, changeText, submit, retry, goBack } =
    useWorkspace();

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
        <ResultPanel
          state={state}
          onRetry={retry}
          onReset={() => void goBack({ keepText: false })}
          onEdit={() => void goBack({ keepText: true })}
        />
      </div>
    </div>
  );
}
