import type { Settings } from "@/entities/settings";
import { buildSystemPrompt } from "@/entities/summary-prompt";

export function PromptPreview({ settings }: { settings: Settings }) {
  return (
    <details className="rounded-16 bg-background-tertiary">
      <summary className="type-body-m-emphasis cursor-pointer rounded-16 px-4 py-3 focus-visible:shadow-focus-ring focus-visible:outline-none">
        Что уходит модели
      </summary>
      <pre
        tabIndex={0}
        aria-label="Системный промпт"
        className="max-h-64 overflow-auto px-4 pb-4 font-sans text-sm leading-relaxed whitespace-pre-wrap text-text-secondary focus-visible:shadow-focus-ring focus-visible:outline-none"
      >
        {buildSystemPrompt(settings)}
      </pre>
    </details>
  );
}
