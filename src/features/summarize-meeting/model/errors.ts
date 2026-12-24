import { z } from "zod";

import { MAX_TEXT_LENGTH } from "./request";

export const SERVER_ERROR_CODES = [
  "BAD_REQUEST",
  "EMPTY_TEXT",
  "TEXT_TOO_LONG",
  "RATE_LIMITED",
  "NOT_CONFIGURED",
  "PROVIDER_ERROR",
  "PROVIDER_BUSY",
  "INVALID_ANSWER",
  "TIMEOUT",
] as const;

export type ServerErrorCode = (typeof SERVER_ERROR_CODES)[number];

/** NETWORK exists only in the browser: the request did not get an answer. */
export type ErrorCode = ServerErrorCode | "NETWORK";

export const errorResponseSchema = z.object({ error: z.enum(SERVER_ERROR_CODES) });

export const ERROR_MESSAGES: Record<ErrorCode, string> = {
  BAD_REQUEST: "Сервер не принял запрос. Сбросьте настройки или обновите страницу и повторите.",
  EMPTY_TEXT: "Введите текст встречи — без него обрабатывать нечего.",
  TEXT_TOO_LONG: `Текст слишком длинный. Сократите его до ${MAX_TEXT_LENGTH.toLocaleString("ru-RU")} символов.`,
  RATE_LIMITED: "Слишком много запросов подряд. Подождите минуту и повторите.",
  NOT_CONFIGURED: "Сервис не настроен: на сервере нет ключа доступа к модели.",
  PROVIDER_ERROR: "Сервис языковой модели вернул ошибку. Повторите запрос.",
  PROVIDER_BUSY: "Языковая модель сейчас перегружена. Повторите через несколько секунд.",
  INVALID_ANSWER: "Модель ответила в неожиданном формате. Повторите запрос.",
  TIMEOUT: "Модель не ответила вовремя. Повторите запрос или сократите текст.",
  NETWORK: "Нет связи с сервером. Проверьте интернет и повторите запрос.",
};
