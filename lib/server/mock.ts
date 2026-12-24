import "server-only";

import type { MeetingSummary } from "@/lib/meeting/schema";
import type { Settings } from "@/lib/meeting/settings";

import type { ProviderResult } from "./provider";

// Long enough to see the loading state in a local demo.
const DELAY_MS = 700;

type Answer = MeetingSummary & { points: string[] };

function answerFor(text: string): Answer {
  if (text.includes("без задач")) {
    return {
      summary: "Команда обсудила текущее состояние проекта.",
      points: ["Удержание выросло", "Отзывы стали спокойнее", "Онбординг не меняем"],
      tasks: [],
    };
  }
  if (text.includes("Аня подготовит макет")) {
    return {
      summary: "Команда договорилась выпустить первую версию в пятницу.",
      points: ["Первая версия выходит в пятницу", "Аня готовит макет", "Борис проверяет форму"],
      tasks: [
        { title: "Подготовить макет", assignee: "Аня", deadline: null },
        { title: "Проверить форму", assignee: "Борис", deadline: null },
      ],
    };
  }
  if (text.includes("напишет пресс-релиз")) {
    return {
      summary: "Команда распределила задачи перед запуском и перенесла рекламу на следующий месяц.",
      points: ["Пресс-релиз готовим к понедельнику", "Оплата блокирует запуск", "Рекламу переносим"],
      tasks: [
        { title: "Написать пресс-релиз", assignee: "Марина", deadline: "к понедельнику" },
        { title: "Проверить оплату", assignee: "Денис", deadline: "сегодня" },
        { title: "Обновить страницу тарифов", assignee: "Олег", deadline: null },
      ],
    };
  }
  return {
    summary: "Демо-режим без языковой модели: настоящий разбор работает с ключом DeepSeek.",
    points: ["Это демо-режим", "Языковая модель не вызывалась", "Для разбора нужен ключ DeepSeek"],
    tasks: [],
  };
}

/** Deterministic fake model. Only the server env LLM_MOCK=1 turns it on. */
export async function askMock(text: string, { style }: Settings): Promise<ProviderResult> {
  await new Promise((resolve) => setTimeout(resolve, DELAY_MS));

  if (text.includes("ошибка")) return { ok: false, code: "PROVIDER_ERROR" };
  const { summary, points, tasks } = answerFor(text);
  const content = { summary: style === "bullets" ? points.join("\n") : summary, tasks };
  return { ok: true, content: JSON.stringify(content) };
}
