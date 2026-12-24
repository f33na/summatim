import type { MeetingContent } from "./schema";

export type ResultLanguage = "ru" | "en";

const CYRILLIC = /\p{Script=Cyrillic}/gu;
const LATIN = /\p{Script=Latin}/gu;

/**
 * The language of a result: the one the user asked for, otherwise the one the model wrote in.
 * Names of people are not counted, because a model keeps them in the original script.
 */
export function resultLanguage(requested: ResultLanguage | "auto", { summary, tasks }: MeetingContent): ResultLanguage {
  if (requested !== "auto") return requested;
  const text = [summary, ...tasks.map((task) => task.title)].join(" ");
  const latin = text.match(LATIN)?.length ?? 0;
  const cyrillic = text.match(CYRILLIC)?.length ?? 0;
  return latin > cyrillic ? "en" : "ru";
}
