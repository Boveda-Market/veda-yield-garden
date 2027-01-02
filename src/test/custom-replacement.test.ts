import { describe, expect, it } from "vitest";
import { needsCustomReplacement, replacementRange, replacementBudget, replacementRetryPhase, replacementSchema } from "@/lib/custom-replacement";

describe("Owner classic position replacement", () => {
  it("only replaces classic positions wider than 70 bins", () => {
    expect(needsCustomReplacement("dlmm", -614, -544)).toBe(true);
    for (const width of [1, 31, 68, 69, 70]) expect(needsCustomReplacement("dlmm", 0, width - 1)).toBe(false);
    expect(needsCustomReplacement("dlmm-pro", 0, 80)).toBe(false);
  });
  it("opens exactly 69 bins centred on the active bin, also at negative ids", () => {
    for (const active of [-686, 0, 1500]) {
      const r = replacementRange(active);
      expect(r.upper - r.lower + 1).toBe(69);
      expect(active - r.lower).toBe(34); expect(r.upper - active).toBe(34);
    }
  });
  it("uses only confirmed close proceeds, leaving harvested fees outside", () => {
    expect(replacementBudget(100_000_000n, "5000000")).toBe("95000000");
    expect(replacementBudget(100_000_000n, "0")).toBe("100000000");
    expect(() => replacementBudget(0n, "0")).toThrow();
    expect(() => replacementBudget(4n, "5")).toThrow();
  });
  it("retries an expired opening without closing again", () => {
    expect(replacementRetryPhase("opening")).toBe("ready");
    expect(replacementRetryPhase("closing")).toBe("closing");
    expect(replacementRetryPhase("completed")).toBe("completed");
  });
  it("rejects invalid or future journals instead of guessing a budget", () => {
    expect(replacementSchema.safeParse({ version: 2, phase: "ready", budgetRaw: "1" }).success).toBe(false);
  });
});