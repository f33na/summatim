import "server-only";

import type { ServerErrorCode } from "@/lib/meeting/errors";

/** The raw answer of a model. It is not validated yet. */
export type ProviderResult =
  | { ok: true; content: string }
  | { ok: false; code: ServerErrorCode };
