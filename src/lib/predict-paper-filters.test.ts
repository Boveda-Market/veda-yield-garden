import { describe, expect, it } from "vitest";
import { paperAutoTick as rawTick, paperPriorCrosses } from "./predict-paper-auto";
import { paperAutoTick as publishedTick } from "./predict-paper-auto-v19";
import { paperOpen, type PaperPlay } from "./predict-paper";
import type { LiveRound } from "./predict";
import type { RoundPoint } from "./predict-round-log";

const now = 1_800_000_000_000, budget = 100_000_000n;
const round = (window: "5m" | "15m", up = window === "5m" ? 0.455 : 0.35): LiveRound => ({
  marketId: window, downMarketId: `${window}-down`, eventId: window, asset: "BTC", window,
  openTime: now / 1000 - 120, closeTime: now / 1000 + (window === "5m" ? 90 : 300),
  upPrice: up, downPrice: 1 - up, volume: 0,
});
const crossed: RoundPoint[] = [[now / 1000 - 100, 6000, 4000], [now / 1000 - 90, 4000, 6000]];
const paths = new Map([ ["5m", crossed], ["15m", crossed] ]);
const tick = (plays: PaperPlay[], rounds: LiveRound[]) => paperAutoTick(plays, rounds, now, true, budget, paths);

describe("filtros automáticos sin pausa por pérdidas", () => {
  it.each(["5m", "15m"] as const)("requires a prior observed crossing in %s, not a mere 50% touch or future data", (window) => {
    const r = round(window);
    expect(paperAutoTick([], [r], now, true, budget).plays).toHaveLength(0);
    const flat: RoundPoint[] = [[now / 1000 - 100, 4000, 6000], [now / 1000 - 90, 5000, 5000], [now / 1000 + 1, 6000, 4000]];
    expect(paperAutoTick([], [r], now, true, budget, new Map([[window, flat]])).plays).toHaveLength(0);
    expect(tick([], [r]).plays).toHaveLength(1);
    expect(paperPriorCrosses([...crossed.slice(0, 1), [now / 1000 - 95, 5000, 5000], ...crossed.slice(1)], r, now)).toBe(1);
    expect(paperPriorCrosses([[r.openTime - 2, 6000, 4000], [r.openTime - 1, 4000, 6000]], r, now)).toBe(0);
  });
  it.each(["5m", "15m"] as const)("blocks same-side exposure when opening %s, but permits the opposite direction", (window) => {
    const other = round(window === "5m" ? "15m" : "5m");
    const open = { ...paperOpen(other, "up", 5_000_000n, now - 10_000)!, protection: "hold-v1" as const };
    expect(tick([open], [round(window)]).plays).toHaveLength(1);
    expect(tick([open], [round(window, window === "5m" ? 0.545 : 0.65)]).plays).toHaveLength(2);
    expect(tick([], [round("5m"), round("15m")]).plays).toHaveLength(1);
    expect(tick([], [round("15m"), round("5m")]).plays).toHaveLength(1);
  });
  it("opens after two losses without any one-hour pause, leaving previous results intact", () => {
    const losses = ["loss1", "loss2"].map((id) => ({ ...paperOpen(round("15m"), "up", 5_000_000n, now - 20_000)!,
      id, roundId: id, done: { kind: "ended" as const, valueMicro: "0", at: now - 10_000 } }));
    const result = tick(losses, [round("5m")]);
    expect(result.plays).toHaveLength(3);
    expect(result.plays.slice(0, 2).map((p) => p.done)).toEqual(losses.map((p) => p.done));
    expect(result.plays[2]?.profile).toBe("late-tie-5m-v4");
  });
  it("applies both filters to opposite-side reentry too", () => {
    const first = tick([], [round("15m")]).plays[0]!;
    const closed = { ...first, done: { kind: "trail" as const, valueMicro: "7400000", at: now - 60_000 } };
    const r = round("15m", 0.4);
    expect(paperAutoTick([closed], [r], now, true, budget).plays).toHaveLength(1);
    const other = { ...paperOpen(round("5m", 0.54), "down", 5_000_000n, now - 10_000)!, protection: "hold-v1" as const };
    expect(tick([closed, other], [r]).plays).toHaveLength(2);
    expect(tick([closed], [r]).plays[1]?.profile).toBe("opposite-trail-15m-v4");
  });
  it("preserves published entry behavior and already-open plays when evidence is missing", () => {
    const old = publishedTick([], [round("15m")], now, true, budget).plays[0]!;
    expect(old.profile).toBe("high-floor-btc-v14");
    const next = paperAutoTick([old], [round("15m")], now + 5000, true, budget);
    expect(next.plays).toHaveLength(1);
    expect(next.plays[0]?.profile).toBe(old.profile);
    expect(next.plays[0]?.done).toBeUndefined();
  });
});
// Other rules are tested with a valid consensus fixture, never with absent evidence.
function paperAutoTick(...args: Parameters<typeof rawTick>) {
  args[6] ??= new Map((args[1] ?? []).map((r) => {
    const side = (r.upPrice ?? 1) < (r.downPrice ?? 1) ? "up" as const : "down" as const;
    return [r.marketId, { last3: side, flow: side, trend60: null }];
  }));
  return rawTick(...args);
}
