import { describe, expect, it } from "vitest";

import { resultLanguage } from "@/entities/meeting-summary";

const task = (title: string, assignee: string | null = null) => ({ title, assignee, deadline: null });

describe("resultLanguage", () => {
  it.each(["ru", "en"] as const)("keeps the requested language %s", (requested) => {
    expect(resultLanguage(requested, { summary: "Итог summary", tasks: [] })).toBe(requested);
  });

  it.each([
    ["ru", "Russian text", { summary: "Обсудили релиз.", tasks: [task("Проверить форму")] }],
    ["en", "English text", { summary: "The team discussed the release.", tasks: [task("Check the form")] }],
    ["en", "English with Russian names", { summary: "Марина writes the release notes.", tasks: [task("Write the notes", "Марина Константинопольская")] }],
    ["ru", "Russian with English terms", { summary: "Обсудили баг в iOS и пуши в Android.", tasks: [] }],
    ["en", "English without tasks", { summary: "Status sync only.", tasks: [] }],
    ["ru", "no letters", { summary: "2.4", tasks: [] }],
  ] as const)("detects %s for %s", (expected, _name, result) => {
    expect(resultLanguage("auto", { summary: result.summary, tasks: [...result.tasks] })).toBe(expected);
  });
});
