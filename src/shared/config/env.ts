import "server-only";

import { z } from "zod";

// An empty line in .env.local means "not set".
const optional = z
  .string()
  .optional()
  .transform((value) => value?.trim() || undefined);

const envSchema = z.object({
  DEEPSEEK_API_KEY: optional,
  DEEPSEEK_MODEL: optional.transform((value) => value ?? "deepseek-v4-pro"),
  LLM_MOCK: optional.transform((value) => value === "1"),
});

/** Read on each call, so tests can change the environment between requests. */
export function getEnv() {
  return envSchema.parse(process.env);
}
