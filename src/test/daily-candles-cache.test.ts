import { beforeEach, describe, expect, it, vi } from "vitest";
const state = vi.hoisted(() => ({ load: vi.fn() }));
vi.mock("@/lib/pool-candles.functions", () => ({ getPoolCandles: state.load }));
import { fetchDailyCloses } from "@/lib/pool-candles";
import { changeOverDaysUsd } from "@/lib/position-value";

describe("device daily history recovery", () => {
  const pool = "3C5YE97HADPDxZehYq9Cis8AXr9aNyrUsczKzE1nDbW9";
  const day = 86_400_000;
  beforeEach(() => { localStorage.clear(); state.load.mockReset(); });
  it("restores both 7 and 30 days after a remote failure", async () => {
    const now = Date.now();
    state.load.mockResolvedValueOnce(Array.from({ length: 40 }, (_, i) => ({ t: now - (40 - i) * day, c: 100, v: 1 })));
    await fetchDailyCloses(pool, 34);
    state.load.mockRejectedValueOnce(new Error("offline"));
    const restored = await fetchDailyCloses(pool, 34);
    expect(restored).toHaveLength(34);
    expect(changeOverDaysUsd("2", 120, restored, 7, now)).toBe(40);
    expect(changeOverDaysUsd("2", 120, restored, 30, now)).toBe(40);
  });
  it("merges a partial refresh without losing the 30-day cutoff", async () => {
    const now = Date.now();
    state.load.mockResolvedValueOnce(Array.from({ length: 40 }, (_, i) => ({ t: now - (40 - i) * day, c: 100, v: 1 })));
    await fetchDailyCloses(pool, 34);
    state.load.mockResolvedValueOnce([{ t: now - day, c: 110, v: 1 }]);
    const restored = await fetchDailyCloses(pool, 34);
    expect(restored.at(-1)?.c).toBe(110);
    expect(changeOverDaysUsd("2", 120, restored, 30, now)).toBe(40);
  });
  it("rejects an empty response without saved history", async () => {
    state.load.mockResolvedValue([]);
    await expect(fetchDailyCloses(pool, 34)).rejects.toThrow("Historial no disponible");
  });
  it("never reuses saved history older than 90 days", async () => {
    localStorage.setItem(`boveda:candles:v2:day:${pool}`, JSON.stringify([{ t: Date.now() - 91 * day, c: 100, v: 1 }]));
    state.load.mockResolvedValue([]);
    await expect(fetchDailyCloses(pool, 34)).rejects.toThrow("Historial no disponible");
  });
});