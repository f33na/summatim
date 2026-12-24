import "server-only";

import type { MeetingSummary } from "@/entities/meeting-summary";
import type { Settings } from "@/entities/settings";
import type { LlmResult } from "@/shared/api/llm/server";

// Long enough to see the loading state in a local demo.
const DELAY_MS = 700;

type Answer = MeetingSummary & { points: string[] };

function answerFor(text: string): Answer {
  if (text.includes("ни о чём")) {
    const summary = "Обсуждение не содержит содержательной информации.";
    return { hasContent: false, summary, points: [summary], tasks: [] };
  }
  if (text.includes("без задач")) {
    return {
      hasContent: true,
      summary: "Команда обсудила текущее состояние проекта.",
      points: ["Удержание выросло", "Отзывы стали спокойнее", "Онбординг не меняем"],
      tasks: [],
    };
  }
  if (text.includes("Аня подготовит макет")) {
    return {
      hasContent: true,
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
      hasContent: true,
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
    hasContent: true,
    summary: "Демо-режим без языковой модели: настоящий разбор работает с ключом DeepSeek.",
    points: ["Это демо-режим", "Языковая модель не вызывалась", "Для разбора нужен ключ DeepSeek"],
    tasks: [],
  };
}

// Enough to check the English mode by hand and in tests.
function englishAnswerFor(text: string): Answer {
  if (text.includes("ни о чём")) {
    return { hasContent: false, summary: "There was no discussion.", points: ["There was no discussion"], tasks: [] };
  }
  if (text.includes("напишет пресс-релиз")) {
    return {
      hasContent: true,
      summary: "The team split the launch tasks and moved the ads to next month.",
      points: ["Press release is due by Monday", "Payments block the launch", "Ads move to next month"],
      tasks: [
        { title: "Write the press release", assignee: "Марина", deadline: "by Monday" },
        { title: "Check the payments", assignee: "Денис", deadline: "today" },
        { title: "Update the pricing page", assignee: "Олег", deadline: null },
      ],
    };
  }
  return {
    hasContent: true,
    summary: "Demo mode without a language model: a real analysis needs a DeepSeek key.",
    points: ["This is demo mode", "No language model was called", "A DeepSeek key is needed"],
    tasks: [],
  };
}

/** Deterministic fake model. Only the server env LLM_MOCK=1 turns it on. */
export async function askMock(text: string, { style, language }: Settings): Promise<LlmResult> {
  await new Promise((resolve) => setTimeout(resolve, DELAY_MS));

  if (text.includes("ошибка")) return { ok: false, code: "PROVIDER_ERROR" };
  const { hasContent, summary, points, tasks } = language === "en" ? englishAnswerFor(text) : answerFor(text);
  const content = { hasContent, summary: style === "bullets" ? points.join("\n") : summary, tasks };
  return { ok: true, content: JSON.stringify(content) };
}
