import { z } from "zod";

import { settingsSchema } from "./settings";

/** Shared by the server and the client. No secrets and no server-only code here. */

export const MAX_TEXT_LENGTH = 20_000;

// Models sometimes write "not named" as a string instead of null.
const PLACEHOLDERS = new Set([
  "",
  "-",
  "—",
  "null",
  "none",
  "n/a",
  "нет",
  "не указан",
  "не указано",
  "не указана",
  "не назван",
  "не названо",
  "не назначен",
  "неизвестно",
  "not specified",
  "unspecified",
  "not named",
  "unknown",
]);

const optionalDetail = z
  .string()
  .nullable()
  .transform((value) => {
    const trimmed = value?.trim() ?? "";
    return PLACEHOLDERS.has(trimmed.toLowerCase()) ? null : trimmed;
  });

export const taskSchema = z.object({
  title: z.string().trim().min(1),
  assignee: optionalDetail,
  deadline: optionalDetail,
});

export const summarySchema = z
  .object({
    // False when the text is no meeting: nothing in it was discussed or decided.
    hasContent: z.boolean(),
    summary: z.string().trim().min(1),
    tasks: z.array(taskSchema),
  })
  // A text without a meeting cannot have tasks, whatever the model says.
  .transform((answer) => (answer.hasContent ? answer : { ...answer, tasks: [] }));

export type Task = z.infer<typeof taskSchema>;
export type MeetingSummary = z.infer<typeof summarySchema>;

export const requestSchema = z.object({
  text: z.string(),
  settings: settingsSchema.prefault({}),
});
