import { afterEach, describe, expect, it, vi } from "vitest";
const get = vi.hoisted(() => vi.fn());
vi.mock("@/lib/pool-candles.functions", () => ({ getPoolCandles: get }));
import { fetchRangeCandles } from "@/lib/pool-candles";

afterEach(() => { vi.unstubAllGlobals(); get.mockReset(); });
describe("chart recovery", () => {
  const pool = "7ubS3GccjhQY99AYNKXjNJqnXjaokEdfdV915xnCb96r";
  it("keeps dense recent device history when a source fails", async () => {
    const saved = Array.from({ length: 300 }, (_, i) => ({ t: Date.now() - i * 60_000, c: 60_000 + i, v: 0 }));
    vi.stubGlobal("window", {});
    vi.stubGlobal("localStorage", { getItem: () => JSON.stringify(saved), setItem: vi.fn() });
    get.mockRejectedValue(new Error("busy"));
    expect(await fetchRangeCandles(pool, "1m")).toHaveLength(300);
  });
  it("does not draw three checkpoints when no detailed history exists", async () => {
    vi.stubGlobal("window", {});
    vi.stubGlobal("localStorage", { getItem: () => null });
    get.mockResolvedValue([{ t: Date.now(), c: 1, v: 0 }, { t: Date.now() - 60_000, c: 2, v: 0 }, { t: Date.now() - 120_000, c: 1, v: 0 }]);
    await expect(fetchRangeCandles(pool, "1m")).rejects.toThrow("Gráfica no disponible por ahora");
  });
});