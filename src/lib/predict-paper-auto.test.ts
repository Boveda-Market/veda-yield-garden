import { describe, expect, it } from "vitest";
import { PAPER_AUTO, PAPER_AUTO_ENTRY_MICRO, paperAutoBudget, paperAutoEntry, paperAutoTick } from "@/lib/predict-paper-auto";
import { paperAutoTick as v3Tick } from "@/lib/predict-paper-auto-v3";
import { paperSavePlay } from "@/lib/predict-paper-save";
import type { LiveRound } from "@/lib/predict";

const T0 = 1_800_000_000_000, MIN = 60_000;
/** Entry moment used by most cases: 5 minutes into the round, 10 minutes left. */
const T = T0 + 5 * MIN;
const PLENTY = 100_000_000n;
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
  it("plays BTC, ETH and SOL in 15 minute rounds only, with 4 to 12 minutes left", () => {
    expect(paperAutoEntry(round(0.3, { window: "5m", closeTime: T0 / 1000 + 300 }), T0)).toBeNull();
    for (const asset of ["BTC", "ETH", "SOL"] as const) {
      expect(paperAutoEntry(round(0.3, { asset }), T)).toBe("up");
      expect(paperAutoEntry(round(0.3, { asset, window: "5m", closeTime: T0 / 1000 + 300 }), T0)).toBeNull();
    }
    expect(paperAutoEntry(round(0.3, { window: "4h", closeTime: T0 / 1000 + 14400 }), T)).toBeNull();
    // 15 and 12:01 minutes left: too early. 12:00 and 4:00: inside. 3:59: too late.
    expect(paperAutoEntry(round(0.3), T0)).toBeNull();
    expect(paperAutoEntry(round(0.3), T0 + 3 * MIN - 1000)).toBeNull();
    expect(paperAutoEntry(round(0.3), T0 + 3 * MIN)).toBe("up");
    expect(paperAutoEntry(round(0.3), T0 + 11 * MIN)).toBe("up");
    expect(paperAutoEntry(round(0.3), T0 + 11 * MIN + 1000)).toBeNull();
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
  it("keeps tests opened by the previous version on their own +40% target and does not add an entry to their round", () => {
    const legacy = v3Tick([], [round(0.3)], T, true, PLENTY).plays;
    expect(legacy[0]!.takeBps).toBe(14_000);
    expect(legacy[0]!.profile).toBe("swing15-v3");
    const closed = paperAutoTick(legacy, [round(0.43)], T + 20_000, true, PLENTY);
    expect(closed.plays).toHaveLength(1);
    expect(closed.plays[0]!.done).toMatchObject({ kind: "take" });
    expect(paperAutoTick(closed.plays, [round(0.3)], T + 60_000, true, PLENTY).plays).toHaveLength(1);
  });
  it("opens independent $5 plays for all three coins without exceeding their shared budget or re-entering a round", () => {
    const rounds = (["BTC", "ETH", "SOL"] as const).map((asset) => round(0.3, { asset, marketId: `POLY-${asset}`, downMarketId: `POLY-${asset}-DOWN` }));
    const first = paperAutoTick([], rounds, T, true, PLENTY);
    expect(first.plays.map((p) => p.asset)).toEqual(["BTC", "ETH", "SOL"]);
    expect(first.plays.every((p) => p.costMicro === "5000000" && p.profile === "swing15-v4")).toBe(true);
    expect(new Set(first.plays.map((p) => p.id)).size).toBe(3);
    expect(paperAutoBudget(PLENTY, { plays: 0, sales: 0, pnlMicro: 0n }, 3).availableMicro).toBe(84_295_000n);
    expect(paperAutoTick([], rounds, T, true, 2n * PAPER_AUTO_ENTRY_MICRO).plays).toHaveLength(2);
    const closed = paperAutoTick(first.plays, rounds.map((r) => ({ ...r, upPrice: 0.43, downPrice: 0.57 })), T + 20_000, true, PLENTY);
    expect(closed.saves.map((s) => s.play.asset)).toEqual(["BTC", "ETH", "SOL"]);
    expect(closed.saves.every((s) => paperSavePlay(s.play)?.asset === s.play.asset)).toBe(true);
    expect(paperAutoTick(closed.plays, rounds, T + 40_000, true, PLENTY).plays).toHaveLength(3);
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
});
