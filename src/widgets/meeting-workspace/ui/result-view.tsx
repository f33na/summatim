import { RESULT_LABELS, SummaryText, TaskItem, type MeetingContent, type ResultLanguage } from "@/entities/meeting-summary";
import { Badge, Stagger } from "@/shared/ui";

import { ResultActions } from "./result-actions";

type Props = { result: MeetingContent; language: ResultLanguage; onReset: () => void };

export function ResultView({ result, language, onReset }: Props) {
  const { summary, tasks } = result;
  const labels = RESULT_LABELS[language];

  return (
    <Stagger lang={language} className="flex flex-col gap-10 p-6 sm:p-10">
      <section>
        <h2 className="type-label-m font-semibold text-accent">{labels.summary}</h2>
        <SummaryText summary={summary} />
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
