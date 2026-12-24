import { describe, expect, it } from "vitest";

// Deep imports: both helpers are internal to their slices, so no public API exports them.
import { summaryPoints, toMarkdown, toPlainText } from "@/entities/meeting-summary/lib/format";
import { parseModelAnswer } from "@/features/summarize-meeting/server/parse-answer";

const task = { title: "Подготовить макет", assignee: "Аня", deadline: null };
const answer = (value: unknown) => parseModelAnswer(JSON.stringify(value));

describe("parseModelAnswer", () => {
  it("accepts a valid answer", () => {
    expect(answer({ hasContent: true, summary: "Итог.", tasks: [task] })).toEqual({ hasContent: true, summary: "Итог.", tasks: [task] });
  });

  it("accepts an empty task list", () => {
    expect(answer({ hasContent: true, summary: "Итог.", tasks: [] })?.tasks).toEqual([]);
  });

  it("turns placeholder strings into null and trims values", () => {
    const result = answer({
      hasContent: true,
      summary: " Итог. ",
      tasks: [{ title: " Сделать ", assignee: "  ", deadline: "Не указан" }],
    });

    expect(result).toEqual({
      hasContent: true,
      summary: "Итог.",
      tasks: [{ title: "Сделать", assignee: null, deadline: null }],
    });
  });

  it("drops the tasks of a text without a meeting", () => {
    expect(answer({ hasContent: false, summary: "Пусто.", tasks: [task] })?.tasks).toEqual([]);
  });

  it("rejects invalid JSON", () => {
    expect(parseModelAnswer("Вот ваше резюме: {")).toBeNull();
  });

  it.each([
    ["an array", []],
    ["no summary", { hasContent: true, tasks: [] }],
    ["no hasContent flag", { summary: "Итог.", tasks: [] }],
    ["an empty summary", { hasContent: true, summary: " ", tasks: [] }],
    ["no tasks", { hasContent: true, summary: "Итог." }],
    ["a task without a title", { hasContent: true, summary: "Итог.", tasks: [{ ...task, title: "" }] }],
    ["a task without a deadline key", { hasContent: true, summary: "Итог.", tasks: [{ title: "a", assignee: null }] }],
    ["a number as an assignee", { hasContent: true, summary: "Итог.", tasks: [{ ...task, assignee: 1 }] }],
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
  const result = {
    summary: "Раз\nДва",
    tasks: [task, { title: "Позвонить", assignee: null, deadline: "до среды" }],
  };

  it("renders bullets and a checklist with Russian labels", () => {
    expect(toMarkdown(result, "ru")).toBe(
      "## Резюме встречи\n\n- Раз\n- Два\n\n## Задачи\n\n- [ ] Подготовить макет — **Аня**\n- [ ] Позвонить — срок: до среды",
    );
  });

  it("renders English labels", () => {
    const english = { summary: "Done.", tasks: [{ title: "Fix the crash", assignee: "Artyom", deadline: "Thursday" }] };

    expect(toMarkdown(english, "en")).toBe(
      "## Meeting summary\n\nDone.\n\n## Tasks\n\n- [ ] Fix the crash — **Artyom**, due: Thursday",
    );
  });
});

describe("toPlainText", () => {
  it("shows only the named details", () => {
    const text = toPlainText(
      { summary: "Итог.", tasks: [task, { title: "Позвонить", assignee: null, deadline: "до среды" }] },
      "ru",
    );

    expect(text).toBe(
      "Резюме встречи\nИтог.\n\nЗадачи\n- Аня: Подготовить макет\n- Позвонить (срок: до среды)",
    );
  });

  it("renders English labels", () => {
    const text = toPlainText({ summary: "Done.", tasks: [{ title: "Call", assignee: null, deadline: "today" }] }, "en");

    expect(text).toBe("Meeting summary\nDone.\n\nTasks\n- Call (due: today)");
  });

  it.each([
    ["ru", "На встрече задачи не обсуждались"],
    ["en", "No tasks were discussed at the meeting"],
  ] as const)("says in %s that there were no tasks", (language, message) => {
    expect(toPlainText({ summary: "Итог.", tasks: [] }, language)).toContain(message);
  });
});
