import { RESULT_LABELS } from "./labels";
import type { ResultLanguage } from "./language";
import type { MeetingSummary, Task } from "./schema";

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

function formatTask({ title, assignee, deadline }: Task, due: string): string {
  const head = assignee ? `${assignee}: ${title}` : title;
  return deadline ? `- ${head} (${due}: ${deadline})` : `- ${head}`;
}

type Content = Pick<MeetingSummary, "summary" | "tasks">;

export function toPlainText({ summary, tasks }: Content, language: ResultLanguage): string {
  const labels = RESULT_LABELS[language];
  const list = tasks.length > 0 ? tasks.map((task) => formatTask(task, labels.due)).join("\n") : labels.noTasks;
  return `${labels.summary}\n${formatSummary(summary)}\n\n${labels.tasks}\n${list}`;
}

function markdownTask({ title, assignee, deadline }: Task, due: string): string {
  const details = [assignee && `**${assignee}**`, deadline && `${due}: ${deadline}`].filter(Boolean);
  return details.length > 0 ? `- [ ] ${title} — ${details.join(", ")}` : `- [ ] ${title}`;
}

export function toMarkdown({ summary, tasks }: Content, language: ResultLanguage): string {
  const labels = RESULT_LABELS[language];
  const list = tasks.length > 0 ? tasks.map((task) => markdownTask(task, labels.due)).join("\n") : labels.noTasks;
  return `## ${labels.summary}\n\n${formatSummary(summary)}\n\n## ${labels.tasks}\n\n${list}`;
}
