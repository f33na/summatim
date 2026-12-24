import { readLimitedBody, takeRateLimit } from "@/shared/lib/server";

import { MAX_TEXT_LENGTH, requestSchema } from "../model/request";
import { askModel } from "./ask-model";
import { errorResponse } from "./error-response";
import { parseModelAnswer } from "./parse-answer";

// Vercel overwrites x-forwarded-for, so a client cannot fake it there.
function clientKey(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || request.headers.get("x-real-ip") || "unknown";
}

function parseJson(body: string): unknown {
  try {
    return JSON.parse(body);
  } catch {
    return null;
  }
}

export async function handleSummarize(request: Request) {
  const retryAfter = takeRateLimit(clientKey(request));
  if (retryAfter > 0) return errorResponse("RATE_LIMITED", { "Retry-After": String(retryAfter) });

  // A JSON content type forces a CORS preflight, so other sites cannot spend the key.
  if (!request.headers.get("content-type")?.startsWith("application/json")) {
    return errorResponse("BAD_REQUEST");
  }

  const body = await readLimitedBody(request);
  if (body === null) return errorResponse("TEXT_TOO_LONG");

  const input = requestSchema.safeParse(parseJson(body));
  if (!input.success) return errorResponse("BAD_REQUEST");

  const { text, settings } = input.data;
  if (!text.trim()) return errorResponse("EMPTY_TEXT");
  if (text.length > MAX_TEXT_LENGTH) return errorResponse("TEXT_TOO_LONG");

  const answer = await askModel(text, settings);
  if (!answer.ok) return errorResponse(answer.code);

  const result = parseModelAnswer(answer.content);
  return result ? Response.json(result) : errorResponse("INVALID_ANSWER");
}
