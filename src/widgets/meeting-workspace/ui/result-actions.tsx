import type { MeetingContent, ResultLanguage } from "@/entities/meeting-summary";
import { CopyButtons } from "@/features/copy-result";
import { Button } from "@/shared/ui";

type Props = { result: MeetingContent; language: ResultLanguage; onReset: () => void };

export function ResultActions({ result, language, onReset }: Props) {
  return (
    // Buttons belong to the interface, which stays Russian whatever the result is.
    <div lang="ru" className="flex flex-wrap items-center gap-2">
      <CopyButtons result={result} language={language} />
      <Button size="sm" className="w-full sm:ml-auto sm:w-auto" onClick={onReset}>
        Новая встреча
      </Button>
    </div>
  );
}
