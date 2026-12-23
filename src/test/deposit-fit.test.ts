import { describe, expect, it, vi } from "vitest";
import { DEPOSIT_DUST_MICRO, fitToBalance, retryRead } from "@/lib/deposit-fit";

describe("deposit fit to the real balance", () => {
  it("keeps the authorized amount when the balance covers it", () => {
    expect(fitToBalance(5_000_000n, 5_000_000n)).toBe(5_000_000n);
    expect(fitToBalance(5_000_000n, 90_000_000n)).toBe(5_000_000n);
  });
  it("drops to the balance when the gap is negligible (the $0.000064 case)", () => {
    expect(fitToBalance(5_435_759n, 5_435_695n)).toBe(5_435_695n);
    expect(fitToBalance(5_010_000n, 5_000_000n)).toBe(5_000_000n);
  });
  it("never adjusts a real shortfall and never goes above the authorized amount", () => {
    expect(DEPOSIT_DUST_MICRO).toBe(10_000n);
    expect(fitToBalance(5_010_001n, 5_000_000n)).toBeNull();
    expect(fitToBalance(20_000_000n, 18_420_000n)).toBeNull();
    for (const balance of [0n, 499_999n, 5_435_695n, 9_000_000n]) { const fit = fitToBalance(5_435_759n, balance); if (fit != null) expect(fit <= 5_435_759n).toBe(true); }
  });
  it("does not fit below the minimum deposit", () => {
    expect(fitToBalance(500_000n, 499_999n)).toBeNull();
    expect(fitToBalance(0n, 5_000_000n)).toBeNull();
  });
});

describe("automatic read retries", () => {
  it("repeats a failed read and returns the first good answer", async () => {
    const read = vi.fn().mockRejectedValueOnce(new Error("offline")).mockResolvedValueOnce({ ok: false }).mockResolvedValue({ ok: true });
    expect(await retryRead(read, (r: { ok: boolean }) => r.ok, [1, 1])).toEqual({ ok: true });
    expect(read).toHaveBeenCalledTimes(3);
  });
  it("stops after the allowed attempts and reports the last answer", async () => {
    const read = vi.fn().mockResolvedValue({ ok: false });
    expect(await retryRead(read, (r: { ok: boolean }) => r.ok, [1, 1])).toEqual({ ok: false });
    expect(read).toHaveBeenCalledTimes(3);
    expect(await retryRead(vi.fn().mockRejectedValue(new Error("down")), () => true, [1])).toBeNull();
  });
});
