import type { ServerErrorCode } from "../model/errors";

const ERROR_STATUS: Record<ServerErrorCode, number> = {
  BAD_REQUEST: 400,
  EMPTY_TEXT: 400,
  TEXT_TOO_LONG: 413,
  RATE_LIMITED: 429,
  NOT_CONFIGURED: 500,
  PROVIDER_ERROR: 502,
  PROVIDER_BUSY: 503,
  INVALID_ANSWER: 502,
  TIMEOUT: 504,
};

export function errorResponse(code: ServerErrorCode, headers?: HeadersInit): Response {
  return Response.json({ error: code }, { status: ERROR_STATUS[code], headers });
}
