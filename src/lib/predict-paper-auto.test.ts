import { describe, expect, it } from "vitest";
import { PAPER_AUTO, paperAutoTick } from "./predict-paper-auto";
import { paperAutoTick as paperAutoTickV9 } from "./predict-paper-auto-v9";
import { paperSwingFloor, paperStep, type PaperPlay } from "./predict-paper";
import type { LiveRound } from "./predict";

const at = 1_800_000_000_000, money = 100_000_000n;
const round = (price: number, window: LiveRound["window"] = "15m"): LiveRound => ({ marketId: "POLY-1", downMarketId: "POLY-2", eventId: "e", asset: "BTC", window, openTime: at / 1000 - 120, closeTime: at / 1000 + (window === "4h" ? 7200 : window === "15m" ? 600 : 180), upPrice: price, downPrice: 1 - price, volume: 0 });
const open = (window: LiveRound["window"] = "15m") => paperAutoTick([], [round(window === "5m" ? 0.25 : 0.3, window)], at, true, money).plays[0];
const fifteen = () => paperAutoTick([], [round(0.3)], at, true, money).plays[0]!;
describe("reglas de la prueba automática", () => {
  it("starts at +20% with a +10% floor and retains 80% of peak profit from +40%", () => {
    expect(paperSwingFloor(5_000_000n, 5_999_999n)).toBeNull();
    expect(paperSwingFloor(5_000_000n, 6_000_000n)).toBe(5_500_000n);
    expect(paperSwingFloor(5_000_000n, 6_999_999n)).toBe(5_500_000n);
    expect(paperSwingFloor(5_000_000n, 7_000_000n)).toBe(6_600_000n);
    expect(paperSwingFloor(5_000_000n, 9_000_000n)).toBe(8_200_000n); // +80% → +64%
  });
  it.each(["15m", "4h"] as const)("lets %s winners exceed former targets and freezes only on a floor crossing", (window) => {
    const p = paperAutoTick([], [round(0.3, window)], at, true, money).plays[0]!;
    expect(p.protection).toBe("swing-floor-v1");
    let next = paperStep(p, 0.6, at + 10_000); // +100%, no take
    expect(next.done).toBeUndefined();
    expect(next.loggedFloorMicro).toBe("8999999");
    next = paperStep(next, 0.55, at + 20_000);
    expect(next.done).toBeUndefined();
    expect(next.loggedFloorMicro).toBe("8999999");
    next = paperStep(next, 0.53, at + 30_000);
    expect(next.done?.kind).toBe("trail");
    expect(next.done?.valueMicro).toBe("8833332");
    expect(paperStep(next, 0.9, at + 40_000).done).toEqual(next.done);
  });
  it("uses a narrow 5m entry and a fixed +50% target without a trailing floor", () => {
    const p = open("5m")!;
    expect(p.profile).toBe("swing-btc-v10");
    expect(p.protection).toBeUndefined();
    expect(p.takeBps).toBe(15_000);
    expect(paperAutoTick([], [round(0.27, "5m")], at, true, money).plays).toHaveLength(0);
    const rising = paperStep(p, 0.3, at + 10_000);
    expect(rising.done).toBeUndefined();
    expect(rising.shielded).toBe(false);
    expect(paperStep(rising, 0.375, at + 20_000).done).toMatchObject({ kind: "take", valueMicro: "7500000" });
  });
  it("activates without closing at +20% and closes at the observed value even if it jumps below the floor", () => {
    const p = open("15m")!;
    const shield = paperStep(p, 0.37, at + 10_000);
    expect(shield.done).toBeUndefined();
    expect(shield.events.at(-1)).toMatchObject({ kind: "shield", floorMicro: "5500000" });
    const hit = paperStep(shield, 0.26, at + 20_000);
    expect(hit.done).toMatchObject({ kind: "trail", valueMicro: "4333333" });
    // A gap can erase estimated net profit: do not authorize another attempt.
    const gap = { ...hit, window: "15m", profile: PAPER_AUTO.profile };
    expect(paperAutoTick([gap], [round(0.7)], at + 80_000, true, money).plays).toHaveLength(1);
  });
  it("publishes new peaks and floor activations immediately without requiring a close", () => {
    const p = fifteen();
    const tick = paperAutoTick([p], [round(0.4)], at + 10_000, true, money);
    expect(tick.changed).toBe(true);
    expect(tick.plays[0]?.shielded).toBe(true);
    expect(tick.plays[0]?.done).toBeUndefined();
    expect(paperAutoTick(tick.plays, [round(0.4)], at + 20_000, true, money).changed).toBe(false);
  });
  it("delays the 15m −35% stop until four minutes remain and retains the final pause", () => {
    const p = fifteen();
    expect(p.stopLeftMs).toBe(240_000);
    expect(paperStep(p, 0.18, at + 359_999).done).toBeUndefined();
    expect(paperStep(p, 0.18, at + 360_000).done).toMatchObject({ kind: "stop", valueMicro: "2999999" });
    const peak = paperStep(p, 0.6, at + 10_000);
    const paused = paperStep(peak, 0.2, at + 500_000);
    expect(paused.done).toBeUndefined();
    expect(paused.events.at(-1)?.kind).toBe("pause");
    expect(paperStep(paused, null, at + 600_000).done).toMatchObject({ kind: "ended", valueMicro: "3333333" });
  });
  it("does not sell a recovered 15m play when the late stop activates", () => {
    const fallen = paperStep(fifteen(), 0.18, at + 10_000);
    expect(fallen.done).toBeUndefined();
    expect(paperStep(fallen, 0.24, at + 360_000).done).toBeUndefined();
    expect(paperStep(fallen, null, at + 360_000)).toBe(fallen);
  });
  it("still protects a winning 15m play before the loss-stop window", () => {
    const peak = paperStep(fifteen(), 0.45, at + 10_000);
    expect(paperStep(peak, 0.40, at + 20_000).done?.kind).toBe("trail");
  });
  it.each(["5m", "4h"] as const)("keeps the immediate loss stop in %s", (window) => {
    const p = paperAutoTick([], [round(window === "5m" ? 0.25 : 0.3, window)], at, true, money).plays[0]!;
    expect(p.stopLeftMs).toBeUndefined();
    expect(paperStep(p, window === "5m" ? 0.16 : 0.18, at + 10_000).done?.kind).toBe("stop");
  });
  it("preserves an already-open v9 play through serialization and current automatic ticks", () => {
    const previous = paperAutoTickV9([], [round(0.3)], at, true, money).plays[0]!;
    const tick = paperAutoTick(JSON.parse(JSON.stringify([previous])) as PaperPlay[], [round(0.18)], at + 360_000, true, money);
    expect(tick.plays[0]?.done?.kind).toBe("stop");
    expect(tick.saves[0]?.play.profile).toBe("swing-btc-v9");
    expect(tick.plays).toHaveLength(1);
  });
  it("keeps the published v9 execution on its late stop", () => {
    const p = paperAutoTickV9([], [round(0.3)], at, true, money).plays[0]!;
    expect(p.profile).toBe("swing-btc-v9");
    expect(p.stopLeftMs).toBe(240_000);
    expect(paperAutoTickV9([p], [round(0.18)], at + 359_999, true, money).plays[0]?.done).toBeUndefined();
    expect(paperAutoTickV9([p], [round(0.18)], at + 360_000, true, money).plays[0]?.done?.kind).toBe("stop");
  });
  it.each(["15m", "4h"] as const)("reenters %s only after a net-positive protected close, opposite side and 60 seconds, at most three times", (window) => {
    let plays = paperAutoTick([], [round(0.3, window)], at, true, money).plays;
    // Peak and retreat: sell Up while it is still favourite.
    plays = paperAutoTick(plays, [round(0.9, window)], at + 10_000, true, money).plays;
    plays = paperAutoTick(plays, [round(0.7, window)], at + 20_000, true, money).plays;
    expect(plays[0]?.done?.kind).toBe("trail");
    expect(paperAutoTick(plays, [round(0.7, window)], at + 79_999, true, money).plays).toHaveLength(1);
    expect(paperAutoTick(plays, [round(0.3, window)], at + 80_000, true, money).plays).toHaveLength(1);
    plays = paperAutoTick(JSON.parse(JSON.stringify(plays)) as PaperPlay[], [round(0.7, window)], at + 80_000, true, money).plays;
    expect(plays[1]?.side).toBe("down");
    plays = paperAutoTick(plays, [round(0.1, window)], at + 90_000, true, money).plays;
    plays = paperAutoTick(plays, [round(0.3, window)], at + 100_000, true, money).plays;
    expect(plays[1]?.done?.kind).toBe("trail");
    plays = paperAutoTick(plays, [round(0.3, window)], at + 160_000, true, money).plays;
    expect(plays[2]?.side).toBe("up");
    const closed = plays.map((p) => ({ ...p, done: { kind: "trail" as const, valueMicro: "10000000", at: at + 170_000 } }));
    expect(paperAutoTick(closed, [round(0.7, window)], at + 230_000, true, money).plays).toHaveLength(3);
  });
  it("never reenters 5m or changes a previously opened fixed-target position", () => {
    const p = open("5m")!;
    const closed = { ...p, done: { kind: "take" as const, valueMicro: "10000000", at } };
    expect(paperAutoTick([closed], [round(0.7, "5m")], at + 60_000, true, money).plays).toHaveLength(1);
    const { protection: _protection, stopLeftMs: _stopLeftMs, ...old } = fifteen();
    const legacy = { ...old, profile: "swing-btc-v7" };
    expect(paperStep(legacy, 0.43, at + 10_000).done?.kind).toBe("take");
  });
});