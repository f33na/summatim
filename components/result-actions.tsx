"use client";

import { Button, CheckIcon } from "@summatim/ui";
import { useEffect, useState } from "react";

import { toMarkdown, toPlainText } from "@/lib/meeting/format";
import type { ResultLanguage } from "@/lib/meeting/language";
import type { MeetingSummary } from "@/lib/meeting/schema";

const FORMATS = [
  { id: "text", label: "Копировать текст", format: toPlainText },
  { id: "markdown", label: "Копировать Markdown", format: toMarkdown },
] as const;

type FormatId = (typeof FORMATS)[number]["id"];
type Copied = { id: FormatId; ok: boolean } | null;

type Props = { result: MeetingSummary; language: ResultLanguage; onReset: () => void };

export function ResultActions({ result, language, onReset }: Props) {
  const [copied, setCopied] = useState<Copied>(null);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(null), 2000);
    return () => window.clearTimeout(timer);
  }, [copied]);

  async function copy(id: FormatId, value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopied({ id, ok: true });
    } catch {
      setCopied({ id, ok: false });
    }
  }

  return (
    // Buttons belong to the interface, which stays Russian whatever the result is.
    <div lang="ru" className="flex flex-wrap items-center gap-2">
      {FORMATS.map(({ id, label, format }) => (
        <Button key={id} variant="ghost" size="sm" className="w-full border border-border-tertiary sm:w-auto" onClick={() => void copy(id, format(result, language))}>
          {/* The key remounts the label, so each change of it animates in. */}
          <span key={copied?.id === id ? String(copied.ok) : "idle"} className="enter-rich inline-flex items-center gap-2">
            {copied?.id === id && copied.ok ? <CheckIcon size={16} /> : null}
            {copied?.id !== id ? label : copied.ok ? "Скопировано" : "Не удалось скопировать"}
          </span>
        </Button>
      ))}
      <Button size="sm" className="w-full sm:ml-auto sm:w-auto" onClick={onReset}>
        Новая встреча
      </Button>
    </div>
  );
}
