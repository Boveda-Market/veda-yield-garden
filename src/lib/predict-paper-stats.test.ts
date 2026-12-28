import { describe, expect, it } from "vitest";
import { PAPER_STATS_MIN_SHARPE, paperStatNet, paperStats, paperStatsGroups, type PaperStatRow } from "./predict-paper-stats";

const row = (finalMicro: number, sold: boolean, closedAt: number, extra: Partial<PaperStatRow> = {}): PaperStatRow => ({ window: "15m", profile: "high-floor-btc-v13", costMicro: 5_000_000, finalMicro, sold, closedAt, ...extra });

describe("paper test yield and risk", () => {
  it("charges one estimated cost on a held play and two on a sold one", () => {
    expect(paperStatNet(row(10_000_000, false, 1))).toBe(4_765_000);
    expect(paperStatNet(row(10_000_000, true, 1))).toBe(4_530_000);
    expect(paperStatNet(row(0, false, 1))).toBe(-5_235_000);
  });

  it("profit factor is net won divided by net lost, and win rate counts net-positive plays only", () => {
    // A sale at $5.37 looks like a gain but is a loss after both estimated costs.
    const s = paperStats([row(10_000_000, false, 1), row(0, false, 2), row(5_370_000, true, 3), row(8_000_000, true, 4)]);
    expect(s.plays).toBe(4);
    expect(s.wins).toBe(2);
    expect(s.winRate).toBe(0.5);
    expect(s.netMicro).toBe(4_765_000 - 5_235_000 - 100_000 + 2_530_000);
    expect(s.profitFactor).toBeCloseTo((4_765_000 + 2_530_000) / (5_235_000 + 100_000), 10);
    expect(s.avgWinMicro).toBe(3_647_500);
    expect(s.avgLossMicro).toBe(-2_667_500);
    expect(s.holds).toBe(2);
    expect(s.holdWins).toBe(1);
  });

  it("has no profit factor without a losing play and none without plays", () => {
    expect(paperStats([row(10_000_000, false, 1)]).profitFactor).toBeNull();
    const empty = paperStats([]);
    expect(empty).toMatchObject({ plays: 0, profitFactor: null, winRate: null, avgWinMicro: null, avgLossMicro: null, maxDrawdownMicro: 0, sharpe: null });
  });

  it("max drawdown is the largest fall from an earlier high, in close order whatever the row order", () => {
    // Net path: +4.765, −0.47, −5.705, −0.94, −6.175 → high 4.765, low −6.175.
    const rows = [row(0, false, 5), row(10_000_000, false, 1), row(0, false, 3), row(0, false, 2), row(10_000_000, false, 4)];
    expect(paperStats(rows).maxDrawdownMicro).toBe(4_765_000 + 6_175_000);
    // Losses before any gain still count from the starting point of zero.
    expect(paperStats([row(0, false, 1), row(10_000_000, false, 2)]).maxDrawdownMicro).toBe(5_235_000);
  });

  it("gives a Sharpe ratio only from ten plays on", () => {
    const some = Array.from({ length: PAPER_STATS_MIN_SHARPE - 1 }, (_, i) => row(i % 2 ? 0 : 10_000_000, false, i));
    expect(paperStats(some).sharpe).toBeNull();
    const enough = [...some, row(0, false, 99)];
    const nets = enough.map((r) => paperStatNet(r)), mean = nets.reduce((a, b) => a + b, 0) / nets.length;
    const deviation = Math.sqrt(nets.reduce((s, n) => s + (n - mean) ** 2, 0) / (nets.length - 1));
    expect(paperStats(enough).sharpe).toBeCloseTo(mean / deviation, 10);
    // Identical results have no variation to divide by.
    expect(paperStats(Array.from({ length: 12 }, (_, i) => row(0, false, i))).sharpe).toBeNull();
  });

  it("separates round lengths and strategy profiles, shortest round first and newest profile first", () => {
    const groups = paperStatsGroups([
      row(10_000_000, false, 10, { window: "4h", profile: "high-floor-4h-v1" }),
      row(0, false, 20), row(10_000_000, false, 30, { profile: "opposite-trail-15m-v1" }), row(10_000_000, false, 5),
    ]);
    expect(groups.map((g) => [g.window, g.profile, g.plays])).toEqual([["15m", "opposite-trail-15m-v1", 1], ["15m", "high-floor-btc-v13", 2], ["4h", "high-floor-4h-v1", 1]]);
  });
});
