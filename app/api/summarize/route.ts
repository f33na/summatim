import { ERROR_STATUS, type ServerErrorCode } from "@/lib/meeting/errors";
import { buildSystemPrompt } from "@/lib/meeting/prompt";
import { MAX_TEXT_LENGTH, requestSchema } from "@/lib/meeting/schema";
import type { Settings } from "@/lib/meeting/settings";
import { askDeepSeek } from "@/lib/server/deepseek";
import { getEnv } from "@/lib/server/env";
import { askMock } from "@/lib/server/mock";
import { parseModelAnswer } from "@/lib/server/parse-answer";
import type { ProviderResult } from "@/lib/server/provider";
import { takeRateLimit } from "@/lib/server/rate-limit";
import { readLimitedBody } from "@/lib/server/read-body";

// Longer than the model timeout, so that the user gets our error and not the platform's.
export const maxDuration = 60;

function fail(code: ServerErrorCode, headers?: HeadersInit) {
  return Response.json({ error: code }, { status: ERROR_STATUS[code], headers });
}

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

async function askModel(text: string, settings: Settings): Promise<ProviderResult> {
  const env = getEnv();
  if (env.LLM_MOCK) return askMock(text, settings);
  if (!env.DEEPSEEK_API_KEY) return { ok: false, code: "NOT_CONFIGURED" };
  return askDeepSeek(text, {
    apiKey: env.DEEPSEEK_API_KEY,
    model: settings.model ?? env.DEEPSEEK_MODEL,
    systemPrompt: buildSystemPrompt(settings),
  });
}

export async function POST(request: Request) {
  const retryAfter = takeRateLimit(clientKey(request));
  if (retryAfter > 0) return fail("RATE_LIMITED", { "Retry-After": String(retryAfter) });

  // A JSON content type forces a CORS preflight, so other sites cannot spend the key.
  if (!request.headers.get("content-type")?.startsWith("application/json")) {
    return fail("BAD_REQUEST");
  }

  const body = await readLimitedBody(request);
  if (body === null) return fail("TEXT_TOO_LONG");

  const input = requestSchema.safeParse(parseJson(body));
  if (!input.success) return fail("BAD_REQUEST");

  const { text, settings } = input.data;
  if (!text.trim()) return fail("EMPTY_TEXT");
  if (text.length > MAX_TEXT_LENGTH) return fail("TEXT_TOO_LONG");

  const answer = await askModel(text, settings);
  if (!answer.ok) return fail(answer.code);

  const result = parseModelAnswer(answer.content);
  return result ? Response.json(result) : fail("INVALID_ANSWER");
}
