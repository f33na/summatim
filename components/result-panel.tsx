import { Button, Callout, Card } from "@summatim/ui";
import { useEffect, useRef } from "react";

import { ERROR_MESSAGES } from "@/lib/meeting/errors";

import { Processing } from "./processing";
import { ResultView } from "./result-view";
import type { SummarizeState } from "./use-summarize";

type Props = { state: SummarizeState; onRetry: () => void; onReset: () => void; onEdit: () => void };

export function ResultPanel({ state, onRetry, onReset, onEdit }: Props) {
  const ref = useRef<HTMLElement>(null);

  // On a narrow screen the result is below the field. The page grows when the answer arrives,
  // so one scroll at submit time is not enough.
  useEffect(() => {
    if (state.status === "idle" || !window.matchMedia("(max-width: 63.99rem)").matches) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const frame = requestAnimationFrame(() =>
      ref.current?.scrollIntoView({ block: "start", behavior: reduced ? "auto" : "smooth" }),
    );
    return () => cancelAnimationFrame(frame);
  }, [state.status]);

  return (
    // Always in the DOM: a live region that appears together with its text is not announced.
    <section ref={ref} aria-label="Результат" aria-live="polite" className="min-w-0 scroll-mt-4">
      {state.status !== "idle" ? (
        <Card variant="elevated" className="result-card gap-0 p-0">
          {state.status === "loading" ? <Processing /> : null}
          {state.status === "success" ? (
            <ResultView
              key={state.id}
              result={state.result}
              language={state.language}
              onReset={onReset}
              onEdit={onEdit}
            />
          ) : null}
          {state.status === "error" ? (
            <div className="flex flex-col items-start gap-5 p-6 sm:p-10">
              <h2 className="enter-rich text-[1.75rem] font-semibold tracking-tight">Не получилось</h2>
              <Callout variant="error" className="enter-rich w-full items-start rounded-16 [--enter-delay:0.09s]">
                {ERROR_MESSAGES[state.code]}
              </Callout>
              <p className="enter-rich type-body-m text-text-secondary [--enter-delay:0.18s]">Текст встречи на месте, вводить его заново не нужно.</p>
              <Button onClick={onRetry} className="enter-rich [--enter-delay:0.27s]">
                Повторить
              </Button>
            </div>
          ) : null}
        </Card>
      ) : null}
    </section>
  );
}
