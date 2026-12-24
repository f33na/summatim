import type { MeetingContent, ResultLanguage } from "@/entities/meeting-summary";

import type { ErrorCode } from "./errors";

/** `id` tells one answer from the next, so that each one animates in. */
export type SummarizeState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; result: MeetingContent; language: ResultLanguage; id: number }
  // The text held no meeting.
  | { status: "empty"; language: ResultLanguage; id: number }
  | { status: "error"; code: ErrorCode };

export type SummarizeOutcome = Exclude<SummarizeState, { status: "idle" | "loading" }>;
