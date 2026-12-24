import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { MARK_COLOR, MARK_PATH } from "@/shared/config";

describe("favicon", () => {
  it("draws the same mark as the header and the Open Graph image", () => {
    const icon = readFileSync("app/icon.svg", "utf8");

    expect(icon).toContain(`d="${MARK_PATH}"`);
    expect(icon).toContain(`fill="${MARK_COLOR}"`);
  });
});
