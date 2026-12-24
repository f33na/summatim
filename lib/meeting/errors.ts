import { z } from "zod";

import { MAX_TEXT_LENGTH } from "./schema";

export const ERROR_STATUS = {
  BAD_REQUEST: 400,
  EMPTY_TEXT: 400,
  TEXT_TOO_LONG: 413,
  RATE_LIMITED: 429,
  NOT_CONFIGURED: 500,
  PROVIDER_ERROR: 502,
  PROVIDER_BUSY: 503,
  INVALID_ANSWER: 502,
  TIMEOUT: 504,
} as const;

export type ServerErrorCode = keyof typeof ERROR_STATUS;

/** NETWORK exists only in the browser: the request did not get an answer. */
export type ErrorCode = ServerErrorCode | "NETWORK";

export const errorResponseSchema = z.object({
  error: z.enum(Object.keys(ERROR_STATUS) as [ServerErrorCode, ...ServerErrorCode[]]),
});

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
