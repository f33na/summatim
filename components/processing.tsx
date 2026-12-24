"use client";

import { TextShimmer } from "@summatim/ui";
import { useEffect, useState } from "react";

// A visual rhythm by elapsed time, not real progress: the server reports none.
const STAGES = [
  { after: 0, label: "Читаю расшифровку" },
  { after: 2, label: "Ищу решения" },
  { after: 5, label: "Собираю задачи" },
  { after: 20, label: "Длинный разговор, всё ещё работаю" },
];

function useElapsedSeconds() {
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    const started = Date.now();
    const timer = window.setInterval(() => setSeconds(Math.floor((Date.now() - started) / 1000)), 250);
    return () => window.clearInterval(timer);
  }, []);
  return seconds;
}

export function Processing() {
  const seconds = useElapsedSeconds();
  const stage = STAGES.findLast((item) => seconds >= item.after) ?? STAGES[0];

  return (
    <div className="p-6 sm:p-10">
      <div className="flex items-baseline justify-between gap-4">
        <p className="font-display text-2xl tracking-display sm:text-3xl">
          <TextShimmer key={stage.label}>{stage.label}…</TextShimmer>
        </p>
        <span aria-hidden="true" className="type-label-m text-text-secondary tabular-nums">
          {seconds} с
        </span>
      </div>
      <div aria-hidden="true" className="mt-8 flex flex-col gap-3">
        {["w-full", "w-11/12", "w-2/3"].map((width) => (
          <span key={width} className={`skeleton h-4 ${width}`} />
        ))}
        <span className="skeleton mt-8 h-14 w-full" />
        <span className="skeleton h-14 w-full" />
      </div>
    </div>
  );
}
