import { z } from "zod";

/** Shared by the server and the browser. No secrets here. */

export const MAX_INSTRUCTIONS_LENGTH = 500;

export const SUMMARY_STYLES = ["short", "detailed", "bullets"] as const;
export const ANSWER_LANGUAGES = ["auto", "ru", "en"] as const;
/** The allow-list: the server calls no other model on a client's request. */
export const MODELS = ["deepseek-v4-pro", "deepseek-flash"] as const;

export const DEFAULT_MODEL = MODELS[0];

export const settingsSchema = z.object({
  style: z.enum(SUMMARY_STYLES).default("short"),
  language: z.enum(ANSWER_LANGUAGES).default("auto"),
  // Absent until the user picks one, so that the server's own default applies.
  model: z.enum(MODELS).optional(),
  instructions: z.string().max(MAX_INSTRUCTIONS_LENGTH).default(""),
});

export type Settings = z.infer<typeof settingsSchema>;
export type SummaryStyle = Settings["style"];
export type AnswerLanguage = Settings["language"];
export type Model = (typeof MODELS)[number];

export const DEFAULT_SETTINGS: Settings = settingsSchema.parse({});
