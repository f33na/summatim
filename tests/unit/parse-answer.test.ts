import { describe, expect, it } from "vitest";

import { summaryPoints, toMarkdown, toPlainText } from "@/lib/meeting/format";
import { parseModelAnswer } from "@/lib/server/parse-answer";

const task = { title: "Подготовить макет", assignee: "Аня", deadline: null };
const answer = (value: unknown) => parseModelAnswer(JSON.stringify(value));

describe("parseModelAnswer", () => {
  it("accepts a valid answer", () => {
    expect(answer({ summary: "Итог.", tasks: [task] })).toEqual({ summary: "Итог.", tasks: [task] });
  });

  it("accepts an empty task list", () => {
    expect(answer({ summary: "Итог.", tasks: [] })?.tasks).toEqual([]);
  });

  it("turns placeholder strings into null and trims values", () => {
    const result = answer({
      summary: " Итог. ",
      tasks: [{ title: " Сделать ", assignee: "  ", deadline: "Не указан" }],
    });

    expect(result).toEqual({
      summary: "Итог.",
      tasks: [{ title: "Сделать", assignee: null, deadline: null }],
    });
  });

  it("rejects invalid JSON", () => {
    expect(parseModelAnswer("Вот ваше резюме: {")).toBeNull();
  });

  it.each([
    ["an array", []],
    ["no summary", { tasks: [] }],
    ["an empty summary", { summary: " ", tasks: [] }],
    ["no tasks", { summary: "Итог." }],
    ["a task without a title", { summary: "Итог.", tasks: [{ ...task, title: "" }] }],
    ["a task without a deadline key", { summary: "Итог.", tasks: [{ title: "a", assignee: null }] }],
    ["a number as an assignee", { summary: "Итог.", tasks: [{ ...task, assignee: 1 }] }],
  ])("rejects %s", (_name, value) => {
    expect(answer(value)).toBeNull();
  });
});

describe("summaryPoints", () => {
  it("splits lines and drops list markers", () => {
    expect(summaryPoints("- Первое\n\n2. Второе\n• Третье")).toEqual(["Первое", "Второе", "Третье"]);
  });

  it("keeps a single line as it is", () => {
    expect(summaryPoints("2025. Итог.")).toEqual(["2025. Итог."]);
  });
});

describe("toMarkdown", () => {
  it("renders bullets and a checklist with the named details only", () => {
    const text = toMarkdown({
      summary: "Раз\nДва",
      tasks: [task, { title: "Позвонить", assignee: null, deadline: null }],
    });

    expect(text).toBe(
      "## Резюме встречи\n\n- Раз\n- Два\n\n## Задачи\n\n- [ ] Подготовить макет — **Аня**\n- [ ] Позвонить",
    );
  });
});

describe("toPlainText", () => {
  it("shows only the named details", () => {
    const text = toPlainText({
      summary: "Итог.",
      tasks: [task, { title: "Позвонить", assignee: null, deadline: "до среды" }],
    });

    expect(text).toBe(
      "Резюме встречи\nИтог.\n\nЗадачи\n- Аня: Подготовить макет\n- Позвонить (срок: до среды)",
    );
  });

  it("says that there were no tasks", () => {
    expect(toPlainText({ summary: "Итог.", tasks: [] })).toContain(
      "На встрече задачи не обсуждались",
    );
  });
});
