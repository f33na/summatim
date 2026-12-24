import { resultLanguage, summarySchema } from "@/entities/meeting-summary";
import type { Settings } from "@/entities/settings";

import { errorResponseSchema } from "../model/errors";
import type { SummarizeOutcome } from "../model/state";

// Longer than the server timeout, so the server's answer wins.
const CLIENT_TIMEOUT_MS = 65_000;

export async function requestSummary(text: string, settings: Settings, id: number): Promise<SummarizeOutcome> {
  try {
    const response = await fetch("/api/summarize", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, settings }),
      signal: AbortSignal.timeout(CLIENT_TIMEOUT_MS),
    });
    const body: unknown = await response.json().catch(() => null);

    if (!response.ok) {
      // A platform error page has no code of ours, for example a gateway timeout.
      const fallback = response.status === 504 ? "TIMEOUT" : "PROVIDER_ERROR";
      const code = errorResponseSchema.safeParse(body).data?.error ?? fallback;
      return { status: "error", code };
    }

    const result = summarySchema.safeParse(body).data;
    if (!result) return { status: "error", code: "INVALID_ANSWER" };

    const language = resultLanguage(settings.language, result);
    return result.hasContent ? { status: "success", result, language, id } : { status: "empty", language, id };
  } catch (error) {
    const timedOut = error instanceof DOMException && error.name === "TimeoutError";
    return { status: "error", code: timedOut ? "TIMEOUT" : "NETWORK" };
  }
}
