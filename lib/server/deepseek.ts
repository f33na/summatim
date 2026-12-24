import "server-only";

import { z } from "zod";

import type { ProviderResult } from "./provider";

const ENDPOINT = "https://api.deepseek.com/chat/completions";
export const TIMEOUT_MS = 45_000;

const completionSchema = z.object({
  choices: z
    .array(
      z.object({
        finish_reason: z.string().nullish(),
        message: z.object({ content: z.string().nullable() }),
      }),
    )
    .min(1),
});

export async function askDeepSeek(
  text: string,
  { apiKey, model, systemPrompt }: { apiKey: string; model: string; systemPrompt: string },
): Promise<ProviderResult> {
  const controller = new AbortController();
  // The timer also covers reading the body, not only the response headers.
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const response = await fetch(ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: text },
        ],
        response_format: { type: "json_object" },
        // Extraction does not need reasoning, and thinking is on by default.
        thinking: { type: "disabled" },
        temperature: 0,
        max_tokens: 4000,
      }),
      signal: controller.signal,
      cache: "no-store",
    });

    if (!response.ok) {
      console.error(`DeepSeek answered with HTTP ${response.status}`);
      const busy = response.status === 429 || response.status === 503;
      return { ok: false, code: busy ? "PROVIDER_BUSY" : "PROVIDER_ERROR" };
    }

    const completion = completionSchema.safeParse(await response.json());
    const choice = completion.data?.choices[0];
    // "length" means that the JSON is cut in the middle.
    if (!choice?.message.content || choice.finish_reason === "length") {
      return { ok: false, code: "INVALID_ANSWER" };
    }

    return { ok: true, content: choice.message.content };
  } catch (error) {
    if (controller.signal.aborted) return { ok: false, code: "TIMEOUT" };
    console.error("DeepSeek request failed", error);
    return { ok: false, code: "PROVIDER_ERROR" };
  } finally {
    clearTimeout(timer);
  }
}
