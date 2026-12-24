import { summaryPoints } from "../lib/format";

const summaryType = "mt-3 text-xl leading-relaxed font-medium tracking-tight sm:text-[1.375rem]";

export function SummaryText({ summary }: { summary: string }) {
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
