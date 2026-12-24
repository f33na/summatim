import type { ResultLanguage } from "./language";

/** Every fixed word inside a result, on screen and in a copy. The rest of the interface is Russian. */
export const RESULT_LABELS: Record<
  ResultLanguage,
  {
    summary: string;
    tasks: string;
    assignee: string;
    due: string;
    dueTitle: string;
    noTasks: string;
    note: string;
    emptyTitle: string;
    emptyText: string;
  }
> = {
  ru: {
    summary: "Резюме встречи",
    tasks: "Задачи",
    assignee: "Исполнитель",
    due: "срок",
    dueTitle: "Срок",
    noTasks: "На встрече задачи не обсуждались",
    note: "Исполнитель и срок указаны, только если их назвали на встрече.",
    emptyTitle: "В тексте нет встречи",
    emptyText: "Нужна расшифровка или заметки, где люди что-то обсуждают и о чём-то договариваются.",
  },
  en: {
    summary: "Meeting summary",
    tasks: "Tasks",
    assignee: "Assignee",
    due: "due",
    dueTitle: "Due",
    noTasks: "No tasks were discussed at the meeting",
    note: "Assignees and deadlines are shown only if they were named at the meeting.",
    emptyTitle: "There is no meeting in this text",
    emptyText: "Paste a transcript or notes where people discuss something and agree on it.",
  },
};
