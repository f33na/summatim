import { summarySchema, type MeetingSummary } from "@/entities/meeting-summary";

/** Returns null for invalid JSON and for JSON of the wrong shape. */
export function parseModelAnswer(content: string): MeetingSummary | null {
  let json: unknown;
  try {
    json = JSON.parse(content);
  } catch {
    return null;
  }
  return summarySchema.safeParse(json).data ?? null;
}
