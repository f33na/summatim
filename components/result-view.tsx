import { Badge, Stagger } from "@summatim/ui";

import { summaryPoints } from "@/lib/meeting/format";
import { RESULT_LABELS } from "@/lib/meeting/labels";
import type { ResultLanguage } from "@/lib/meeting/language";
import type { MeetingSummary } from "@/lib/meeting/schema";

import { EmptyResult } from "./empty-result";
import { ResultActions } from "./result-actions";
import { TaskItem } from "./task-item";

const summaryType = "mt-3 text-xl leading-relaxed font-medium tracking-tight sm:text-[1.375rem]";

function Summary({ summary }: { summary: string }) {
  const points = summaryPoints(summary);

  if (points.length < 2) return <p className={summaryType}>{summary}</p>;
  return (
    <ul data-testid="summary-points" className={`${summaryType} list-disc space-y-1.5 pl-5 marker:text-accent`}>
      {points.map((point, index) => (
        <li key={index}>{point}</li>
      ))}
    </ul>
  );
}

type Props = { result: MeetingSummary; language: ResultLanguage; onReset: () => void; onEdit: () => void };

export function ResultView({ result, language, onReset, onEdit }: Props) {
  const { summary, tasks } = result;
  const labels = RESULT_LABELS[language];

  if (!result.hasContent) return <EmptyResult language={language} onReset={onReset} onEdit={onEdit} />;

  return (
    <Stagger lang={language} className="flex flex-col gap-10 p-6 sm:p-10">
      <section>
        <h2 className="type-label-m font-semibold text-accent">{labels.summary}</h2>
        <Summary summary={summary} />
      </section>
      <section>
        <h2 className="type-label-m flex items-center gap-2 font-semibold text-accent">
          {labels.tasks}
          {tasks.length > 0 ? <Badge size="sm">{tasks.length}</Badge> : null}
        </h2>
        {tasks.length > 0 ? (
          <>
            <Stagger as="ul" start={3} aria-label={labels.tasks} className="mt-3 flex flex-col gap-2">
              {tasks.map((task, index) => (
                <TaskItem key={index} task={task} language={language} />
              ))}
            </Stagger>
            <p className="type-label-s mt-3 text-text-secondary">
              {labels.note}
            </p>
          </>
        ) : (
          <p className="mt-3 rounded-16 border border-dashed border-border-secondary p-5 text-lg">{labels.noTasks}</p>
        )}
      </section>
      <ResultActions result={result} language={language} onReset={onReset} />
    </Stagger>
  );
}
