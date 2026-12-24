import { describe, expect, it } from "vitest";

import { DEFAULT_SETTINGS, MAX_INSTRUCTIONS_LENGTH, settingsSchema } from "@/lib/meeting/settings";

describe("settingsSchema", () => {
  it("fills the defaults and names no model", () => {
    expect(DEFAULT_SETTINGS).toEqual({ style: "short", language: "auto", instructions: "" });
  });

  it("accepts the longest instructions", () => {
    const instructions = "а".repeat(MAX_INSTRUCTIONS_LENGTH);

    expect(settingsSchema.safeParse({ instructions }).success).toBe(true);
  });

  it.each([
    { style: "poem" },
    { language: "de" },
    { model: "deepseek-reasoner" },
    { instructions: "а".repeat(MAX_INSTRUCTIONS_LENGTH + 1) },
    { instructions: 5 },
    null,
  ])("rejects %j", (value) => {
    expect(settingsSchema.safeParse(value).success).toBe(false);
  });
});
