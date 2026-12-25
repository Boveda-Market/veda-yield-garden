import { describe, expect, it, vi } from "vitest";
import { runStrategy, readStrategyJournal, strategyJournalKey, type StrategyDeps, type StrategyJournal } from "@/lib/strategy-flow";
const wallet = "93bF1K1dWMJseMuf15WLaNt1diVGACQ9gUFA7szsSbs7";
const signature = "2".repeat(88);
function journal(): StrategyJournal { return { version: 1, wallet, at: 1, half: "25000000", charge: "0", steps: [{ id: "reserve", state: "ready", amount: "0" }, { id: "btc-center", state: "ready", amount: "0" }, { id: "btc", state: "ready", amount: "25000000" }, { id: "trump-center", state: "ready", amount: "0" }, { id: "trump", state: "ready", amount: "25000000" }] }; }
function deps(): StrategyDeps { return { save: vi.fn(), prepare: vi.fn(async (s) => s.id.endsWith("-center") ? null : ({ bytes: new Uint8Array([1]), blockhash: wallet, lastValidBlockHeight: 100, position: wallet })), sign: vi.fn(async () => ({ bytes: new Uint8Array([2]), signature })), broadcast: vi.fn(async () => {}), check: vi.fn(async () => "confirmed" as const) }; }
describe("one approval flow with independent verified steps", () => {
  it("checking a confirmed pending Bitcoin receipt never signs the remaining TRUMP deposit", async () => {
    const j = journal(); const btc = j.steps[2];
    if (!btc) throw new Error("missing Bitcoin");
    j.steps[1] = { id: "btc-center", state: "confirmed", amount: "0" };
    btc.state = "pending"; btc.signature = signature; btc.blockhash = wallet; btc.lastValidBlockHeight = 100;
    const d = deps(); const r = await runStrategy(j, d, { checkOnly: true });
    expect(r.kind).toBe("ready"); expect(r.journal.steps[2]?.state).toBe("confirmed");
    expect(d.prepare).not.toHaveBeenCalled(); expect(d.sign).not.toHaveBeenCalled(); expect(d.broadcast).not.toHaveBeenCalled();
  });
  it("checking an expired signature clears it without authorizing a retry", async () => {
    const j = journal(); const btc = j.steps[2];
    if (!btc) throw new Error("missing Bitcoin");
    j.steps[1] = { id: "btc-center", state: "confirmed", amount: "0" };
    btc.state = "pending"; btc.signature = signature; btc.blockhash = wallet; btc.lastValidBlockHeight = 100;
    const d = deps(); d.check = vi.fn(async () => "expired" as const);
    const r = await runStrategy(j, d, { checkOnly: true });
    expect(r.kind).toBe("ready"); expect(r.journal.steps[2]?.signature).toBeUndefined(); expect(d.sign).not.toHaveBeenCalled();
  });
  it("prepares and signs exactly two 25 dollar deposits when activation is already covered", async () => { const d = deps(); const r = await runStrategy(journal(), d); expect(r.kind).toBe("done"); expect(d.sign).toHaveBeenCalledTimes(2); expect(r.journal.steps.filter((s) => s.id === "btc" || s.id === "trump").map((s) => s.amount)).toEqual(["25000000", "25000000"]); });
  it("records the signature before broadcasting", async () => { const d = deps(); let saved = false; d.save = (j) => { if (j.steps.some((s) => s.state === "pending" && s.signature)) saved = true; }; d.broadcast = async () => { expect(saved).toBe(true); }; await runStrategy(journal(), d); });
  it("does not send if the receipt cannot be stored", async () => { const d = deps(); d.save = () => { throw new Error("storage"); }; await expect(runStrategy(journal(), d)).rejects.toThrow("storage"); expect(d.broadcast).not.toHaveBeenCalled(); });
  it("never signs when a fresh simulation fails", async () => { const d = deps(); d.prepare = vi.fn(async () => { throw new Error("simulation rejected"); }); await expect(runStrategy(journal(), d)).rejects.toThrow("simulation"); expect(d.sign).not.toHaveBeenCalled(); });
  it("does not start TRUMP until Bitcoin is confirmed", async () => { const d = deps(); d.check = vi.fn(async () => "pending" as const); const r = await runStrategy(journal(), d); expect(r.kind).toBe("pending"); expect(d.sign).toHaveBeenCalledTimes(1); expect(r.journal.steps[4]?.state).toBe("ready"); });
  it("checks an ambiguous original signature instead of signing or sending another deposit", async () => { const j = journal(); const s = j.steps[2]; if (!s) throw new Error("missing step"); s.signature = signature; s.blockhash = wallet; s.state = "pending"; const d = deps(); d.check = vi.fn(async () => "pending" as const); expect((await runStrategy(j, d)).kind).toBe("pending"); expect(d.sign).not.toHaveBeenCalled(); expect(d.broadcast).not.toHaveBeenCalled(); });
  it("preserves confirmed Bitcoin and retries only TRUMP after a failure", async () => { const j = journal(); const first = j.steps[2]; if (!first) throw new Error("step"); first.signature = signature; first.blockhash = wallet; first.state = "confirmed"; const d = deps(); const r = await runStrategy(j, d); expect(r.kind).toBe("done"); expect(d.sign).toHaveBeenCalledTimes(1); expect(d.prepare).not.toHaveBeenCalledWith(expect.objectContaining({ id: "btc" }), expect.anything()); });
  it("rechecks browser-confirmed receipts instead of trusting local flags", async () => { const j = journal(); const first = j.steps[2]; if (!first) throw new Error("step"); first.signature = signature; first.blockhash = wallet; first.state = "confirmed"; const d = deps(); d.check = vi.fn(async () => "pending" as const); expect((await runStrategy(j, d)).kind).toBe("pending"); expect(d.sign).not.toHaveBeenCalled(); });
  it("a cancelled signature sends nothing and leaves the step retryable", async () => { const d = deps(); d.sign = vi.fn(async () => { throw new Error("cancelled"); }); await expect(runStrategy(journal(), d)).rejects.toThrow("cancelled"); expect(d.broadcast).not.toHaveBeenCalled(); });
  it("keeps a failed second transaction separate from the successful first", async () => { const d = deps(); d.check = vi.fn().mockResolvedValueOnce("confirmed").mockResolvedValueOnce("failed"); const r = await runStrategy(journal(), d); expect(r.kind).toBe("failed"); expect(r.journal.steps[2]?.state).toBe("confirmed"); expect(r.journal.steps[4]?.state).toBe("pending"); });
  it("restores receipts only for the verified wallet and rejects changed split", () => { const j = journal(); const store = { getItem: (k: string) => k === strategyJournalKey(wallet) ? JSON.stringify(j) : null }; expect(readStrategyJournal(wallet, store, 2)?.half).toBe("25000000"); expect(readStrategyJournal("3".repeat(32), store, 2)).toBeNull(); j.steps[4] = { id: "trump", amount: "400000", state: "ready" }; expect(readStrategyJournal(wallet, store, 2)).toBeNull(); });
});

import { runStrategy as runRecover } from "@/lib/strategy-flow";
describe("strategy recovery", () => {
  it("marks a leg confirmed when its deposit already landed and never prepares it again", async () => {
    const wallet = "5WbsuG4T4FrtwYDCB7YWTDxLj47yqAwAJD9o4Rk886nu";
    const j = { version: 1 as const, wallet, at: 1, charge: "0", steps: [
      { id: "reserve" as const, state: "ready" as const, amount: "0" },
      { id: "btc-center" as const, state: "confirmed" as const, amount: "0" },
      { id: "btc" as const, state: "ready" as const, amount: "9910000" },
      { id: "trump-center" as const, state: "confirmed" as const, amount: "0" },
      { id: "trump" as const, state: "ready" as const, amount: "6610000" },
    ] };
    const prepared: string[] = [];
    const r = await runRecover(j, { save: () => {}, prepare: async (s) => { if (s.id.endsWith("-center")) return null; prepared.push(s.id); throw new Error("stop"); }, sign: async () => { throw new Error("x"); }, broadcast: async () => {}, check: async () => "confirmed",
      recover: async (s) => s.id === "btc" ? { signature: "5Jdx5PPswhAk5RhukwqjKUWP93jLNtEnhXDjbd2m9a82LEFMoc1JsFiAeM54rBHKa4THscUNwMU67qtPjnu1wbES", blockhash: wallet, position: wallet } : null,
    }).catch((e) => e);
    expect(r).toBeInstanceOf(Error);
    expect(prepared).toEqual(["trump"]);
  });
});

import { strategyJournalSchema, strategyLegAmounts, strategyPairPositions, strategyStep, STRATEGY_STEP_ORDER } from "@/lib/strategy-flow";
describe("combined deposit record is read by step name", () => {
  const w = "93bF1K1dWMJseMuf15WLaNt1diVGACQ9gUFA7szsSbs7";
  const base = () => ({ version: 1 as const, wallet: w, at: 1, charge: "300000", steps: [{ id: "reserve" as const, state: "ready" as const, amount: "300000" }, { id: "btc-center" as const, state: "ready" as const, amount: "0" }, { id: "btc" as const, state: "ready" as const, amount: "30000000" }, { id: "trump-center" as const, state: "ready" as const, amount: "0" }, { id: "trump" as const, state: "ready" as const, amount: "20000000" }] });
  it("reads each vault's amount and the reserve by name", () => {
    const j = strategyJournalSchema.parse(base());
    expect(strategyLegAmounts(j)).toEqual({ btc: 30_000_000n, trump: 20_000_000n });
    expect(strategyStep(j, "reserve")?.amount).toBe("300000");
    expect(j.steps.map((s) => s.id)).toEqual([...STRATEGY_STEP_ORDER]);
  });
  it("still rejects a stored record whose steps are in another order or whose reserve differs", () => {
    const swapped = base(); swapped.steps.reverse();
    expect(strategyJournalSchema.safeParse(swapped).success).toBe(false);
    expect(strategyJournalSchema.safeParse({ ...base(), charge: "1" }).success).toBe(false);
  });
  it("registers the pair only when both deposits have their own position", () => {
    const j = strategyJournalSchema.parse(base());
    expect(strategyPairPositions(j)).toBeNull();
    const btc = strategyStep(j, "btc"), trump = strategyStep(j, "trump");
    if (!btc || !trump) throw new Error("steps");
    btc.position = "GZ3wFmrMdXJAigwooa8GTginE6tLeTzgGLbXhgYTp7HR";
    expect(strategyPairPositions(j)).toBeNull();
    trump.position = "BnztueWcXv93mgW7yJe8WYpnCxpz34nujPhfjQT6SLu1";
    expect(strategyPairPositions(j)).toEqual({ btc: "GZ3wFmrMdXJAigwooa8GTginE6tLeTzgGLbXhgYTp7HR", trump: "BnztueWcXv93mgW7yJe8WYpnCxpz34nujPhfjQT6SLu1" });
  });
});
