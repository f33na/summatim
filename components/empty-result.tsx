import { Button } from "@summatim/ui";

import { RESULT_LABELS } from "@/lib/meeting/labels";
import type { ResultLanguage } from "@/lib/meeting/language";

type Props = { language: ResultLanguage; onReset: () => void; onEdit: () => void };

/** The text held no meeting, so there is nothing to copy: the one way on is another text. */
export function EmptyResult({ language, onReset, onEdit }: Props) {
  const labels = RESULT_LABELS[language];

  return (
    <div className="flex flex-col items-center gap-4 p-6 py-10 text-center sm:p-10 sm:py-16">
      <h2 lang={language} className="enter-rich text-[1.75rem] leading-tight font-semibold tracking-tight text-balance">
        {labels.emptyTitle}
      </h2>
      <p lang={language} className="enter-rich max-w-[42ch] text-balance text-text-secondary [--enter-delay:0.09s]">
        {labels.emptyText}
      </p>
      <div className="enter-rich mt-4 flex w-full flex-col items-center gap-2 [--enter-delay:0.18s]">
        <Button size="lg" className="w-full sm:w-auto" onClick={onReset}>
          Вставить другую встречу
        </Button>
        <Button variant="ghost" size="sm" onClick={onEdit}>
          Изменить текст
        </Button>
      </div>
    </div>
  );
}
