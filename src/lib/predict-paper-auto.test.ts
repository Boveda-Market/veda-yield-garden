import { describe, expect, it } from "vitest";
import { PAPER_AUTO, paperAutoEntry, paperAutoTick } from "@/lib/predict-paper-auto";
import type { LiveRound } from "@/lib/predict";

const T0 = 1_800_000_000_000;
const round = (up: number, o: Partial<LiveRound> = {}): LiveRound => ({ eventId: "e", asset: "BTC", window: "15m", openTime: T0 / 1000, closeTime: T0 / 1000 + 900, marketId: "POLY-1", downMarketId: "POLY-2", upPrice: up, downPrice: Math.round((1 - up) * 1e4) / 1e4, volume: 0, ...o });

describe("prueba sin dinero automática", () => {
  it("enters only the losing side between 22% and 35%", () => {
    expect(paperAutoEntry(round(0.3), T0)).toBe("up");
    expect(paperAutoEntry(round(0.72), T0)).toBe("down");
    expect(paperAutoEntry(round(0.22), T0)).toBe("up");
    expect(paperAutoEntry(round(0.35), T0)).toBe("up");
    expect(paperAutoEntry(round(0.21), T0)).toBeNull();
    expect(paperAutoEntry(round(0.36), T0)).toBeNull();
    expect(paperAutoEntry(round(0.5), T0)).toBeNull();
  });
  it("plays Bitcoin in 5 and 15 minute rounds only, and never in the final stretch", () => {
    expect(paperAutoEntry(round(0.3, { window: "5m", closeTime: T0 / 1000 + 300 }), T0)).toBe("up");
    expect(paperAutoEntry(round(0.3, { asset: "ETH" }), T0)).toBeNull();
    expect(paperAutoEntry(round(0.3, { window: "4h", closeTime: T0 / 1000 + 14400 }), T0)).toBeNull();
    expect(paperAutoEntry(round(0.3), T0 + 900_000 - 130_000)).toBeNull();
    expect(paperAutoEntry(round(0.3, { window: "5m", closeTime: T0 / 1000 + 300 }), T0 + 300_000 - 40_000)).toBeNull();
  });
  it("opens one $5 test per round, only while switched on and with odds available", () => {
    expect(paperAutoTick([], [round(0.3)], T0, false).plays).toHaveLength(0);
    expect(paperAutoTick([], null, T0, true).plays).toHaveLength(0);
    const first = paperAutoTick([], [round(0.3)], T0, true);
    expect(first.changed).toBe(true);
    expect(first.plays).toHaveLength(1);
    expect(first.plays[0]).toMatchObject({ id: "auto:POLY-1:up", side: "up", costMicro: PAPER_AUTO.costMicro.toString(), entryPrice: 0.3 });
    const again = paperAutoTick(first.plays, [round(0.3)], T0 + 10_000, true);
    expect(again.plays).toHaveLength(1);
    expect(again.saves).toHaveLength(0);
  });
  it("cashes out at +30%, does not re-enter that round and saves the full record when the round ends", () => {
    const open = paperAutoTick([], [round(0.3)], T0, true).plays;
    const hit = paperAutoTick(open, [round(0.4)], T0 + 20_000, true);
    expect(hit.changed).toBe(true);
    expect(hit.saves).toHaveLength(1);
    expect(hit.saves[0]!.final).toBe(false);
    expect(hit.saves[0]!.play.done).toMatchObject({ kind: "take" });
    expect(BigInt(hit.saves[0]!.play.done!.valueMicro) - PAPER_AUTO.costMicro).toBe(1_666_666n);
    // Back in range on the same round: still a single play.
    const back = paperAutoTick(hit.plays, [round(0.3)], T0 + 40_000, true);
    expect(back.plays).toHaveLength(1);
    expect(back.saves).toHaveLength(0);
    const end = paperAutoTick(back.plays, [], T0 + 901_000, true);
    expect(end.saves).toEqual([{ play: end.plays[0], final: true }]);
    expect(end.plays[0]!.done).toMatchObject({ kind: "take" });
  });
  it("cuts at −35% with the observed value, and ends without a close when no rule triggered", () => {
    const open = paperAutoTick([], [round(0.3)], T0, true).plays;
    const cut = paperAutoTick(open, [round(0.15)], T0 + 20_000, true);
    expect(cut.saves[0]!.play.done).toMatchObject({ kind: "stop", valueMicro: "2499999" });
    const idle = paperAutoTick(open, null, T0 + 901_000, true);
    expect(idle.saves).toHaveLength(1);
    expect(idle.saves[0]).toMatchObject({ final: true, play: { done: { kind: "ended" } } });
  });
});
