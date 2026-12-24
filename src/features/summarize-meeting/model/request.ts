import { z } from "zod";

import { settingsSchema } from "@/entities/settings";

export const MAX_TEXT_LENGTH = 20_000;

export const requestSchema = z.object({
  text: z.string(),
  settings: settingsSchema.prefault({}),
});
