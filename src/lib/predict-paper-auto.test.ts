import { describe, expect, it } from "vitest";
import { PAPER_AUTO, paperAutoEntry, paperAutoTick } from "@/lib/predict-paper-auto";
import { paperSavePlay } from "@/lib/predict-paper-save";
import { paperAutoTick as v1Tick } from "@/lib/predict-paper-auto-v1";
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
  it("opens one $5 test at a time per round, only while switched on and with odds available", () => {
    expect(paperAutoTick([], [round(0.3)], T0, false).plays).toHaveLength(0);
    expect(paperAutoTick([], null, T0, true).plays).toHaveLength(0);
    const first = paperAutoTick([], [round(0.3)], T0, true);
    expect(first.changed).toBe(true);
    expect(first.plays).toHaveLength(1);
    expect(first.plays[0]).toMatchObject({ id: "auto:POLY-1:up:1", side: "up", costMicro: PAPER_AUTO.costMicro.toString(), entryPrice: 0.3 });
    const again = paperAutoTick(first.plays, [round(0.3)], T0 + 10_000, true);
    expect(again.plays).toHaveLength(1);
    expect(again.saves).toHaveLength(0);
  });
  it("cashes out at +30%, re-enters on a later eligible observation and saves each full record at round end", () => {
    const open = paperAutoTick([], [round(0.3)], T0, true).plays;
    const hit = paperAutoTick(open, [round(0.4)], T0 + 20_000, true);
    expect(hit.changed).toBe(true);
    expect(hit.saves).toHaveLength(1);
    expect(hit.saves[0]!.final).toBe(false);
    expect(hit.saves[0]!.play.done).toMatchObject({ kind: "take" });
    expect(BigInt(hit.saves[0]!.play.done!.valueMicro) - PAPER_AUTO.costMicro).toBe(1_666_666n);
    // Back in range on the same round: a new independently stored test.
    const back = paperAutoTick(hit.plays, [round(0.3)], T0 + 40_000, true);
    expect(back.plays).toHaveLength(2);
    expect(back.plays[1]).toMatchObject({ id: "auto:POLY-1:up:2", costMicro: "5000000", armedAt: T0 + 40_000 });
    expect(back.saves).toHaveLength(0);
    const end = paperAutoTick(back.plays, [], T0 + 901_000, true);
    expect(end.saves).toHaveLength(2);
    expect(end.saves.every((s) => s.final)).toBe(true);
    expect(new Set(end.saves.map((s) => paperSavePlay(s.play)?.id)).size).toBe(2);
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
  it("waits until the next observation after a close, keeps one open per round and preserves all PnL", () => {
    // Entry at 22%, then +36% at 30%: close is still in the entry band, but cannot re-enter on that sample.
    const first = paperAutoTick([], [round(0.22)], T0, true);
    const close = paperAutoTick(first.plays, [round(0.3)], T0 + 10_000, true);
    expect(close.plays).toHaveLength(1);
    expect(close.plays[0]!.done!.kind).toBe("take");
    expect(paperAutoTick(close.plays, [round(0.3)], T0 + 19_999, true).plays).toHaveLength(1);
    const second = paperAutoTick(close.plays, [round(0.3)], T0 + 20_000, true);
    expect(second.plays).toHaveLength(2);
    expect(paperAutoTick(second.plays, [round(0.3)], T0 + 30_000, true).plays).toHaveLength(2);
    const loss = paperAutoTick(second.plays, [round(0.15)], T0 + 40_000, true);
    expect(loss.plays[1]!.done!.kind).toBe("stop");
    const third = paperAutoTick(loss.plays, [round(0.3)], T0 + 50_000, true);
    expect(third.plays[2]).toMatchObject({ id: "auto:POLY-1:up:3", costMicro: "5000000" });
    const pnl = third.plays.filter((p) => p.done).reduce((v, p) => v + BigInt(p.done!.valueMicro) - BigInt(p.costMicro), 0n);
    // Integer contracts are truncated on each entry, then each sale is truncated independently.
    expect(pnl).toBe((5_000_000n * 1_000_000n / 220_000n) * 300_000n / 1_000_000n - 5_000_000n + (5_000_000n * 1_000_000n / 300_000n) * 150_000n / 1_000_000n - 5_000_000n);
    // Serialization between server steps preserves numbering and the open-test gate.
    expect(paperAutoTick(JSON.parse(JSON.stringify(third.plays)), [round(0.3)], T0 + 60_000, true).plays).toHaveLength(3);
  });
  it("supports legacy saved entries, a new losing side, and blocks re-entry while off or near the end", () => {
    const legacy = v1Tick([], [round(0.3)], T0, true).plays;
    expect(legacy[0]!.id).toBe("auto:POLY-1:up");
    const closed = paperAutoTick(legacy, [round(0.72)], T0 + 20_000, true);
    expect(closed.plays).toHaveLength(1);
    expect(paperAutoTick(closed.plays, [round(0.72)], T0 + 30_000, true).plays[1]).toMatchObject({ id: "auto:POLY-1:down:2", side: "down" });
    expect(paperAutoTick(closed.plays, [round(0.3)], T0 + 30_000, false).plays).toHaveLength(1);
    expect(paperAutoTick(closed.plays, null, T0 + 30_000, true).plays).toHaveLength(1);
    expect(paperAutoTick(closed.plays, [round(0.3)], T0 + 800_000, true).plays).toHaveLength(1);
    expect(v1Tick(closed.plays, [round(0.3)], T0 + 30_000, true).plays).toHaveLength(1);
  });

});
