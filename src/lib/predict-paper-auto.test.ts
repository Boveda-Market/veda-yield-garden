import { describe, expect, it } from "vitest";
import { PAPER_AUTO, paperAutoTick } from "./predict-paper-auto";
import { paperAutoTick as paperAutoTickV10 } from "./predict-paper-auto-v10";
import { paperSwingFloor, paperStep, type PaperPlay } from "./predict-paper";
import type { LiveRound } from "./predict";

const at = 1_800_000_000_000, money = 100_000_000n;
const round = (price: number, window: LiveRound["window"] = "15m"): LiveRound => ({ marketId: "POLY-1", downMarketId: "POLY-2", eventId: "e", asset: "BTC", window, openTime: at / 1000 - 120, closeTime: at / 1000 + (window === "4h" ? 7200 : window === "15m" ? 600 : 180), upPrice: price, downPrice: 1 - price, volume: 0 });
const fifteen = () => paperAutoTick([], [round(0.3)], at, true, money).plays[0]!;
describe("reglas de la prueba automática", () => {
  it("starts at +20% with a +10% floor and retains 80% of peak profit from +40%", () => {
    expect(paperSwingFloor(5_000_000n, 5_999_999n)).toBeNull();
    expect(paperSwingFloor(5_000_000n, 6_000_000n)).toBe(5_500_000n);
    expect(paperSwingFloor(5_000_000n, 6_999_999n)).toBe(5_500_000n);
    expect(paperSwingFloor(5_000_000n, 7_000_000n)).toBe(6_600_000n);
    expect(paperSwingFloor(5_000_000n, 9_000_000n)).toBe(8_200_000n); // +80% → +64%
  });
  it.each(["4h"] as const)("lets %s winners exceed former targets and freezes only on a floor crossing", (window) => {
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
  it("pauses new 5m entries", () => {
    for (const price of [0.25, 0.26, 0.3]) expect(paperAutoTick([], [round(price, "5m")], at, true, money).plays).toHaveLength(0);
  });
  it("holds a 15m play to the close: no target, floor or loss stop, and one entry per round", () => {
    const p = fifteen();
    expect(p).toMatchObject({ profile: "hold-btc-v11", protection: "hold-v1" });
    expect(p.stopLeftMs).toBeUndefined();
    let next = paperStep(p, 0.6, at + 10_000); // +100%
    next = paperStep(next, 0.35, at + 20_000); // would have crossed the old floor
    next = paperStep(next, 0.1, at + 400_000); // −67% inside the old late-stop window
    next = paperStep(next, 0.05, at + 590_000);
    expect(next.done).toBeUndefined();
    expect(next.shielded).toBe(false);
    expect(next.events.some((e) => e.kind === "pause")).toBe(false);
    expect(paperAutoTick([next], [round(0.7)], at + 300_000, true, money).plays).toHaveLength(1);
  });
  it("settles a held 15m play from the last reading: above 50% pays $1 a contract, otherwise $0", () => {
    const p = fifteen();
    const won = paperStep(paperStep(p, 0.62, at + 590_000), null, at + 600_000);
    expect(won.done).toEqual({ kind: "ended", valueMicro: p.contractsMicro, at: at + 600_000 });
    expect(p.contractsMicro).toBe("16666666");
    const lost = paperStep(paperStep(p, 0.49, at + 590_000), null, at + 600_000);
    expect(lost.done).toMatchObject({ kind: "ended", valueMicro: "0" });
    const tick = paperAutoTick([paperStep(p, 0.62, at + 590_000)], null, at + 600_000, true, money);
    expect(tick.saves).toEqual([{ play: tick.plays[0], final: true }]);
    expect(paperAutoTick(tick.plays, [round(0.7)], at + 601_000, true, money).plays).toHaveLength(1);
  });
  it("keeps the floor and the immediate loss stop in 4h", () => {
    const p = paperAutoTick([], [round(0.3, "4h")], at, true, money).plays[0]!;
    expect(p.protection).toBe("swing-floor-v1");
    expect(p.stopLeftMs).toBeUndefined();
    expect(paperStep(p, 0.18, at + 10_000).done?.kind).toBe("stop");
  });
  it("keeps the published v10 execution on its own rules", () => {
    const five = paperAutoTickV10([], [round(0.25, "5m")], at, true, money).plays[0]!;
    expect(five).toMatchObject({ profile: "swing-btc-v10", takeBps: 15_000 });
    expect(paperStep(five, 0.375, at + 10_000).done?.kind).toBe("take");
    const p = paperAutoTickV10([], [round(0.3)], at, true, money).plays[0]!;
    expect(p).toMatchObject({ protection: "swing-floor-v1", stopLeftMs: 240_000 });
    expect(paperAutoTickV10([p], [round(0.18)], at + 359_999, true, money).plays[0]?.done).toBeUndefined();
    expect(paperAutoTickV10([p], [round(0.18)], at + 360_000, true, money).plays[0]?.done?.kind).toBe("stop");
  });
  it("preserves an already-open v10 play through serialization and current automatic ticks", () => {
    const previous = paperAutoTickV10([], [round(0.3)], at, true, money).plays[0]!;
    const tick = paperAutoTick(JSON.parse(JSON.stringify([previous])) as PaperPlay[], [round(0.18)], at + 360_000, true, money);
    expect(tick.plays[0]?.done?.kind).toBe("stop");
    expect(tick.saves[0]?.play.profile).toBe("swing-btc-v10");
    expect(tick.plays).toHaveLength(1);
  });
  it("lets the published v10 execution follow a held play without selling it", () => {
    const held = paperAutoTickV10([fifteen()], [round(0.1)], at + 400_000, true, money).plays;
    expect(held).toHaveLength(1);
    expect(held[0]?.done).toBeUndefined();
  });
  it.each(["4h"] as const)("reenters %s only after a net-positive protected close, opposite side and 60 seconds, at most three times", (window) => {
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
  it("does not change a previously opened fixed-target position", () => {
    const { protection: _protection, ...old } = fifteen();
    const legacy = { ...old, profile: "swing-btc-v7" };
    expect(paperStep(legacy, 0.43, at + 10_000).done?.kind).toBe("take");
  });
});
