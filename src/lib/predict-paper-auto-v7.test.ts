import { describe, expect, it } from "vitest";
import { PAPER_AUTO, PAPER_AUTO_ENTRY_MICRO, paperAutoBudget, paperAutoEntry, paperAutoTick, paperAutoWindowNet } from "@/lib/predict-paper-auto-v7";
import { paperSavePlay } from "@/lib/predict-paper-save";
import type { LiveRound } from "@/lib/predict";

const T0 = 1_800_000_000_000, MIN = 60_000;
/** Entry moment used by most cases: 5 minutes into the round, 10 minutes left. */
const T = T0 + 5 * MIN;
const PLENTY = 100_000_000n;
const five = (up: number, o: Partial<LiveRound> = {}): LiveRound => round(up, { window: "5m", closeTime: T0 / 1000 + 300, ...o });
const round = (up: number, o: Partial<LiveRound> = {}): LiveRound => ({ eventId: "e", asset: "BTC", window: "15m", openTime: T0 / 1000, closeTime: T0 / 1000 + 900, marketId: "POLY-1", downMarketId: "POLY-2", upPrice: up, downPrice: Math.round((1 - up) * 1e4) / 1e4, volume: 0, ...o });

describe("prueba sin dinero automática", () => {
  it("enters only the losing side between 28% and 35%", () => {
    expect(paperAutoEntry(round(0.3), T)).toBe("up");
    expect(paperAutoEntry(round(0.72), T)).toBe("down");
    expect(paperAutoEntry(round(0.28), T)).toBe("up");
    expect(paperAutoEntry(round(0.35), T)).toBe("up");
    expect(paperAutoEntry(round(0.27), T)).toBeNull();
    expect(paperAutoEntry(round(0.36), T)).toBeNull();
    expect(paperAutoEntry(round(0.5), T)).toBeNull();
  });
  it("plays Bitcoin only: 15 minute rounds with 4 to 12 minutes left, never ETH or SOL; 4 hour entries use their own window", () => {
    for (const asset of ["ETH", "SOL"] as const) {
      expect(paperAutoEntry(round(0.3, { asset }), T)).toBeNull();
      expect(paperAutoEntry(five(0.28, { asset }), T0 + 2 * MIN)).toBeNull();
    }
    expect(paperAutoEntry(round(0.3, { window: "4h", closeTime: T0 / 1000 + 14400 }), T)).toBeNull();
    // 15 and 12:01 minutes left: too early. 12:00 and 4:00: inside. 3:59: too late.
    expect(paperAutoEntry(round(0.3), T0)).toBeNull();
    expect(paperAutoEntry(round(0.3), T0 + 3 * MIN - 1000)).toBeNull();
    expect(paperAutoEntry(round(0.3), T0 + 3 * MIN)).toBe("up");
    expect(paperAutoEntry(round(0.3), T0 + 11 * MIN)).toBe("up");
    expect(paperAutoEntry(round(0.3), T0 + 11 * MIN + 1000)).toBeNull();
  });
  it("enters 5 minute rounds only between 25% and 31%, with 2 to 4 minutes left", () => {
    const at = T0 + 2 * MIN;
    expect(paperAutoEntry(five(0.24), at)).toBeNull();
    expect(paperAutoEntry(five(0.25), at)).toBe("up");
    expect(paperAutoEntry(five(0.31), at)).toBe("up");
    expect(paperAutoEntry(five(0.72), at)).toBe("down");
    expect(paperAutoEntry(five(0.32), at)).toBeNull();
    // 5:00 and 4:01 left: too early. 4:00 and 2:00: inside. 1:59: too late.
    expect(paperAutoEntry(five(0.28), T0)).toBeNull();
    expect(paperAutoEntry(five(0.28), T0 + MIN - 1000)).toBeNull();
    expect(paperAutoEntry(five(0.28), T0 + MIN)).toBe("up");
    expect(paperAutoEntry(five(0.28), T0 + 3 * MIN)).toBe("up");
    expect(paperAutoEntry(five(0.28), T0 + 3 * MIN + 1000)).toBeNull();
  });
  it("opens one $5 test per round, only while switched on and with odds available", () => {
    expect(paperAutoTick([], [round(0.3)], T, false, PLENTY).plays).toHaveLength(0);
    expect(paperAutoTick([], null, T, true, PLENTY).plays).toHaveLength(0);
    const first = paperAutoTick([], [round(0.3)], T, true, PLENTY);
    expect(first.changed).toBe(true);
    expect(first.plays).toHaveLength(1);
    expect(first.plays[0]).toMatchObject({ id: "auto:POLY-1:up:1", side: "up", costMicro: "5000000", entryPrice: 0.3, takeBps: 14_000, profile: PAPER_AUTO.profile });
    const again = paperAutoTick(first.plays, [round(0.3)], T + 10_000, true, PLENTY);
    expect(again.plays).toHaveLength(1);
    expect(again.saves).toHaveLength(0);
  });
  it("cashes out at +40%, not at +30%, never re-enters the same round and saves the full record at round end", () => {
    const open = paperAutoTick([], [round(0.3)], T, true, PLENTY).plays;
    // +33%: the manual profile would close here, the automatic one keeps going.
    const near = paperAutoTick(open, [round(0.4)], T + 20_000, true, PLENTY);
    expect(near.saves).toHaveLength(0);
    expect(near.plays[0]!.done).toBeUndefined();
    const hit = paperAutoTick(near.plays, [round(0.43)], T + 30_000, true, PLENTY);
    expect(hit.saves).toHaveLength(1);
    expect(hit.saves[0]!.final).toBe(false);
    expect(hit.saves[0]!.play.done).toMatchObject({ kind: "take" });
    expect(BigInt(hit.saves[0]!.play.done!.valueMicro) - PAPER_AUTO.costMicro).toBe(2_166_666n);
    // Back in range on the same round, well after the close: still a single entry.
    const back = paperAutoTick(hit.plays, [round(0.3)], T + 60_000, true, PLENTY);
    expect(back.plays).toHaveLength(1);
    // The next round is a new entry.
    const next = round(0.3, { marketId: "POLY-3", openTime: T0 / 1000 + 900, closeTime: T0 / 1000 + 1800 });
    expect(paperAutoTick(back.plays, [next], T + 900_000, true, PLENTY).plays.map((p) => p.id)).toContain("auto:POLY-3:up:1");
    const end = paperAutoTick(back.plays, [], T0 + 901_000, true, PLENTY);
    expect(end.saves).toHaveLength(1);
    expect(end.saves[0]!.final).toBe(true);
    expect(paperSavePlay(end.saves[0]!.play)?.id).toBe("auto:POLY-1:up:1");
    expect(end.plays[0]!.done).toMatchObject({ kind: "take" });
  });
  it("cuts at −35% with the observed value, and ends without a close when no rule triggered", () => {
    const open = paperAutoTick([], [round(0.3)], T, true, PLENTY).plays;
    const cut = paperAutoTick(open, [round(0.15)], T + 20_000, true, PLENTY);
    expect(cut.saves[0]!.play.done).toMatchObject({ kind: "stop", valueMicro: "2499999" });
    const idle = paperAutoTick(open, null, T0 + 901_000, true, PLENTY);
    expect(idle.saves).toHaveLength(1);
    expect(idle.saves[0]).toMatchObject({ final: true, play: { done: { kind: "ended" } } });
  });
  it("keeps tests opened by an earlier profile on their own +40% target and does not add an entry to their round", () => {
    const legacy = paperAutoTick([], [round(0.3)], T, true, PLENTY).plays.map((p) => ({ ...p, profile: "swing15-v3" }));
    expect(legacy[0]!.takeBps).toBe(14_000);
    const closed = paperAutoTick(legacy, [round(0.43)], T + 20_000, true, PLENTY);
    expect(closed.plays).toHaveLength(1);
    expect(closed.plays[0]!.done).toMatchObject({ kind: "take" });
    expect(paperAutoTick(closed.plays, [round(0.3)], T + 60_000, true, PLENTY).plays).toHaveLength(1);
  });
  it("opens one $5 play in each Bitcoin round length from the shared budget, cashing out 5 minutes at +50% and 15 minutes at +40%", () => {
    // 7 minutes in: 8 minutes left in the 15 minute round, 3 in the 5 minute round that opened at minute 5.
    const now = T0 + 7 * MIN;
    const short = (up: number) => five(up, { marketId: "POLY-5", downMarketId: "POLY-6", openTime: T0 / 1000 + 300, closeTime: T0 / 1000 + 600 });
    const others = (["ETH", "SOL"] as const).map((asset) => round(0.3, { asset, marketId: `POLY-${asset}`, downMarketId: `POLY-${asset}-DOWN` }));
    const first = paperAutoTick([], [round(0.3), short(0.3), ...others], now, true, PLENTY);
    expect(first.plays.map((p) => [p.asset, p.window, p.takeBps])).toEqual([["BTC", "15m", 14_000], ["BTC", "5m", 15_000]]);
    expect(first.plays.every((p) => p.costMicro === "5000000" && p.profile === PAPER_AUTO.profile)).toBe(true);
    expect(paperAutoBudget(PLENTY, { plays: 0, sales: 0, pnlMicro: 0n }, 2).availableMicro).toBe(89_530_000n);
    expect(paperAutoTick([], [round(0.3), short(0.3)], now, true, PAPER_AUTO_ENTRY_MICRO).plays).toHaveLength(1);
    // +43%: only the 15 minute test cashes out.
    const mid = paperAutoTick(first.plays, [round(0.43), short(0.43)], now + 20_000, true, PLENTY);
    expect(mid.saves.map((s) => s.play.window)).toEqual(["15m"]);
    // +53%: now the 5 minute test does too.
    const top = paperAutoTick(mid.plays, [round(0.43), short(0.46)], now + 30_000, true, PLENTY);
    expect(top.saves.map((s) => [s.play.window, s.play.done?.kind])).toEqual([["5m", "take"]]);
    expect(paperSavePlay(top.saves[0]!.play)?.asset).toBe("BTC");
    // Back in range: neither round is entered again.
    expect(paperAutoTick(top.plays, [round(0.3), short(0.3)], now + 40_000, true, PLENTY).plays).toHaveLength(2);
  });
  it("reports the net result of each round length after its estimated costs", () => {
    // 5 min: 4 plays, 3 sold, +$3.00 → 7 fee sides ($1.645). 15 min: no plays yet.
    expect(paperAutoWindowNet([{ window: "5m", plays: 4, sales: 3, pnlMicro: 3_000_000n }])).toEqual([
      { window: "5m", plays: 4, netMicro: 1_355_000n }, { window: "15m", plays: 0, netMicro: 0n }, { window: "4h", plays: 0, netMicro: 0n },
    ]);
  });
  it("charges $0.235 on entry and again on a sale, and counts a round that simply ended with its entry cost only", () => {
    // $100, 10 plays of which 8 sold, plays lost $20 in total: 18 fee sides = $4.23.
    const b = paperAutoBudget(100_000_000n, { plays: 10, sales: 8, pnlMicro: -20_000_000n }, 0);
    expect(b.feesMicro).toBe(4_230_000n);
    expect(b.balanceMicro).toBe(75_770_000n);
    expect(b.exhausted).toBe(false);
    // An open test keeps its stake and entry cost set aside.
    expect(paperAutoBudget(100_000_000n, { plays: 0, sales: 0, pnlMicro: 0n }, 1).availableMicro).toBe(94_765_000n);
  });
  it("stops opening when the budget cannot cover a $5 play and its entry cost, and reports it as used up", () => {
    expect(PAPER_AUTO_ENTRY_MICRO).toBe(5_235_000n);
    expect(paperAutoTick([], [round(0.3)], T, true, 5_234_999n).plays).toHaveLength(0);
    expect(paperAutoTick([], [round(0.3)], T, true, 5_235_000n).plays).toHaveLength(1);
    // Two eligible rounds, money for one.
    const other = round(0.3, { marketId: "POLY-7" });
    expect(paperAutoTick([], [round(0.3), other], T, true, 6_000_000n).plays).toHaveLength(1);
    expect(paperAutoBudget(100_000_000n, { plays: 20, sales: 20, pnlMicro: -85_500_000n }, 0)).toMatchObject({ balanceMicro: 5_100_000n, exhausted: true });
    expect(paperAutoBudget(100_000_000n, { plays: 20, sales: 20, pnlMicro: -85_300_000n }, 0).exhausted).toBe(false);
    // Not used up while a test is still open: its result can bring the balance back.
    expect(paperAutoBudget(10_000_000n, { plays: 1, sales: 1, pnlMicro: -1_750_000n }, 1).exhausted).toBe(false);
    // Tests already open keep being watched after the money runs out.
    const open = paperAutoTick([], [round(0.3)], T, true, PLENTY).plays;
    expect(paperAutoTick(open, [round(0.43)], T + 20_000, true, 0n).saves[0]!.play.done).toMatchObject({ kind: "take" });
  });
  it.each(["15m", "4h"] as const)("allows at most three %s attempts, after a take, opposite side and 60s, including after reload", (window) => {
    const close = T + (window === "4h" ? 120 * MIN : 10 * MIN);
    const r = (up: number) => round(up, { window, closeTime: close / 1000 });
    let plays = paperAutoTick([], [r(0.3)], T, true, PLENTY).plays;
    expect(plays).toHaveLength(1);
    // Up becomes favourite: it takes profit but may not open the opposite side on this observation.
    let tick = paperAutoTick(plays, [r(0.7)], T + 10_000, true, PLENTY);
    expect(tick.plays).toHaveLength(1);
    expect(tick.saves[0]?.play.done?.kind).toBe("take");
    expect(paperAutoTick(tick.plays, [r(0.7)], T + 69_999, true, PLENTY).plays).toHaveLength(1);
    expect(paperAutoTick(tick.plays, [r(0.3)], T + 70_000, true, PLENTY).plays).toHaveLength(1);
    expect(paperAutoTick(tick.plays, [r(0.7)], T + 70_000, false, PLENTY).plays).toHaveLength(1);
    expect(paperAutoTick(tick.plays, [r(0.7)], T + 70_000, true, PAPER_AUTO_ENTRY_MICRO - 1n).plays).toHaveLength(1);
    // Persisted state, new block: second attempt is Down, with a distinct id.
    plays = JSON.parse(JSON.stringify(tick.plays));
    tick = paperAutoTick(plays, [r(0.7), r(0.7)], T + 70_000, true, PLENTY);
    expect(tick.plays.map((p) => p.id)).toEqual(["auto:POLY-1:up:1", "auto:POLY-1:down:2"]);
    tick = paperAutoTick(tick.plays, [r(0.3)], T + 80_000, true, PLENTY);
    expect(tick.plays[1]?.done?.kind).toBe("take");
    tick = paperAutoTick(tick.plays, [r(0.3)], T + 140_000, true, PLENTY);
    expect(tick.plays[2]?.id).toBe("auto:POLY-1:up:3");
    tick = paperAutoTick(tick.plays, [r(0.7)], T + 150_000, true, PLENTY);
    expect(tick.plays[2]?.done?.kind).toBe("take");
    expect(paperAutoTick(tick.plays, [r(0.7)], T + 210_000, true, PLENTY).plays).toHaveLength(3);
  });
  it("blocks reentry after loss, missing odds, earlier profiles or outside the remaining-time window", () => {
    const p = paperAutoTick([], [round(0.3)], T, true, PLENTY).plays[0]!;
    const taken = { ...p, done: { kind: "take" as const, valueMicro: "7000000", at: T + 10_000 } };
    for (const previous of [{ ...taken, done: { ...taken.done, kind: "stop" as const } }, { ...taken, profile: "swing-btc-v6" }, { ...taken, done: { ...taken.done, kind: "ended" as const } }]) {
      expect(paperAutoTick([previous], [round(0.7)], T + 70_000, true, PLENTY).plays).toHaveLength(1);
    }
    expect(paperAutoTick([taken], null, T + 70_000, true, PLENTY).plays).toHaveLength(1);
    expect(paperAutoTick([taken], [round(0.7)], T0 + 11 * MIN + 1, true, PLENTY).plays).toHaveLength(1);
  });
  it("never reenters five-minute rounds even after a take and an opposite-side opportunity", () => {
    const now = T0 + MIN;
    const first = paperAutoTick([], [five(0.28)], now, true, PLENTY);
    const hit = paperAutoTick(first.plays, [five(0.72)], now + 10_000, true, PLENTY);
    expect(hit.plays[0]?.done?.kind).toBe("take");
    expect(paperAutoTick(hit.plays, [five(0.72)], now + 70_000, true, PLENTY).plays).toHaveLength(1);
  });
  it("opens BTC four-hour tests only with 64–192 minutes left, 28%–35% entry and a +40% target", () => {
    const r = round(0.3, { window: "4h", closeTime: T0 / 1000 + 14400 });
    expect(paperAutoEntry(r, T0 + 48 * MIN - 1)).toBeNull();
    expect(paperAutoEntry(r, T0 + 48 * MIN)).toBe("up");
    expect(paperAutoEntry(r, T0 + 176 * MIN)).toBe("up");
    expect(paperAutoEntry(r, T0 + 176 * MIN + 1)).toBeNull();
    expect(paperAutoEntry({ ...r, upPrice: 0.27, downPrice: 0.73 }, T0 + 60 * MIN)).toBeNull();
    expect(paperAutoEntry({ ...r, upPrice: 0.36, downPrice: 0.64 }, T0 + 60 * MIN)).toBeNull();
    expect(paperAutoEntry({ ...r, asset: "ETH" }, T0 + 60 * MIN)).toBeNull();
    const first = paperAutoTick([], [r], T0 + 60 * MIN, true, PLENTY);
    expect(first.plays[0]).toMatchObject({ window: "4h", seconds: 14400, takeBps: 14000, costMicro: "5000000" });
    const hit = paperAutoTick(first.plays, [{ ...r, upPrice: 0.43, downPrice: 0.57 }], T0 + 61 * MIN, true, PLENTY);
    expect(hit.saves[0]?.play.done?.kind).toBe("take");
    expect(paperSavePlay(hit.saves[0]!.play)?.window).toBe("4h");
    const cut = paperAutoTick(first.plays, [{ ...r, upPrice: 0.19, downPrice: 0.81 }], T0 + 61 * MIN, false, 0n);
    expect(cut.saves[0]?.play.done?.kind).toBe("stop");
  });
  it("keeps recording four-hour odds after minute 17 and saves the full round within a bounded path", () => {
    const r = round(0.3, { window: "4h", closeTime: T0 / 1000 + 14400 });
    const at = T0 + 60 * MIN;
    let plays = paperAutoTick([], [r], at, true, PLENTY).plays;
    for (let s = 40; s <= 10400; s += 40) {
      plays = paperAutoTick(plays, [{ ...r, upPrice: 0.3 + (s % 80 ? 0.01 : 0), downPrice: 0.7 }], at + s * 1000, false, 0n).plays;
    }
    expect(plays[0]?.path?.at(-1)?.[0]).toBe(10400);
    expect(plays[0]!.path!.length).toBeLessThanOrEqual(400);
    const final = paperAutoTick(plays, [], r.closeTime * 1000, false, 0n);
    expect(final.saves[0]?.final).toBe(true);
    expect(paperSavePlay(final.saves[0]!.play)?.path.at(-1)?.[0]).toBe(10400);
  });
  it("deducts costs from four-hour net results, independently of the other durations", () => {
    expect(paperAutoWindowNet([{ window: "4h", plays: 2, sales: 2, pnlMicro: 2000000n }]).find((w) => w.window === "4h")).toEqual({ window: "4h", plays: 2, netMicro: 1060000n });
  });

});
