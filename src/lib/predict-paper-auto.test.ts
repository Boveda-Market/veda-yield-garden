import { describe, expect, it } from "vitest";
import { PAPER_AUTO, paperAutoBudget, paperAutoTick as filteredTick } from "./predict-paper-auto";
import { paperAutoTick as paperAutoTickV13 } from "./predict-paper-auto-v13";
import { paperAutoTick as paperAutoTickV18 } from "./predict-paper-auto-v18";
import { paperAutoTick as paperAutoTickV12, PAPER_AUTO as PAPER_AUTO_V12 } from "./predict-paper-auto-v12";
import { paperSwingFloor, paperHighFloor, paperOpen, paperStep, type PaperPlay } from "./predict-paper";
import type { LiveRound } from "./predict";

const paperAutoTick: typeof filteredTick = (plays, rounds, now, enabled, budget) => filteredTick(plays, rounds, now, enabled, budget,
  new Map((rounds ?? []).map((r) => [r.marketId, [[r.openTime, 6000, 4000], [r.openTime + 1, 4000, 6000]] as [number, number, number][]])),
  new Map((rounds ?? []).map((r) => { const side = (r.upPrice ?? 1) < (r.downPrice ?? 1) ? "up" as const : "down" as const; return [r.marketId, { last3: side, flow: side, trend60: null }]; })));
const at = 1_800_000_000_000, money = 100_000_000n;
const round = (price: number, window: LiveRound["window"] = "15m"): LiveRound => ({ marketId: "POLY-1", downMarketId: "POLY-2", eventId: "e", asset: "BTC", window, openTime: at / 1000 - 120, closeTime: at / 1000 + (window === "4h" ? 7200 : window === "15m" ? 600 : 180), upPrice: price, downPrice: 1 - price, volume: 0 });
const fifteen = (): PaperPlay => ({ ...paperOpen(round(0.3), "up", 5_000_000n, at)!, profile: "hold-btc-v11", protection: "hold-v1" });
describe("reglas de la prueba automática", () => {
  it("starts at +20% with a +10% floor and retains 80% of peak profit from +40%", () => {
    expect(paperSwingFloor(5_000_000n, 5_999_999n)).toBeNull();
    expect(paperSwingFloor(5_000_000n, 6_000_000n)).toBe(5_500_000n);
    expect(paperSwingFloor(5_000_000n, 6_999_999n)).toBe(5_500_000n);
    expect(paperSwingFloor(5_000_000n, 7_000_000n)).toBe(6_600_000n);
    expect(paperSwingFloor(5_000_000n, 9_000_000n)).toBe(8_200_000n); // +80% → +64%
  });
  it.each(["4h"] as const)("lets %s winners exceed former targets and freezes only on a floor crossing", (window) => {
    const p = paperAutoTickV18([], [round(0.3, window)], at, true, money).plays[0]!;
    expect(p.protection).toBe("high-floor-v1");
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
  it("tests 5m late ties only at 45.0%–45.9% with 1–2 minutes left, holding $5 to expiry", () => {
    for (const price of [0.4499, 0.46, 0.47, 0.48, 0.3]) expect(paperAutoTick([], [{ ...round(price, "5m"), closeTime: at / 1000 + 120 }], at, true, money).plays).toHaveLength(0);
    for (const price of [0.45, 0.455, 0.4599]) expect(paperAutoTick([], [{ ...round(price, "5m"), closeTime: at / 1000 + 120 }], at, true, money).plays).toHaveLength(1);
    expect(paperAutoTick([], [{ ...round(0.49, "5m"), closeTime: at / 1000 + 120 }], at, true, money).plays).toHaveLength(0);
    for (const left of [59, 121]) expect(paperAutoTick([], [{ ...round(0.45, "5m"), closeTime: at / 1000 + left }], at, true, money).plays).toHaveLength(0);
    for (const left of [60, 120]) expect(paperAutoTick([], [{ ...round(0.45, "5m"), closeTime: at / 1000 + left }], at, true, money).plays).toHaveLength(1);
    const p = paperAutoTick([], [{ ...round(0.45, "5m"), closeTime: at / 1000 + 120 }], at, true, money).plays[0]!;
    expect(p).toMatchObject({ profile: "late-tie-5m-v4", protection: "hold-v1", side: "up", entryPrice: 0.45, costMicro: "5000000" });
    expect(p.highFloorArmBps).toBeUndefined();
    expect(p.oppositeReentry).toBeUndefined();
    let next = paperStep(p, 0.8, at + 10_000);
    next = paperStep(next, 0.1, at + 20_000);
    expect(next.done).toBeUndefined();
    expect(paperStep(next, null, at + 120_000).done?.kind).toBe("ended");
    expect(paperAutoTick([p], [round(0.46, "5m")], at + 30_000, true, money).plays).toHaveLength(1);
  });
  it("deducts entry and exit costs for a floor sale, but only entry costs for estimated expiry", () => {
    const sale = paperAutoBudget(100_000_000n, { plays: 1, sales: 1, pnlMicro: 3_800_000n }, 0);
    expect(sale.feesMicro).toBe(470_000n);
    expect(sale.balanceMicro).toBe(103_330_000n); // $8.80 observed sale − $5 stake − $0.47 costs
    const expiry = paperAutoBudget(100_000_000n, { plays: 1, sales: 0, pnlMicro: 11_000_000n }, 0);
    expect(expiry.feesMicro).toBe(235_000n);
    expect(expiry.balanceMicro).toBe(110_765_000n); // $16 estimated prize − $5 stake − $0.235 entry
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
  it("keeps existing 4h plays running until +60%, retains 80% of peak profit, with no loss stop", () => {
    const p = paperAutoTickV18([], [round(0.3125, "4h")], at, true, money).plays[0]!;
    expect(p).toMatchObject({ profile: "high-floor-4h-v1", protection: "high-floor-v1", highFloorArmBps: 16_000, highFloorPauseMs: 120_000 });
    expect(p.costMicro).toBe("5000000");
    let next = paperStep(p, 0.1, at + 10_000);
    expect(next.done).toBeUndefined(); // no −35% stop
    next = paperStep(next, 0.375, at + 20_000); // +20%: no old +10% floor
    expect(next.shielded).toBe(false);
    next = paperStep(next, 0.499999, at + 30_000);
    expect(next.shielded).toBe(false);
    next = paperStep(next, 0.5, at + 40_000); // $8 → $7.40 floor
    expect(next.loggedFloorMicro).toBe("7400000");
    expect(next.done).toBeUndefined();
    next = paperStep(next, 0.625, at + 50_000); // $10 → $9 floor
    expect(next.loggedFloorMicro).toBe("9000000");
    next = paperStep(next, 0.575, at + 60_000); // $9.20: floor never lowers
    expect(next.loggedFloorMicro).toBe("9000000");
    expect(next.done).toBeUndefined();
    next = paperStep(next, 0.55, at + 70_000);
    expect(next.done).toMatchObject({ kind: "trail", valueMicro: "8800000" });
  });
  it("pauses new 4h sales for the final two minutes and estimates expiry, without changing 15m", () => {
    const p = paperAutoTickV18([], [round(0.3125, "4h")], at, true, money).plays[0]!;
    const high = paperStep(p, 0.625, at + 10_000);
    expect(paperStep(high, 0.55, at + 7_079_999).done?.kind).toBe("trail");
    const paused = paperStep(high, 0.55, at + 7_080_000);
    expect(paused.paused).toBe(true);
    expect(paused.done).toBeUndefined();
    expect(paperStep(paused, null, at + 7_200_000).done).toMatchObject({ kind: "ended", valueMicro: p.contractsMicro });
    const lost = paperStep(paperStep(high, 0.49, at + 7_190_000), null, at + 7_200_000);
    expect(lost.done).toMatchObject({ kind: "ended", valueMicro: "0" });
    const fifteen = paperAutoTick([], [round(0.35)], at, true, money).plays[0]!;
    expect(fifteen).toMatchObject({ profile: "high-floor-btc-v17", highFloorArmBps: 16_000 });
    expect(fifteen.highFloorPauseMs).toBeUndefined();
  });
  it("pauses new 4h entries while an existing 4h play keeps its own rules", () => {
    expect(paperAutoTick([], [round(0.3, "4h")], at, true, money).plays).toHaveLength(0);
    const old = paperAutoTickV18([], [round(0.3, "4h")], at, true, money).plays[0]!;
    expect(old.profile).toBe("high-floor-4h-v1");
    const next = paperAutoTick([old], [round(0.1, "4h")], at + 10_000, true, money);
    expect(next.plays).toHaveLength(1);
    expect(next.plays[0]?.done).toBeUndefined();
  });
  it("preserves published 4h swing floors and stops and never extends an older round", () => {
    const p = paperAutoTickV13([], [round(0.3125, "4h")], at, true, money).plays[0]!;
    expect(p).toMatchObject({ protection: "swing-floor-v1", profile: "high-floor-btc-v13" });
    expect(paperAutoTick([p], [round(0.1, "4h")], at + 10_000, true, money).plays[0]?.done?.kind).toBe("stop");
    const high = paperStep(p, 0.4, at + 10_000);
    expect(high.loggedFloorMicro).toBe("5500000");
    const closed = paperStep(high, 0.34375, at + 20_000);
    expect(closed.done?.kind).toBe("trail");
    const netPositive = { ...closed, done: { kind: "trail" as const, valueMicro: "8000000", at: at + 20_000 } };
    expect(paperAutoTick([netPositive], [round(0.7, "4h")], at + 80_000, true, money).plays).toHaveLength(1);
  });
  it("keeps published v12 executions and open plays at +70%, even after the new version loads", () => {
    const p = paperAutoTickV12([], [round(0.3125)], at, true, money).plays[0]!;
    expect(p).toMatchObject({ profile: "high-floor-btc-v12", protection: "high-floor-v1" });
    expect(PAPER_AUTO_V12.pollMs).toBe(10_000);
    expect(p.highFloorArmBps).toBeUndefined();
    const next = paperAutoTick(JSON.parse(JSON.stringify([p])) as PaperPlay[], [round(0.5)], at + 10_000, true, money);
    expect(next.plays[0]?.shielded).toBe(false); // +60% must not arm v12
    expect(next.plays).toHaveLength(1);
    const armed = paperStep(next.plays[0]!, 0.53125, at + 20_000);
    expect(armed.loggedFloorMicro).toBe("7800000");
  });
  it("accepts only 33%–36% with 4–10 minutes remaining, on BTC, with $5 and 5-second checks", () => {
    expect(PAPER_AUTO.pollMs).toBe(5_000);
    for (const price of [0.3299, 0.3601]) expect(paperAutoTick([], [round(price)], at, true, money).plays).toHaveLength(0);
    for (const price of [0.33, 0.36]) {
      const p = paperAutoTick([], [round(price)], at, true, money).plays[0]!;
      expect(p.costMicro).toBe("5000000");
      expect(p.highFloorArmBps).toBe(16_000);
    }
    for (const left of [239, 601]) expect(paperAutoTick([], [{ ...round(0.35), closeTime: at / 1000 + left }], at, true, money).plays).toHaveLength(0);
    for (const left of [240, 600]) expect(paperAutoTick([], [{ ...round(0.35), closeTime: at / 1000 + left }], at, true, money).plays).toHaveLength(1);
    expect(paperAutoTick([], [{ ...round(0.35), asset: "ETH" }], at, true, money).plays).toHaveLength(0);
    expect(paperHighFloor(5_000_000n, 7_999_999n, 16_000)).toBeNull();
    expect(paperHighFloor(5_000_000n, 8_000_000n, 16_000)).toBe(7_400_000n);
  });
  it("arms the new 15m floor at +60% gain, retains 80% of peak gain and has no stop or fixed target", () => {
    const p = paperAutoTick([], [round(0.35)], at, true, money).plays[0]!;
    expect(p).toMatchObject({ profile: "high-floor-btc-v17", protection: "high-floor-v1", highFloorArmBps: 16_000 });
    let next = paperStep(p, 0.1, at + 10_000); // loss never sells
    expect(next.done).toBeUndefined();
    next = paperStep(next, 0.559999, at + 20_000); // just below +60%
    expect(next.shielded).toBe(false);
    next = paperStep(next, 0.560001, at + 30_000); // just above $8; floor near $7.40
    expect(next.done).toBeUndefined();
    expect(next.loggedFloorMicro).toBe("7400011");
    expect(next.events.at(-1)).toMatchObject({ kind: "shield", floorMicro: "7400011" });
    next = paperStep(next, 0.7, at + 40_000); // $10; floor $9
    expect(next.done).toBeUndefined();
    expect(next.loggedFloorMicro).toBe("8999999");
    next = paperStep(next, 0.65, at + 50_000);
    expect(next.loggedFloorMicro).toBe("8999999");
    expect(next.done).toBeUndefined();
    next = paperStep(next, 0.616, at + 60_000); // crossed, freezes actual $8.80, not $9
    expect(next.done).toMatchObject({ kind: "trail", valueMicro: "8799999" });
    const tick = paperAutoTick([next], [round(0.7)], at + 120_000, true, money);
    expect(tick.plays).toHaveLength(1); // no 15m reentry
  });
  it("pauses new-profile sales in the last minute and estimates expiry if no sale occurred", () => {
    const p = paperAutoTick([], [round(0.35)], at, true, money).plays[0]!;
    const high = paperStep(p, 0.7, at + 10_000);
    expect(paperStep(high, 0.616, at + 539_999).done?.kind).toBe("trail");
    const paused = paperStep(high, 0.616, at + 540_000);
    expect(paused.done).toBeUndefined();
    expect(paused.paused).toBe(true);
    expect(paperStep(paused, null, at + 600_000).done).toMatchObject({ kind: "ended", valueMicro: p.contractsMicro });
    const lost = paperStep(paperStep(p, 0.49, at + 590_000), null, at + 600_000);
    expect(lost.done).toMatchObject({ kind: "ended", valueMicro: "0" });
    const won = paperStep(paperStep(p, 0.6, at + 590_000), null, at + 600_000);
    expect(won.done).toMatchObject({ kind: "ended", valueMicro: p.contractsMicro });
  });
  it.each(["4h"] as const)("reenters %s only after a net-positive protected close, opposite side and 60 seconds, at most three times", (window) => {
    let plays = paperAutoTickV18([], [round(0.3, window)], at, true, money).plays;
    // Peak and retreat: sell Up while it is still favourite.
    plays = paperAutoTickV18(plays, [round(0.9, window)], at + 10_000, true, money).plays;
    plays = paperAutoTickV18(plays, [round(0.7, window)], at + 20_000, true, money).plays;
    expect(plays[0]?.done?.kind).toBe("trail");
    expect(paperAutoTickV18(plays, [round(0.7, window)], at + 79_999, true, money).plays).toHaveLength(1);
    expect(paperAutoTickV18(plays, [round(0.3, window)], at + 80_000, true, money).plays).toHaveLength(1);
    plays = paperAutoTickV18(JSON.parse(JSON.stringify(plays)) as PaperPlay[], [round(0.7, window)], at + 80_000, true, money).plays;
    expect(plays[1]?.side).toBe("down");
    plays = paperAutoTickV18(plays, [round(0.1, window)], at + 90_000, true, money).plays;
    plays = paperAutoTickV18(plays, [round(0.3, window)], at + 100_000, true, money).plays;
    expect(plays[1]?.done?.kind).toBe("trail");
    plays = paperAutoTickV18(plays, [round(0.3, window)], at + 160_000, true, money).plays;
    expect(plays[2]?.side).toBe("up");
    const closed = plays.map((p) => ({ ...p, done: { kind: "trail" as const, valueMicro: "10000000", at: at + 170_000 } }));
    expect(paperAutoTickV18(closed, [round(0.7, window)], at + 230_000, true, money).plays).toHaveLength(3);
  });
  it("does not change a previously opened fixed-target position", () => {
    const { protection: _protection, ...old } = fifteen();
    const legacy = { ...old, profile: "swing-btc-v7" };
    expect(paperStep(legacy, 0.43, at + 10_000).done?.kind).toBe("take");
  });
});
