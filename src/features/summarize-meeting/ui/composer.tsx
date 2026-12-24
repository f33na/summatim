"use client";

import type { KeyboardEvent, Ref } from "react";

import { cn } from "@/shared/lib";
import { ArrowUpIcon, Button, DotPulse } from "@/shared/ui";

import { ERROR_MESSAGES } from "../model/errors";
import { MAX_TEXT_LENGTH } from "../model/request";

type Props = {
  ref: Ref<HTMLTextAreaElement>;
  text: string;
  compact: boolean;
  loading: boolean;
  showEmptyError: boolean;
  onChange: (text: string) => void;
  onSubmit: () => void;
};

export function Composer({ ref, text, compact, loading, showEmptyError, onChange, onSubmit }: Props) {
  const tooLong = text.length > MAX_TEXT_LENGTH;

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key !== "Enter" || !(event.metaKey || event.ctrlKey)) return;
    event.preventDefault();
    onSubmit();
  }

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
      className={cn(
        "composer rounded-surface bg-background-primary p-2 shadow-elevation-2 ring-1 ring-border-tertiary transition-shadow",
        showEmptyError
          ? "ring-2 ring-destructive"
          : "has-[textarea:focus-visible]:ring-2 has-[textarea:focus-visible]:ring-accent",
      )}
    >
      <div className="flex items-baseline justify-between gap-3 px-4 pt-3">
        <label htmlFor="transcript" className="type-label-m font-medium">
          Текст встречи
        </label>
        {text ? (
          <span className={cn("type-label-s tabular-nums", tooLong ? "text-destructive" : "text-text-secondary")}>
            {text.length.toLocaleString("ru-RU")} / {MAX_TEXT_LENGTH.toLocaleString("ru-RU")}
          </span>
        ) : null}
      </div>
      <textarea
        ref={ref}
        id="transcript"
        value={text}
        readOnly={loading}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={handleKeyDown}
        aria-invalid={showEmptyError}
        aria-describedby={showEmptyError ? "transcript-error" : undefined}
        placeholder="Вставьте расшифровку или заметки: кто что сказал, что решили, что кому делать"
        className={cn(
          "block w-full resize-none bg-transparent px-4 py-3 leading-relaxed caret-accent outline-none [field-sizing:content] placeholder:text-text-secondary",
          compact ? "max-h-40 min-h-28 text-base lg:max-h-[50dvh] lg:min-h-64" : "max-h-[40dvh] min-h-44 text-lg",
        )}
      />
      {showEmptyError ? (
        <p id="transcript-error" role="alert" className="enter-rich type-body-m px-4 pb-2 text-destructive">
          {ERROR_MESSAGES.EMPTY_TEXT}
        </p>
      ) : null}
      <div className="flex flex-wrap items-center justify-end gap-3 p-2">
        <p className="type-label-s mr-auto text-text-secondary pointer-coarse:hidden">
          <kbd>⌘</kbd> / <kbd>Ctrl</kbd> + <kbd>Enter</kbd>
        </p>
        <Button type="submit" size="lg" aria-disabled={loading} className="w-full sm:w-auto">
          {loading ? <DotPulse className="text-white" /> : <ArrowUpIcon />}
          {loading ? "Обрабатываем" : "Сделать выжимку"}
        </Button>
      </div>
    </form>
  );
}
