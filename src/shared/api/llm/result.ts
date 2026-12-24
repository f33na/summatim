/** The raw answer of a model. It is not validated yet. */
export type LlmResult =
  | { ok: true; content: string }
  | { ok: false; code: "PROVIDER_ERROR" | "PROVIDER_BUSY" | "INVALID_ANSWER" | "TIMEOUT" };
