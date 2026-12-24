import { Badge } from "@summatim/ui";

import { RESULT_LABELS } from "@/lib/meeting/labels";
import type { ResultLanguage } from "@/lib/meeting/language";
import type { Task } from "@/lib/meeting/schema";

const TONES = [
  "bg-notice-info-surface text-notice-info-text",
  "bg-success-surface text-success",
  "bg-warning-surface text-warning",
  "bg-background-secondary text-text-primary",
];

function initials(name: string): string {
  return name.split(/\s+/).slice(0, 2).map((word) => [...word][0] ?? "").join("").toUpperCase();
}

// The same name gets the same color in every task.
function tone(name: string): string {
  const sum = [...name].reduce((total, char) => total + (char.codePointAt(0) ?? 0), 0);
  return TONES[sum % TONES.length];
}

export function TaskItem({ task, language }: { task: Task; language: ResultLanguage }) {
  const { title, assignee, deadline } = task;
  const labels = RESULT_LABELS[language];

  return (
    <li className="flex flex-col gap-2.5 rounded-16 bg-background-tertiary p-4">
      <p className="text-lg leading-snug font-medium">{title}</p>
      {assignee || deadline ? (
        <div className="flex flex-wrap items-center gap-2">
          {assignee ? (
            <Badge className="min-h-8 bg-background-primary py-1 pl-1 whitespace-normal shadow-widget">
              <span aria-hidden="true" className={`flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${tone(assignee)}`}>
                {initials(assignee)}
              </span>
              <span className="sr-only">{labels.assignee}: </span>
              {assignee}
            </Badge>
          ) : null}
          {deadline ? (
            <Badge variant="warning" className="min-h-8 whitespace-normal">
              <svg viewBox="0 0 20 20" width="14" height="14" className="shrink-0" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
                <rect x="3" y="4.5" width="14" height="12.5" rx="3" />
                <path d="M3 8.5h14M7 2.5v4M13 2.5v4" />
              </svg>
              <span className="sr-only">{labels.dueTitle}: </span>
              {deadline}
            </Badge>
          ) : null}
        </div>
      ) : null}
    </li>
  );
}
