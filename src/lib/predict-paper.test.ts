import { describe, expect, it } from "vitest";
import { paperEligible, paperOpen, paperStep, paperValue, readPaper, readPaperTotal, resetPaperTotal, writePaper, type PaperPlay } from "@/lib/predict-paper";
import type { LiveRound } from "@/lib/predict";
import { paperSaveInput, paperSavePlay, paperSaveStage } from "@/lib/predict-paper-save";

const T0 = 1_800_000_000_000;
const round = (window: LiveRound["window"], up = 0.2): LiveRound => ({ eventId: "e", asset: "BTC", window, openTime: T0 / 1000, closeTime: T0 / 1000 + (window === "5m" ? 300 : window === "15m" ? 900 : 14_400), marketId: "POLY-1", downMarketId: "POLY-2", upPrice: up, downPrice: 1 - up, volume: 0 });
const open = (): PaperPlay => { const p = paperOpen(round("5m"), "up", 5_000_000n, T0); if (!p) throw new Error("no play"); return p; };
const kinds = (p: PaperPlay) => p.events.map((e) => e.kind);

describe("prueba sin dinero de Doble o Nada", () => {
  it("accumulates profit and loss only from simulated sales, once per close", () => {
    localStorage.clear();
    const wallet = "paper-total-test";
    const win = { ...open(), id: "win", done: { kind: "trail" as const, valueMicro: "6200000", at: T0 + 40_000 } };
    const loss = { ...open(), id: "loss", done: { kind: "stop" as const, valueMicro: "3250000", at: T0 + 40_000 } };
    const ended = { ...open(), id: "ended", done: { kind: "ended" as const, valueMicro: "9000000", at: T0 + 300_000 } };
    writePaper(wallet, () => [win, loss, ended, open()]);
    expect(readPaperTotal(wallet)).toBe("-550000");
    writePaper(wallet, (list) => [...list]);
    expect(readPaperTotal(wallet)).toBe("-550000");
    writePaper(wallet, () => []);
    expect(readPaperTotal(wallet)).toBe("-550000");
    expect(readPaperTotal("other-wallet")).toBe("0");
  });
  it("resets to zero without clearing logs or open tests, then counts only new closes", () => {
    localStorage.clear();
    const wallet = "paper-reset-test";
    const win = { ...open(), id: "old", done: { kind: "trail" as const, valueMicro: "6200000", at: T0 + 40_000 } };
    const active = { ...open(), id: "active" };
    localStorage.setItem(`boveda:predict-paper:${wallet}`, JSON.stringify([win, active]));
    expect(readPaperTotal(wallet)).toBe("1200000");
    resetPaperTotal(wallet);
    expect(readPaperTotal(wallet)).toBe("0");
    expect(readPaper(wallet)).toHaveLength(2);
    writePaper(wallet, (list) => list.map((p) => p.id === "active" ? { ...p, done: { kind: "stop", valueMicro: "3250000", at: T0 + 50_000 } } : p));
    expect(readPaperTotal(wallet)).toBe("-1750000");
    writePaper(wallet, (list) => [...list]);
    expect(readPaperTotal(wallet)).toBe("-1750000");
  });
  it("retains the cumulative result beyond the 20-play log limit", () => {
    localStorage.clear();
    const wallet = "paper-rollover-test";
    for (let i = 0; i < 22; i++) writePaper(wallet, (list) => [...list, { ...open(), id: String(i), done: { kind: "trail", valueMicro: "6200000", at: T0 + i } }]);
    expect(readPaper(wallet)).toHaveLength(20);
    expect(readPaperTotal(wallet)).toBe("26400000");
  });
  it("is offered only to the operator's test account", () => {
    expect(paperEligible(" PackratAgent@gmail.com ")).toBe(true);
    expect(paperEligible("locbassman@gmail.com")).toBe(false);
    expect(paperEligible(null)).toBe(false);
  });
  it("sizes the pretend play from the round's real odds and refuses 4-hour rounds", () => {
    const p = open();
    expect(p.contractsMicro).toBe("25000000");
    expect(paperValue(25_000_000n, 0.28)).toBe(7_000_000n);
    expect(paperOpen(round("4h"), "up", 5_000_000n, T0)).toBeNull();
    expect(paperOpen(round("5m", 0.995), "up", 5_000_000n, T0)).toBeNull();
  });
  it("has no initial wait: a rule can act on the first reading", () => {
    const p = paperStep(open(), 0.1, T0 + 1_000);
    expect(p.done).toMatchObject({ kind: "stop" });
    expect(kinds(p)).not.toContain("watch");
  });
  it("has a fixed +30% target and no trailing floor: it closes on the touch, at the observed value", () => {
    let p = paperStep(open(), 0.25, T0 + 30_000); // $6.25 (+25%): below the target, keeps running
    expect(p.done).toBeUndefined();
    expect(p.shielded).toBe(false);
    expect(kinds(p)).toEqual(["start"]);
    p = paperStep(p, 0.21, T0 + 40_000); // back to $5.25: the old floor would have closed here, the target does not
    expect(p.done).toBeUndefined();
    p = paperStep(p, 0.264, T0 + 50_000); // $6.60 ≥ $6.50
    expect(p.done).toMatchObject({ kind: "take", valueMicro: "6600000" });
    expect(p.events.at(-1)).toMatchObject({ kind: "closed", rule: "take", valueMicro: "6600000", floorMicro: "6500000" });
    const after = paperStep(p, 0.4, T0 + 61_000); // only the odds path keeps recording
    expect({ ...after, path: p.path }).toEqual(p);
    expect(after.path?.at(-1)).toEqual([61, 0.4]);
    expect(paperStep(after, 0.41, T0 + 62_000)).toBe(after);
  });
  it("closes exactly at +30% and not one step below", () => {
    expect(paperStep(open(), 0.2599, T0 + 5_000).done).toBeUndefined();
    expect(paperStep(open(), 0.26, T0 + 5_000).done).toMatchObject({ kind: "take", valueMicro: "6500000" });
  });
  it("does not take the target in the final-stretch pause", () => {
    const p = paperStep(open(), 0.4, T0 + 275_000);
    expect(p.done).toBeUndefined();
    expect(kinds(p)).toContain("pause");
  });
  it("closes a loss trigger at its observed value even below −35%", () => {
    const p = paperStep(open(), 0.12, T0 + 30_000); // $3.00 < $3.25
    expect(p.done).toMatchObject({ kind: "stop", valueMicro: "3000000" });
    expect(p.events.at(-1)).toMatchObject({ kind: "closed", rule: "stop", valueMicro: "3000000" });
    expect(paperStep(p, 0.13, T0 + 41_000).done).toEqual(p.done);
  });
  it("closes an older held test without waiting for its retry lock", () => {
    const p = { ...paperStep(open(), 0.25, T0 + 30_000), holding: true, retryAt: T0 + 90_000 };
    expect(paperStep(p, 0.27, T0 + 40_000)).toMatchObject({ holding: false, retryAt: 0, done: { kind: "take", valueMicro: "6750000" } });
  });
  it("pauses in the last 30 s and ends with the round without a simulated close", () => {
    let p = paperStep(open(), 0.1, T0 + 275_000);
    expect(kinds(p)).toContain("pause");
    expect(p.done).toBeUndefined();
    p = paperStep(p, null, T0 + 300_000);
    expect(p.done).toMatchObject({ kind: "ended", valueMicro: "2500000" });
    expect(paperStep(p, 0.5, T0 + 301_000)).toBe(p);
  });
  it("builds the analysis record only for finished tests, with the odds path and the right stage", () => {
    const live = open();
    expect(paperSaveStage(live, T0 + 10_000)).toBe(0);
    expect(paperSavePlay(live)).toBeNull();
    const closed = paperStep(live, 0.12, T0 + 30_000);
    expect(paperSaveStage(closed, T0 + 31_000)).toBe(1);
    expect(paperSaveStage(closed, T0 + 300_000)).toBe(2);
    const dto = paperSavePlay(closed);
    expect(dto).toMatchObject({ side: "up", window: "5m", costMicro: "5000000", done: { kind: "stop", valueMicro: "3000000" }, path: [[0, 0.2], [30, 0.12]] });
    expect(paperSaveInput.safeParse({ wallet: "Cd8XAab9MWwphZAA1FoYBBNFrMmrvcErGPbdkrUvQVPX", final: false, play: dto }).success).toBe(true);
    expect(paperSaveInput.safeParse({ wallet: "Cd8XAab9MWwphZAA1FoYBBNFrMmrvcErGPbdkrUvQVPX", final: false, play: { ...dto, extra: 1 } }).success).toBe(false);
    const take = paperSavePlay(paperStep(live, 0.27, T0 + 30_000));
    expect(take).toMatchObject({ done: { kind: "take", valueMicro: "6750000" } });
    expect(paperSaveInput.safeParse({ wallet: "Cd8XAab9MWwphZAA1FoYBBNFrMmrvcErGPbdkrUvQVPX", final: false, play: take }).success).toBe(true);
    const ended = paperStep(live, null, T0 + 300_000);
    expect(paperSaveStage(ended, T0 + 300_000)).toBe(2);
  });
});
