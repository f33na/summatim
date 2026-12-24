import type { MeetingSummary, Task } from "./schema";

export const NO_TASKS_TEXT = "На встрече задачи не обсуждались";

// Models sometimes add list markers although the prompt asks for none.
const MARKER = /^\s*(?:[-–—•*]|\d{1,2}[.)])\s+/;

/** The lines of a summary. More than one line means a bullet list. */
export function summaryPoints(summary: string): string[] {
  const lines = summary.split("\n").map((line) => line.trim()).filter(Boolean);
  return lines.length > 1 ? lines.map((line) => line.replace(MARKER, "")) : lines;
}

function formatSummary(summary: string): string {
  const points = summaryPoints(summary);
  return points.length > 1 ? points.map((point) => `- ${point}`).join("\n") : summary;
}

function formatTask({ title, assignee, deadline }: Task): string {
  const head = assignee ? `${assignee}: ${title}` : title;
  return deadline ? `- ${head} (срок: ${deadline})` : `- ${head}`;
}

export function toPlainText({ summary, tasks }: MeetingSummary): string {
  const list = tasks.length > 0 ? tasks.map(formatTask).join("\n") : NO_TASKS_TEXT;
  return `Резюме встречи\n${formatSummary(summary)}\n\nЗадачи\n${list}`;
}

function markdownTask({ title, assignee, deadline }: Task): string {
  const details = [assignee && `**${assignee}**`, deadline && `срок: ${deadline}`].filter(Boolean);
  return details.length > 0 ? `- [ ] ${title} — ${details.join(", ")}` : `- [ ] ${title}`;
}

export function toMarkdown({ summary, tasks }: MeetingSummary): string {
  const list = tasks.length > 0 ? tasks.map(markdownTask).join("\n") : NO_TASKS_TEXT;
  return `## Резюме встречи\n\n${formatSummary(summary)}\n\n## Задачи\n\n${list}`;
}
