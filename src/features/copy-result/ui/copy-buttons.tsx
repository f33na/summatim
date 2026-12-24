"use client";

import { toMarkdown, toPlainText, type MeetingContent, type ResultLanguage } from "@/entities/meeting-summary";
import { Button, CheckIcon } from "@/shared/ui";

import { useCopy } from "../model/use-copy";

const FORMATS = [
  { id: "text", label: "Копировать текст", format: toPlainText },
  { id: "markdown", label: "Копировать Markdown", format: toMarkdown },
] as const;

type FormatId = (typeof FORMATS)[number]["id"];

export function CopyButtons({ result, language }: { result: MeetingContent; language: ResultLanguage }) {
  const { copied, copy } = useCopy<FormatId>();

  return FORMATS.map(({ id, label, format }) => (
    <Button key={id} variant="ghost" size="sm" className="w-full border border-border-tertiary sm:w-auto" onClick={() => void copy(id, format(result, language))}>
      {/* The key remounts the label, so each change of it animates in. */}
      <span key={copied?.id === id ? String(copied.ok) : "idle"} className="enter-rich inline-flex items-center gap-2">
        {copied?.id === id && copied.ok ? <CheckIcon size={16} /> : null}
        {copied?.id !== id ? label : copied.ok ? "Скопировано" : "Не удалось скопировать"}
      </span>
    </Button>
  ));
}
