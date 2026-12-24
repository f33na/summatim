import type { Settings } from "@/entities/settings";
import { buildSystemPrompt } from "@/entities/summary-prompt";
import { askDeepSeek, type LlmResult } from "@/shared/api/llm/server";
import { getEnv } from "@/shared/config/server";

import { askMock } from "./mock";

export async function askModel(
  text: string,
  settings: Settings,
): Promise<LlmResult | { ok: false; code: "NOT_CONFIGURED" }> {
  const env = getEnv();
  if (env.LLM_MOCK) return askMock(text, settings);
  if (!env.DEEPSEEK_API_KEY) return { ok: false, code: "NOT_CONFIGURED" };
  return askDeepSeek(text, {
    apiKey: env.DEEPSEEK_API_KEY,
    model: settings.model ?? env.DEEPSEEK_MODEL,
    systemPrompt: buildSystemPrompt(settings),
  });
}
