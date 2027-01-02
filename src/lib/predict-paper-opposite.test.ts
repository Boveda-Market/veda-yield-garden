import { describe, expect, it } from "vitest";
import { PAPER_OPPOSITE_PROFILE, PAPER_AUTO_ENTRY_MICRO, paperAutoTick as filteredTick } from "./predict-paper-auto";
import { paperAutoTick as publishedTick } from "./predict-paper-auto-v18";
import { paperStep, type PaperPlay } from "./predict-paper";
import type { LiveRound } from "./predict";

const paperAutoTick: typeof filteredTick = (plays, rounds, now, enabled, budget) => filteredTick(plays, rounds, now, enabled, budget,
  new Map((rounds ?? []).map((r) => [r.marketId, [[r.openTime, 6000, 4000], [r.openTime + 1, 4000, 6000]] as [number, number, number][]])),
  new Map((rounds ?? []).map((r) => { const side = (r.upPrice ?? 1) < (r.downPrice ?? 1) ? "up" as const : "down" as const; return [r.marketId, { last3: side, flow: side, trend60: null }]; })));
const at = 1_800_000_000_000, budget = 100_000_000n;
const round = (up = 0.34): LiveRound => ({ marketId: "reentry", downMarketId: "down", eventId: "event", asset: "BTC", window: "15m", openTime: at / 1000 - 300, closeTime: at / 1000 + 600, upPrice: up, downPrice: 1 - up, volume: 0 });
function closed(): PaperPlay {
  const first = paperAutoTick([], [round()], at, true, budget).plays[0]!;
  return { ...first, done: { kind: "trail", valueMicro: "6500000", at: at + 20_000 } };
}
describe("one opposite-side reentry after a 15m trailing close", () => {
  it("opens once at the 60% boundary, keeps the first profile, and holds the separate $5 attempt to expiry", () => {
    const first = closed();
    const tick = paperAutoTick([first], [round(0.4)], at + 80_000, true, budget);
    expect(tick.plays).toHaveLength(2);
    expect(tick.plays[0]?.profile).toBe("high-floor-btc-v18");
    const second = tick.plays[1]!;
    expect(second).toMatchObject({ side: "down", costMicro: "5000000", entryPrice: 0.6, profile: PAPER_OPPOSITE_PROFILE, protection: "hold-v1", id: "auto:reentry:down:2" });
    const high = paperStep(second, 0.95, at + 100_000);
    const low = paperStep(high, 0.1, at + 200_000);
    expect(low.done).toBeUndefined();
    expect(low.shielded).toBe(false);
    const end = paperStep(paperStep(low, 0.6, at + 590_000), null, at + 600_000);
    expect(end.done).toMatchObject({ kind: "ended", valueMicro: second.contractsMicro });
    const finished = { ...second, done: { kind: "trail" as const, valueMicro: "8000000", at: at + 100_000 } };
    expect(paperAutoTick([first, finished], [round(0.7)], at + 200_000, true, budget).plays).toHaveLength(2);
  });
  it("never reenters below 60%, from 65% up, or on the original side", () => {
    for (const up of [0.3501, 0.4]) expect(paperAutoTick([closed()], [round(up)], at + 80_000, true, budget).plays).toHaveLength(2); // 64.99%, 60%
    for (const up of [0.35, 0.31, 0.4001, 0.55, 0.7, 0.3, 0.25, 0.14, 0.06]) expect(paperAutoTick([closed()], [round(up)], at + 80_000, true, budget).plays).toHaveLength(1);
  });
  it("requires 60 seconds after the trail, more than a minute left and a current quote", () => {
    expect(paperAutoTick([closed()], [round(0.4)], at + 79_999, true, budget).plays).toHaveLength(1);
    expect(paperAutoTick([closed()], [round(0.4)], at + 80_000, true, budget).plays).toHaveLength(2);
    expect(paperAutoTick([closed()], [round(0.4)], at + 540_000, true, budget).plays).toHaveLength(1);
    expect(paperAutoTick([closed()], [round(0.4)], at + 539_999, true, budget).plays).toHaveLength(2);
    expect(paperAutoTick([closed()], null, at + 80_000, true, budget).plays).toHaveLength(1);
  });
  it("requires stake plus the estimated fee and a positive maximum net prize", () => {
    expect(paperAutoTick([closed()], [round(0.4)], at + 80_000, true, PAPER_AUTO_ENTRY_MICRO - 1n).plays).toHaveLength(1);
    expect(paperAutoTick([closed()], [round(0.4)], at + 80_000, true, PAPER_AUTO_ENTRY_MICRO).plays).toHaveLength(2);
    expect(paperAutoTick([closed()], [round(0.04)], at + 80_000, true, budget).plays).toHaveLength(1); // 96%: even winning loses net
    expect(paperAutoTick([closed()], [round(0.4)], at + 80_000, false, budget).plays).toHaveLength(1);
  });
  it("does not turn losses, targets or expiry into a reentry trigger", () => {
    for (const kind of ["stop", "take", "ended"] as const) {
      const first = closed();
      expect(paperAutoTick([{ ...first, done: { ...first.done!, kind } }], [round(0.4)], at + 80_000, true, budget).plays).toHaveLength(1);
    }
  });
  it("keeps v18's 55% reentry separate and does not extend old v13 rounds", () => {
    const old = publishedTick([], [round()], at, true, budget).plays[0]!;
    expect(old.oppositeReentry).toBe(true);
    const done = { ...old, done: { kind: "trail" as const, valueMicro: "8000000", at: at + 20_000 } };
    expect(paperAutoTick([done], [round(0.45)], at + 80_000, true, budget).plays).toHaveLength(1);
    expect(publishedTick([done], [round(0.45)], at + 80_000, true, budget).plays).toHaveLength(2);
    const saved = JSON.parse(JSON.stringify(closed())) as PaperPlay;
    expect(paperAutoTick([saved], [round(0.4)], at + 80_000, true, budget).plays[1]?.profile).toBe(PAPER_OPPOSITE_PROFILE);
  });
});

it("keeps the v17 reentry ceiling and profile on an already-open initial play", () => {
  const old = { ...closed(), profile: "high-floor-btc-v17" };
  const result = paperAutoTick([old], [round(0.31)], at + 80_000, true, budget);
  expect(result.plays[1]).toMatchObject({ profile: "opposite-trail-15m-v4", entryPrice: 0.69 });
  expect(paperAutoTick([closed()], [round(0.31)], at + 80_000, true, budget).plays).toHaveLength(1);
});
