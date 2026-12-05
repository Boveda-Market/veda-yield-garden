import { describe, expect, it } from "vitest";
import { adaptivePriorityMicroLamports, expectedNetworkFee, PRIORITY_MICRO_LAMPORTS, recentAutopilotPriority } from "@/lib/compute-budget";
import type { Connection } from "@solana/web3.js";

describe("network fee fallback", () => {
  it("is 5,000 lamports per signature plus the priority price on the limit", () => {
    expect(expectedNetworkFee(1, 200_000)).toBe(17_000n);
    expect(expectedNetworkFee(2, 600_000)).toBe(46_000n);
    expect(expectedNetworkFee(1, 200_000, 100_000)).toBe(25_000n);
  });
});

describe("Autopilot adaptive priority", () => {
  it("uses the recent 75th percentile without going below the normal priority", () => {
    const samples = [60_000, 80_000, 100_000, 120_000].map((prioritizationFee) => ({ prioritizationFee }));
    expect(adaptivePriorityMicroLamports(samples, 200_000)).toBe(100_000);
    expect(adaptivePriorityMicroLamports([], 200_000)).toBe(PRIORITY_MICRO_LAMPORTS);
  });
  it("caps both the unit price and the total priority fee", () => {
    expect(adaptivePriorityMicroLamports([{ prioritizationFee: 9_000_000 }], 200_000)).toBe(250_000);
    expect(adaptivePriorityMicroLamports([{ prioritizationFee: 9_000_000 }], 1_400_000)).toBe(71_428);
  });
  it("falls back to the normal priority when the provider cannot supply samples", async () => {
    const connection = { getRecentPrioritizationFees: async () => { throw new Error("unavailable"); } } as unknown as Connection;
    expect(await recentAutopilotPriority(connection, 200_000, [])).toBe(PRIORITY_MICRO_LAMPORTS);
  });
});
