"use client";

import { DEFAULT_MODEL, MAX_INSTRUCTIONS_LENGTH, type Settings } from "@/entities/settings";

import { OptionGroup } from "./option-group";
import { PromptPreview } from "./prompt-preview";

const STYLES = [
  { value: "short", label: "Кратко", hint: "1–2 предложения" },
  { value: "detailed", label: "Подробно", hint: "До 6 предложений" },
  { value: "bullets", label: "По пунктам", hint: "3–6 пунктов" },
] as const;

const LANGUAGES = [
  { value: "auto", label: "Как в тексте" },
  { value: "ru", label: "Русский" },
  { value: "en", label: "English" },
] as const;

const MODEL_OPTIONS = [
  { value: "deepseek-v4-pro", label: "DeepSeek V4 Pro", hint: "Точнее" },
  { value: "deepseek-flash", label: "DeepSeek Flash", hint: "Быстрее" },
] as const;

type Props = { settings: Settings; onChange: (patch: Partial<Settings>) => void };

export function SettingsForm({ settings, onChange }: Props) {
  return (
    <div className="flex flex-col gap-6">
      <OptionGroup legend="Стиль резюме" name="style" options={STYLES} value={settings.style} onChange={(style) => onChange({ style })} />
      <OptionGroup legend="Язык ответа" name="language" options={LANGUAGES} value={settings.language} onChange={(language) => onChange({ language })} />
      <OptionGroup legend="Модель" name="model" options={MODEL_OPTIONS} value={settings.model ?? DEFAULT_MODEL} onChange={(model) => onChange({ model })} />

      <div>
        <label htmlFor="instructions" className="type-body-m-emphasis mb-2 block">
          Дополнительные пожелания
        </label>
        <textarea
          id="instructions"
          rows={3}
          maxLength={MAX_INSTRUCTIONS_LENGTH}
          aria-describedby="instructions-count"
          value={settings.instructions}
          onChange={(event) => onChange({ instructions: event.target.value })}
          placeholder="Например: формулируй задачи в повелительном наклонении"
          className="type-body-m block w-full resize-y rounded-16 border border-border-tertiary bg-transparent px-4 py-3 placeholder:text-text-secondary focus-visible:shadow-focus-ring focus-visible:outline-none"
        />
        <p id="instructions-count" className="type-label-s mt-1.5 text-right text-text-secondary tabular-nums">
          {settings.instructions.length} / {MAX_INSTRUCTIONS_LENGTH}
        </p>
      </div>

      <PromptPreview settings={settings} />
    </div>
  );
}
