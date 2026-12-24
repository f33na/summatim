"use client";

import { Button, CheckIcon } from "@summatim/ui";
import { useEffect, useState } from "react";

import { toMarkdown, toPlainText } from "@/lib/meeting/format";
import type { MeetingSummary } from "@/lib/meeting/schema";

const FORMATS = [
  { id: "text", label: "Копировать текст", format: toPlainText },
  { id: "markdown", label: "Копировать Markdown", format: toMarkdown },
] as const;

type FormatId = (typeof FORMATS)[number]["id"];
type Copied = { id: FormatId; ok: boolean } | null;

export function ResultActions({ result, onReset }: { result: MeetingSummary; onReset: () => void }) {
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
    <div className="flex flex-wrap items-center gap-2">
      {FORMATS.map(({ id, label, format }) => (
        <Button key={id} variant="ghost" size="sm" className="w-full border border-border-tertiary sm:w-auto" onClick={() => void copy(id, format(result))}>
          {copied?.id === id && copied.ok ? <CheckIcon size={16} /> : null}
          {copied?.id !== id ? label : copied.ok ? "Скопировано" : "Не удалось скопировать"}
        </Button>
      ))}
      <Button size="sm" className="w-full sm:ml-auto sm:w-auto" onClick={onReset}>
        Новая встреча
      </Button>
    </div>
  );
}
