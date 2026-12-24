import { useEffect, useRef } from "react";

import { Processing, RequestError, type SummarizeState } from "@/features/summarize-meeting";
import { Card } from "@/shared/ui";

import { prefersStillness } from "../lib/view-transition";
import { EmptyResult } from "./empty-result";
import { ResultView } from "./result-view";

type Props = { state: SummarizeState; onRetry: () => void; onReset: () => void; onEdit: () => void };

export function ResultPanel({ state, onRetry, onReset, onEdit }: Props) {
  const ref = useRef<HTMLElement>(null);

  // On a narrow screen the result is below the field. The page grows when the answer arrives,
  // so one scroll at submit time is not enough.
  useEffect(() => {
    if (state.status === "idle" || !window.matchMedia("(max-width: 63.99rem)").matches) return;
    const behavior = prefersStillness() ? "auto" : "smooth";
    const frame = requestAnimationFrame(() => ref.current?.scrollIntoView({ block: "start", behavior }));
    return () => cancelAnimationFrame(frame);
  }, [state.status]);

  return (
    // Always in the DOM: a live region that appears together with its text is not announced.
    <section ref={ref} aria-label="Результат" aria-live="polite" className="min-w-0 scroll-mt-4">
      {state.status !== "idle" ? (
        <Card variant="elevated" className="result-card gap-0 p-0">
          {state.status === "loading" ? <Processing /> : null}
          {state.status === "success" ? (
            <ResultView key={state.id} result={state.result} language={state.language} onReset={onReset} />
          ) : null}
          {state.status === "empty" ? (
            <EmptyResult key={state.id} language={state.language} onReset={onReset} onEdit={onEdit} />
          ) : null}
          {state.status === "error" ? <RequestError code={state.code} onRetry={onRetry} /> : null}
        </Card>
      ) : null}
    </section>
  );
}
