// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";
import { Keypair, PublicKey, TransactionInstruction, TransactionMessage, VersionedTransaction, type Connection } from "@solana/web3.js";
import { Buffer } from "buffer";
import { autopilotAttemptKey, AUTOPILOT_POLICY_ID, AUTOPILOT_SIGNER_ID } from "@/lib/autopilot";
import { rangeKey } from "@/lib/dlmm";
import { runAutopilot } from "@/lib/autopilot.server";
import type { PositionPilot } from "@/lib/autopilot-receipt.server";
import type { MonitorRow } from "@/lib/status-monitor";

import { newProtection } from "@/lib/custom-protection";
import { CUSTOM_PRO_POLICY_ID } from "@/lib/custom-pro";
import { customFeeHarvestKey } from "@/lib/custom-positions";
/** Keeps the routine fee harvest out of tests about other rules: its last look is stamped far ahead. */
const noRoutineHarvest = (h: { persisted: Map<string, MonitorRow> }, position = "self") => h.persisted.set(customFeeHarvestKey(position), { service: customFeeHarvestKey(position), first_down_at: new Date(Date.now() + 86_400_000).toISOString(), operator_alerted: false, public_alerted: false });
const OWNER = "8Jp2KwLmcEuu3iNbWHpr77mHY6fnFHTJuWAwa6nG5P91";
const mocks = vi.hoisted(() => ({ custom: vi.fn(), customQuote: vi.fn(), value: vi.fn(), receipt: vi.fn(), read: vi.fn(), quote: vi.fn(), sign: vi.fn(), sweep: vi.fn(), credits: vi.fn(), replacementOpen: vi.fn(), replacementReceipt: vi.fn() }));
vi.mock("@/lib/custom-positions.server", () => ({ readCustomPositions: mocks.custom, simulateCustomRebalance: mocks.customQuote, simulateCustomReplacementOpen: mocks.replacementOpen }));
vi.mock("@/lib/custom-replacement.server", () => ({ replacementReceipt: mocks.replacementReceipt }));
vi.mock("@/lib/custom-pro-rebalance.server", () => ({ simulateProRebalance: mocks.customQuote }));
vi.mock("@/lib/custom-protection.server", () => ({ customProtectionValue: mocks.value, protectionReceipt: mocks.receipt }));
vi.mock("@/lib/strategy-autopilot.server", () => ({ strategyCreditController: mocks.credits }));
vi.mock("@/lib/dlmm.server", () => ({ readDlmmPositions: mocks.read, simulateDlmmRebalance: mocks.quote, dlmmConfig: () => null }));
vi.mock("@/lib/autopilot-sweep.server", () => ({ autopilotSweep: mocks.sweep }));
vi.mock("@/lib/privy-signer", async original => ({ ...await original<typeof import("@/lib/privy-signer")>(), privyWalletRpc: mocks.sign }));

const owner = Keypair.fromSeed(new Uint8Array(32).fill(7));
const wallet = owner.publicKey.toBase58();
const start = Date.now();
const iso = (time: number) => new Date(time).toISOString();
const transaction = new VersionedTransaction(new TransactionMessage({ payerKey: owner.publicKey, recentBlockhash: PublicKey.default.toBase58(), instructions: [new TransactionInstruction({ programId: new PublicKey("MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr"), keys: [], data: Buffer.from("boveda:autopilot") })] }).compileToV0Message());
const quote = () => ({ success: true, message: "verified", prepared: { wallet, transaction: Buffer.from(transaction.serialize()).toString("base64"), lastValidBlockHeight: 1000 } });
const pilot = (position: string, patch: Partial<PositionPilot> = {}): PositionPilot => ({ position, wallet, vault_id: position === "gta" ? "gta6" : "trump", state: "idle", last_attempt_at: null, last_rebalance_at: null, last_signature: null, last_result: null, last_gains_usd: null, gains_destination: "vault", last_valid_block_height: null, blockhash: null, submitted_at: null, ...patch });

function harness(withPair = false, custom = false) {
  const wallet = custom ? OWNER : owner.publicKey.toBase58();
  const rows = new Map<string, MonitorRow>();
  const persisted = new Map<string, MonitorRow>();
  for (const position of ["gta", "trump", "btc"]) {
    const r = { service: `range:${position}`, first_down_at: iso(start - 30 * 60_000), operator_alerted: false, public_alerted: false };
    rows.set(r.service, r); persisted.set(r.service, r);
  }
  const enrollment: Record<string, unknown> = { wallet, wallet_id: "embedded", privy_user_id: "user", enabled: true, last_attempt_at: null, last_rebalance_at: null, run_token: null, run_lock_until: null };
  const states = new Map<string, PositionPilot>();
  let failure: "attempt" | "pending" | null = null;
  let locked = false;
  const db = { from(table: string) {
    let patch: Record<string, unknown> | null = null, deleting = false;
    const filters: Array<[string, unknown]> = [];
    const query = {
      select: (_fields?: string) => query,
      in: (_key: string, _values: unknown[]) => query,
      eq: (key: string, value: unknown) => { filters.push([key, value]); return query; },
      order: (_key: string, _opts?: unknown) => query,
      limit: (_n: number) => query,
      or: (_filter: string) => query,
      gt: (_key: string, _value: unknown) => query,
      maybeSingle: async () => { const r = await execute(); return { ...r, data: r.data?.[0] ?? null }; },
      update: (value: Record<string, unknown>) => { patch = value; return query; },
      delete: () => { deleting = true; return query; },
      upsert: async (value: Record<string, unknown>) => {
        if (table === "system_service_status") {
          const row = value as MonitorRow;
          if (failure === "attempt" && row.service.startsWith("autopilot:attempt:")) return { error: {} };
          persisted.set(row.service, row);
        } else {
          if (failure === "pending" && value['state'] === "pending") return { error: {} };
          const row = value as PositionPilot;
          states.set(row.position, { ...row });
        }
        return { error: null };
      },
      then: (resolve: (value: Awaited<ReturnType<typeof execute>>) => unknown) => execute().then(resolve),
    };
    async function execute(): Promise<{ data: Array<Record<string, unknown>>; error: null }> {
      if (table === "system_service_status" && !deleting) return { data: [], error: null };
      if (table === "strategy_pairs") return { data: withPair ? [{ btc_position: "btc", trump_position: "trump" }] : [], error: null };
      if (deleting) {
        const key = filters.find(([k]) => k === "service")?.[1];
        if (typeof key === "string") persisted.delete(key);
        return { data: [], error: null };
      }
      let values: Array<Record<string, unknown>> = table === "autopilot_enrollments" ? [enrollment] : [...states.values()].map(r => ({ ...r }));
      values = values.filter(r => filters.every(([key, value]) => r[key] === value));
      if (patch?.['run_token'] && locked) values = [];
      if (patch) for (const r of values) Object.assign(r, patch);
      return { data: values.map(r => ({ ...r })), error: null };
    }
    return query;
  } };
  const statuses = vi.fn().mockResolvedValue({ value: [{ err: null, confirmationStatus: "confirmed" }] });
  const send = vi.fn().mockResolvedValue("signature");
  const height = vi.fn().mockResolvedValue(900);
  const getTransaction = vi.fn().mockResolvedValue(null);
  const alert = vi.fn().mockResolvedValue(undefined);
  const connection = { getSignatureStatuses: statuses, sendRawTransaction: send, getBlockHeight: height, getTransaction } as unknown as Connection;
  const pass = (now = start, reload = false, options: { wallet?: string; deadline?: number } = {}) => runAutopilot({ db, connection, rows: reload ? new Map(persisted) : rows, now, alert, vaultName: id => id, ...options });
  return { pass, persisted, enrollment, states, statuses, send, alert, height, getTransaction, failWrites: (kind: "attempt" | "pending") => { failure = kind; }, lock: () => { locked = true; } };
}

beforeEach(() => {
  vi.resetAllMocks();
  vi.stubEnv("PRIVY_APP_SECRET", "test-only"); vi.stubEnv("PRIVY_AUTOPILOT_KEY_SEED", "test-only");
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => ({ additional_signers: [{ signer_id: AUTOPILOT_SIGNER_ID, override_policy_ids: [AUTOPILOT_POLICY_ID] }] }) }));
  mocks.read.mockImplementation(async () => ["gta", "trump"].map(address => ({ address, vaultId: address === "gta" ? "gta6" : "trump", outOfRange: true, locked: false })));
  mocks.quote.mockImplementation(async (_c, input) => input.position === "gta" ? { success: false, message: "No liquidity" } : quote());
  mocks.sign.mockImplementation(async (_id, rpc) => {
    const signed = VersionedTransaction.deserialize(Buffer.from(rpc.params.transaction, "base64"));
    signed.sign([owner]);
    return { data: { signed_transaction: Buffer.from(signed.serialize()).toString("base64") } };
  });
  mocks.credits.mockResolvedValue(null);
  mocks.custom.mockResolvedValue([]);
  mocks.value.mockResolvedValue({ raw: "70", quote: "SOL" });
});

describe("Independent position autopilots", () => {
  it("adds a verified $0.50 companion credit to Bitcoin and binds it before broadcasting", async () => {
    const h = harness(true), bind = vi.fn().mockResolvedValue(undefined), forRebalance = vi.fn().mockResolvedValue({ credit: 500_000n, floor: 20_000_000n, bind });
    mocks.read.mockResolvedValue([{ address: "btc", vaultId: "btc", outOfRange: true, locked: false }, { address: "trump", vaultId: "trump", outOfRange: false, locked: false }]);
    mocks.credits.mockResolvedValue({ forRebalance, reserved: () => true }); mocks.quote.mockResolvedValue(quote());
    expect(await h.pass()).toBe(1);
    expect(forRebalance.mock.calls[0]?.[1]?.address).toBe("trump");
    expect(mocks.quote.mock.calls[0]?.[2]).toMatchObject({ absorbUsdc: 500_000n, absorbUsdcFloor: 20_000_000n });
    expect(bind).toHaveBeenCalledTimes(1); expect(mocks.sweep).not.toHaveBeenCalled();
  });
  it("companion failure does not prevent the normal Bitcoin rebalance", async () => {
    const h = harness(true);
    mocks.read.mockResolvedValue([{ address: "btc", vaultId: "btc", outOfRange: true, locked: false }, { address: "trump", vaultId: "trump", outOfRange: false, locked: false }]);
    mocks.credits.mockResolvedValue({ forRebalance: vi.fn().mockRejectedValue(new Error("companion unavailable")), reserved: () => true });
    mocks.quote.mockResolvedValue(quote()); expect(await h.pass()).toBe(1);
    expect(mocks.quote.mock.calls[0]?.[2]?.absorbUsdc).toBe(0n); expect(h.send).toHaveBeenCalledTimes(1);
  });
  it("an unsafe combined quote falls back without consuming the earned credit", async () => {
    const h = harness(true), bind = vi.fn();
    mocks.read.mockResolvedValue([{ address: "btc", vaultId: "btc", outOfRange: true, locked: false }, { address: "trump", vaultId: "trump", outOfRange: false, locked: false }]);
    mocks.credits.mockResolvedValue({ forRebalance: async () => ({ credit: 500_000n, floor: 20_000_000n, bind }), reserved: () => true });
    mocks.quote.mockResolvedValueOnce({ success: false, message: "extra impact" }).mockResolvedValueOnce(quote());
    expect(await h.pass()).toBe(1); expect(mocks.quote).toHaveBeenCalledTimes(2); expect(bind).not.toHaveBeenCalled();
    expect(mocks.quote.mock.calls[1]?.[2]?.absorbUsdc).toBe(0n);
  });
  it("both out-of-range strategy legs rebalance normally with no companion selected", async () => {
    const h = harness(true), forRebalance = vi.fn().mockResolvedValue(null);
    mocks.read.mockResolvedValue([{ address: "btc", vaultId: "btc", outOfRange: true, locked: false }, { address: "trump", vaultId: "trump", outOfRange: true, locked: false }]);
    mocks.credits.mockResolvedValue({ forRebalance, reserved: () => false }); mocks.quote.mockResolvedValue(quote());
    expect(await h.pass()).toBe(2); expect(forRebalance.mock.calls.map(c => c[1])).toEqual([null, null]); expect(h.send).toHaveBeenCalledTimes(2);
  });
  it("processes only the selected wallet in a bounded monitor invocation", async () => {
    const h = harness();
    expect(await h.pass(start, false, { wallet: "different-wallet" })).toBe(0);
    expect(mocks.read).not.toHaveBeenCalled();
    expect(mocks.sign).not.toHaveBeenCalled();
    expect(await h.pass(start, false, { wallet })).toBe(1);
  });
  it("does not begin a new operation after its monitor budget expires", async () => {
    const h = harness();
    expect(await h.pass(start, false, { wallet, deadline: Date.now() - 1 })).toBe(0);
    expect(mocks.quote).not.toHaveBeenCalled();
    expect(mocks.sign).not.toHaveBeenCalled();
  });
  it("never signs a simulation that finishes after the monitor deadline", async () => {
    const h = harness();
    mocks.quote.mockImplementation(async () => { vi.spyOn(Date, "now").mockReturnValue(start + 30_000); return quote(); });
    try {
      expect(await h.pass(start, false, { wallet, deadline: start + 20_000 })).toBe(0);
      expect(mocks.sign).not.toHaveBeenCalled();
      expect(h.send).not.toHaveBeenCalled();
    } finally { vi.restoreAllMocks(); }
  });
  it("confirms TRUMP when GTA6 fails, notifying only success", async () => {
    const h = harness(); expect(await h.pass()).toBe(1);
    expect(mocks.quote.mock.calls.map(call => call[1].position)).toEqual(["gta", "trump"]);
    expect(h.states.get("gta")?.state).toBe("failed"); expect(h.states.get("trump")?.state).toBe("confirmed");
    expect(h.alert).toHaveBeenCalledTimes(1);
    expect(h.persisted.has(autopilotAttemptKey("gta"))).toBe(true);
    expect(mocks.quote.mock.calls[1]?.[2]).toMatchObject({ maxImpactPct: 1.5, adaptiveSlippage: true, adaptivePriority: true });
  });
  it("retains the two-minute retry per position across reloads", async () => {
    const h = harness(); mocks.read.mockImplementation(async () => [{ address: "gta", vaultId: "gta6", outOfRange: true, locked: false }]);
    expect(await h.pass()).toBe(0); mocks.quote.mockResolvedValue(quote());
    expect(await h.pass(start + 60_000, true)).toBe(0); expect(mocks.quote).toHaveBeenCalledTimes(1);
    expect(await h.pass(start + 2 * 60_000, true)).toBe(1);
  });
  it("a pending GTA6 receipt never blocks TRUMP or overwrites its signature", async () => {
    const h = harness(); h.states.set("gta", pilot("gta", { state: "pending", last_signature: "old", last_valid_block_height: 1000 }));
    h.statuses.mockImplementation(async ([signature]) => ({ value: [signature === "old" ? null : { err: null, confirmationStatus: "confirmed" }] }));
    expect(await h.pass()).toBe(1); expect(mocks.quote.mock.calls.map(c => c[1].position)).toEqual(["trump"]);
    expect(h.states.get("gta")?.last_signature).toBe("old"); expect(h.states.get("gta")?.state).toBe("pending");
  });
  it("an expired receipt can retry without notifying failure", async () => {
    const h = harness(); h.states.set("gta", pilot("gta", { state: "pending", last_signature: "old", last_valid_block_height: 800, last_attempt_at: iso(start - 10 * 60_000) }));
    h.statuses.mockImplementation(async ([signature]) => ({ value: [signature === "old" ? null : { err: null, confirmationStatus: "confirmed" }] }));
    mocks.quote.mockResolvedValue(quote()); expect(await h.pass()).toBe(2);
    expect(h.alert).toHaveBeenCalledTimes(2); expect(h.states.get("gta")?.state).toBe("confirmed");
  });
  it("successful siblings both rebalance in the same pass", async () => {
    const h = harness(); mocks.quote.mockResolvedValue(quote()); expect(await h.pass()).toBe(2);
    expect(h.send).toHaveBeenCalledTimes(2); expect(h.states.size).toBe(2);
  });
  it("does not sign if the durable retry write fails", async () => {
    const h = harness(); h.failWrites("attempt"); expect(await h.pass()).toBe(0);
    expect(mocks.sign).not.toHaveBeenCalled(); expect(mocks.quote).not.toHaveBeenCalled();
  });
  it("never broadcasts when the signature cannot be saved", async () => {
    const h = harness(); h.failWrites("pending"); expect(await h.pass()).toBe(0); expect(h.send).not.toHaveBeenCalled();
  });
  it("another worker holding the wallet lease prevents duplicate signing", async () => {
    const h = harness(); h.lock(); expect(await h.pass()).toBe(0); expect(mocks.sign).not.toHaveBeenCalled();
  });
  it("an RPC outage preserves the pending receipt while siblings continue", async () => {
    const h = harness(); h.states.set("gta", pilot("gta", { state: "pending", last_signature: "old", last_valid_block_height: 800 }));
    h.statuses.mockImplementation(async ([signature]) => { if (signature === "old") throw new Error("offline"); return { value: [{ err: null, confirmationStatus: "confirmed" }] }; });
    expect(await h.pass()).toBe(1); expect(h.states.get("gta")?.state).toBe("pending");
  });
  it("a permission-service outage does not revoke the enrollment or notify", async () => {
    const h = harness(); vi.mocked(fetch).mockRejectedValue(new Error("offline"));
    expect(await h.pass()).toBe(0); expect(h.enrollment['enabled']).toBe(true); expect(h.alert).not.toHaveBeenCalled();
  });
  it("late confirmation is announced once and retains its direction and exact split", async () => {
    const h = harness(); h.states.set("gta", pilot("gta", { state: "pending", last_signature: "old", last_valid_block_height: 1000, gains_destination: "wallet", last_gains_usd: 2, last_result: "Enviada; confirmando… ·v=gta6 ·g=wallet ·d=down ·a=0.00 ·k=2.00" }));
    mocks.read.mockResolvedValue([]); expect(await h.pass()).toBe(1); expect(await h.pass(start + 60_000)).toBe(0);
    expect(h.alert).toHaveBeenCalledTimes(1);
    const text = h.alert.mock.calls[0]?.[1] as string;
    expect(text).toContain("↘️"); expect(text).toContain("Llegó a disponible"); expect(text).toContain("+$2.00"); expect(text).toContain("+$0.00");
  });
  it("keeps the direction and exact earnings split in the confirmed Telegram receipt", async () => {
    const h = harness();
    mocks.read.mockResolvedValue([{ address: "trump", vaultId: "trump", outOfRange: true, locked: false }]);
    mocks.quote.mockResolvedValue({ ...quote(), direction: "down", gainsAddedUsd: "6.20" });
    expect(await h.pass()).toBe(1);
    const text = h.alert.mock.calls[0]?.[1] as string;
    expect(text).toContain("↘️");
    expect(text).toContain("Comisiones reinvertidas");
    expect(text).toContain("+$6.20");
    expect(text).not.toContain("Llegó a disponible");
    expect(h.states.get("trump")?.last_result).toContain("·g=vault ·d=down ·a=6.20 ·k=0.00");
    expect(h.states.get("trump")?.gains_destination).toBe("vault");
  });
  it("an ambiguous broadcast stays pending, with the signature stored before sending", async () => {
    const h = harness(); mocks.read.mockImplementation(async () => [{ address: "trump", vaultId: "trump", outOfRange: true, locked: false }]);
    let recordedBeforeSend = false;
    h.send.mockImplementation(async () => {
      recordedBeforeSend = h.states.get("trump")?.state === "pending" && !!h.states.get("trump")?.last_signature;
      throw new Error("response lost");
    });
    h.statuses.mockRejectedValue(new Error("offline"));
    expect(await h.pass()).toBe(0); expect(recordedBeforeSend).toBe(true);
    expect(h.states.get("trump")?.state).toBe("pending");
    expect(await h.pass(start + 5 * 60_000)).toBe(0);
    expect(mocks.sign).toHaveBeenCalledTimes(1); expect(h.alert).not.toHaveBeenCalled();
  });
  it("a rejected receipt retries only its own position, with no failure alert", async () => {
    const h = harness(); h.states.set("gta", pilot("gta", { state: "pending", last_signature: "rejected", last_valid_block_height: 1000, last_attempt_at: iso(start - 10 * 60_000) }));
    h.statuses.mockImplementation(async ([signature]) => ({ value: [signature === "rejected" ? { err: "rejected" } : { err: null, confirmationStatus: "confirmed" }] }));
    mocks.quote.mockResolvedValue(quote()); expect(await h.pass()).toBe(2); expect(h.alert).toHaveBeenCalledTimes(2);
  });
  it("imports a new legacy pending receipt written by the old cron during rollout", async () => {
    const h = harness(); Object.assign(h.enrollment, { last_signature: "legacy", last_result: "Enviada; confirmando… ·v=gta6 ·g=wallet", last_attempt_at: iso(start) });
    h.statuses.mockImplementation(async ([signature]) => ({ value: [signature === "legacy" ? { err: null, confirmationStatus: "processed" } : { err: null, confirmationStatus: "confirmed" }] }));
    expect(await h.pass()).toBe(1);
    expect(h.states.get("gta")?.state).toBe("pending"); expect(h.states.get("gta")?.last_signature).toBe("legacy");
    expect(mocks.quote.mock.calls.map(c => c[1].position)).toEqual(["trump"]);
  });
});


describe("Owner protection before recentring", () => {
  function own(program: "dlmm" | "dlmm-pro" = "dlmm") {
    const h = harness(false, true);
    noRoutineHarvest(h);
    mocks.read.mockResolvedValue([]);
    mocks.custom.mockResolvedValue([{ position: "self", pool: PublicKey.default.toBase58(), program, quote: "SOL", pair: "COIN / SOL", outOfRange: false, paused: false }]);
    h.states.set("self", { ...pilot("self"), wallet: OWNER, vault_id: "custom", protection: { ...newProtection("100", "SOL"), peakRaw: "160", trailingFloorRaw: "148" } });
    const tx = new VersionedTransaction(new TransactionMessage({ payerKey: new PublicKey(OWNER), recentBlockhash: PublicKey.default.toBase58(), instructions: [new TransactionInstruction({ programId: new PublicKey("MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr"), keys: [], data: Buffer.from("test") })] }).compileToV0Message());
    mocks.customQuote.mockResolvedValue({ success: true, message: "verified", exitRaw: "69", quoteSymbol: "SOL", prepared: { transaction: Buffer.from(tx.serialize()).toString("base64"), wallet: OWNER, position: "self", expiresAt: start + 1000000, lastValidBlockHeight: 1000 } });
    mocks.sign.mockImplementation(async (_id, rpc) => {
      const signed = VersionedTransaction.deserialize(Buffer.from(rpc.params.transaction, "base64"));
      signed.signatures[0] = new Uint8Array(64).fill(1); // offline signature fixture, never sent to a real connection
      return { data: { signed_transaction: Buffer.from(signed.serialize()).toString("base64") } };
    });
    mocks.receipt.mockImplementation(async (_connection, row) => ({ protection: { ...row.protection, status: "closed" }, exitAmount: "70" }));
    const pass = async (time: number) => {
      const spy = vi.spyOn(Date, "now").mockReturnValue(time);
      try { return await h.pass(time, true); } finally { spy.mockRestore(); }
    };
    return { h, pass };
  }
  it("waits for two breaches and exits even if the position is in range", async () => {
    const { h, pass } = own();
    expect(await pass(start)).toBe(0); expect(mocks.customQuote).not.toHaveBeenCalled();
    const result = await pass(start + 120000);
    expect(result).toBe(1);
    expect(mocks.customQuote.mock.calls[0]?.[2]).toMatchObject({ mode: "exit", maxImpactPct: 5 });
    expect(h.states.get("self")?.protection?.status).toBe("closed");
    expect(h.send).toHaveBeenCalledOnce();
    expect(await pass(start + 240000)).toBe(0); expect(h.send).toHaveBeenCalledOnce();
  });
  it("does not exit a loss before the high-profit floor arms", async () => {
    const { h, pass } = own();
    h.states.get("self")!.protection = newProtection("100", "SOL");
    await pass(start); await pass(start + 120000);
    expect(mocks.customQuote).not.toHaveBeenCalled(); expect(h.send).not.toHaveBeenCalled();
    expect(h.states.get("self")?.protection?.status).toBe("watching");
  });
  it("a confirmed PnL step harvests fees only, keeps the position open and advances the step once", async () => {
    const { h, pass } = own();
    h.states.get("self")!.protection = { ...newProtection("100000000", "SOL"), takeProfit: { stepPct: 30, level: 0, hitAt: null } };
    mocks.value.mockResolvedValue({ raw: "130000000", quote: "SOL", price: 1 });
    const prepared = (await mocks.customQuote()).prepared;
    mocks.customQuote.mockClear();
    mocks.customQuote.mockResolvedValue({ success: true, message: "verified", harvestRaw: "6000000", quoteSymbol: "SOL", harvested: { amount: "0.006000", symbol: "SOL" }, prepared });
    mocks.receipt.mockImplementation(async (_connection, row) => ({ protection: { ...row.protection, earnedRaw: "6000000", creditedSignature: row.last_signature } }));
    expect(await pass(start)).toBe(0); expect(mocks.customQuote).not.toHaveBeenCalled();
    expect(await pass(start + 120000)).toBe(1);
    expect(mocks.customQuote.mock.calls[0]?.[2]).toMatchObject({ mode: "harvest", maxImpactPct: 1.5 });
    const after = h.states.get("self");
    expect(after?.protection?.status).toBe("watching");
    expect(after?.protection?.takeProfit).toMatchObject({ stepPct: 30, level: 1, pendingLevel: null });
    expect(after?.last_result).toBe("Take Profit +30%: cosecha confirmada · 0.006000000 SOL");
    expect(h.send).toHaveBeenCalledOnce(); expect(h.alert.mock.calls[0]?.[1]).toContain("Take Profit +30%");
    // Same step, now harvested: nothing else is sent.
    await pass(start + 600000); await pass(start + 720000);
    expect(h.send).toHaveBeenCalledOnce();
  });
  it("fees under the minimum wait without a failure, a signature or a delayed recentre clock", async () => {
    const { h, pass } = own();
    h.states.get("self")!.protection = { ...newProtection("100000000", "SOL"), takeProfit: { stepPct: 30, level: 0, hitAt: null } };
    mocks.value.mockResolvedValue({ raw: "130000000", quote: "SOL", price: 1 });
    mocks.customQuote.mockResolvedValue({ success: false, belowMinimum: true, message: "small" });
    await pass(start); await pass(start + 120000);
    const after = h.states.get("self");
    expect(mocks.customQuote).toHaveBeenCalledOnce(); expect(h.send).not.toHaveBeenCalled(); expect(mocks.sign).not.toHaveBeenCalled();
    expect(after?.state).toBe("idle"); expect(after?.last_attempt_at).toBeNull();
    expect(after?.protection?.takeProfit).toMatchObject({ level: 0, retryAt: start + 120000 + 600000 });
    await pass(start + 240000);
    expect(mocks.customQuote).toHaveBeenCalledOnce();
  });
  it("a failed harvest never advances the step and a legacy price goal never closes", async () => {
    const { h, pass } = own();
    h.states.get("self")!.protection = { ...newProtection("100000000", "SOL"), takeProfit: { stepPct: 30, level: 0, hitAt: null } };
    mocks.value.mockResolvedValue({ raw: "130000000", quote: "SOL", price: 1 });
    mocks.customQuote.mockResolvedValue({ success: false, message: "impact" });
    await pass(start); await pass(start + 120000);
    expect(h.states.get("self")?.state).toBe("failed");
    expect(h.states.get("self")?.protection?.takeProfit).toMatchObject({ level: 0 });
    expect(h.states.get("self")?.protection?.status).toBe("watching");
    const legacy = own();
    legacy.h.states.get("self")!.protection = { ...newProtection("100", "SOL"), takeProfit: { target: 1.5, base: 1, pct: 50, hitAt: null } as never };
    mocks.customQuote.mockClear();
    mocks.value.mockResolvedValue({ raw: "100", quote: "SOL", price: 1.6 });
    await legacy.pass(start); await legacy.pass(start + 120000);
    expect(mocks.customQuote).not.toHaveBeenCalled(); expect(legacy.h.states.get("self")?.protection?.status).toBe("watching");
  });
  it("an unverified valuation permits neither an exit nor a rebalance", async () => {
    const { h, pass } = own();
    mocks.value.mockRejectedValue(new Error("price unavailable"));
    mocks.custom.mockResolvedValue([{ position: "self", pool: PublicKey.default.toBase58(), program: "dlmm", quote: "SOL", outOfRange: true }]);
    expect(await pass(start)).toBe(0); expect(mocks.customQuote).not.toHaveBeenCalled(); expect(h.send).not.toHaveBeenCalled();
  });
  it("a failed emergency quote latches the exit, alerts once and preserves the 2-minute retry", async () => {
    const { h, pass } = own();
    mocks.customQuote.mockResolvedValue({ success: false, message: "impact above 5%" });
    await pass(start); await pass(start + 120000);
    expect(h.states.get("self")?.protection?.status).toBe("blocked"); expect(h.alert).toHaveBeenCalledOnce();
    mocks.value.mockResolvedValue({ raw: "150", quote: "SOL" });
    await pass(start + 180000); expect(mocks.customQuote).toHaveBeenCalledOnce();
    await pass(start + 240000); expect(mocks.customQuote).toHaveBeenCalledTimes(2); expect(h.alert).toHaveBeenCalledOnce();
    expect(mocks.customQuote.mock.calls[1]?.[2]?.mode).toBe("exit"); expect(h.send).not.toHaveBeenCalled();
  });
  it("a pending protective exit never sends a replacement while the outcome is unknown", async () => {
    const { h, pass } = own();
    h.statuses.mockRejectedValue(new Error("offline"));
    await pass(start); await pass(start + 120000); await pass(start + 480000);
    expect(h.states.get("self")?.state).toBe("pending"); expect(h.states.get("self")?.pending_exit_raw).toBe("69");
    expect(mocks.sign).toHaveBeenCalledOnce(); expect(h.send).toHaveBeenCalledOnce();
  });
});


describe("Automatic surplus swap", () => {
  const preparedTx = () => {
    const tx = new VersionedTransaction(new TransactionMessage({ payerKey: new PublicKey(OWNER), recentBlockhash: PublicKey.default.toBase58(), instructions: [new TransactionInstruction({ programId: new PublicKey("MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr"), keys: [], data: Buffer.from("test") })] }).compileToV0Message());
    return { transaction: Buffer.from(tx.serialize()).toString("base64"), wallet: OWNER, position: "self", expiresAt: start + 1000000, lastValidBlockHeight: 1000 };
  };
  function pro(surplus: string | null, outOfRange = false) {
    const h = harness(false, true);
    noRoutineHarvest(h);
    // A fresh array per call: the autopilot appends its own discoveries to whatever the reader returns.
    mocks.read.mockImplementation(async () => []);
    mocks.custom.mockResolvedValue([{ position: "self", pool: PublicKey.default.toBase58(), program: "dlmm-pro", quote: "SOL", pair: "WAR / SOL", outOfRange, paused: false }]);
    h.states.set("self", { ...pilot("self"), wallet: OWNER, vault_id: "custom", ...(surplus ? { surplus_raw: surplus } : {}) });
    vi.mocked(fetch).mockResolvedValue({ ok: true, json: async () => ({ address: OWNER, additional_signers: [{ signer_id: AUTOPILOT_SIGNER_ID, override_policy_ids: [CUSTOM_PRO_POLICY_ID] }] }) } as never);
    mocks.customQuote.mockResolvedValue({ success: true, message: "verified", harvestRaw: "990000", quoteSymbol: "SOL", harvested: { amount: "0.000990", symbol: "SOL" }, prepared: preparedTx() });
    mocks.sign.mockImplementation(async (_id, rpc) => {
      const signed = VersionedTransaction.deserialize(Buffer.from(rpc.params.transaction, "base64"));
      signed.signatures[0] = new Uint8Array(64).fill(1); // offline signature fixture, never sent to a real connection
      return { data: { signed_transaction: Buffer.from(signed.serialize()).toString("base64") } };
    });
    // The position has been out of range long enough for its own wait to expire.
    for (const key of [rangeKey("self"), autopilotAttemptKey("self")]) h.persisted.set(key, { service: key, first_down_at: iso(start - 10 * 60_000), operator_alerted: false, public_alerted: false });
    return h;
  }
  it("cambia el sobrante del token a la moneda del par en su propia operación", async () => {
    const h = pro("1000000");
    expect(await h.pass(start, true)).toBe(1);
    expect(mocks.customQuote.mock.calls[0]?.[2]).toMatchObject({ mode: "sweep", sweepAmount: 1000000n, maxImpactPct: 1.5 });
    const after = h.states.get("self");
    expect(after?.state).toBe("confirmed");
    expect(after?.surplus_raw).toBeNull();
    expect(after?.pending_sweep_raw).toBeNull();
    expect(after?.last_result).toContain("Sobrante cambiado");
    expect(h.alert).not.toHaveBeenCalled();
    expect(h.send).toHaveBeenCalledOnce();
  });
  it("olvida un sobrante que ya no llega al mínimo, sin fallo ni firma", async () => {
    const h = pro("1000000");
    mocks.customQuote.mockResolvedValue({ success: false, belowMinimum: true, message: "small" });
    expect(await h.pass(start, true)).toBe(0);
    const after = h.states.get("self");
    expect(after?.surplus_raw).toBeNull();
    expect(after?.pending_sweep_raw).toBeNull();
    expect(after?.state).toBe("idle");
    expect(mocks.sign).not.toHaveBeenCalled();
    expect(h.send).not.toHaveBeenCalled();
  });
  it("un recentrado confirmado deja su sobrante listo para el cambio automático", async () => {
    const h = pro(null, true);
    mocks.customQuote.mockResolvedValue({ success: true, message: "verified", harvestRaw: "990000", quoteSymbol: "SOL", harvested: { amount: "0.000990", symbol: "SOL" }, surplusRaw: "1000000", surplusUsd: "1.00", prepared: preparedTx() });
    expect(await h.pass(start, true)).toBe(1);
    expect(mocks.customQuote.mock.calls[0]?.[2]).toMatchObject({ mode: "rebalance" });
    const after = h.states.get("self");
    expect(after?.provisional_surplus_raw).toBeNull();
    expect(after?.surplus_raw).toBe("1000000");
  });
  it("un recentrado fallido descarta su sobrante provisional y no cambia tokens de la billetera", async () => {
    const h = pro(null, true);
    mocks.customQuote.mockResolvedValue({ success: true, message: "verified", harvestRaw: "990000", quoteSymbol: "SOL", harvested: { amount: "0.000990", symbol: "SOL" }, surplusRaw: "1000000", surplusUsd: "1.00", prepared: preparedTx() });
    h.statuses.mockImplementation(async () => ({ value: [{ err: "rejected" }] }));
    expect(await h.pass(start, true)).toBe(0);
    const after = h.states.get("self");
    expect(after?.state).toBe("failed");
    expect(after?.provisional_surplus_raw ?? null).toBeNull();
    expect(after?.surplus_raw ?? null).toBeNull();
    // Back in range: a prediction that never landed never becomes a sale of wallet tokens.
    mocks.custom.mockResolvedValue([{ position: "self", pool: PublicKey.default.toBase58(), program: "dlmm-pro", quote: "SOL", pair: "WAR / SOL", outOfRange: false, paused: false }]);
    mocks.customQuote.mockClear();
    expect(await h.pass(start + 240000, true)).toBe(0);
    expect(mocks.customQuote).not.toHaveBeenCalled();
  });
  it("no cambia un sobrante en una posición clásica", async () => {
    const h = harness(false, true);
    noRoutineHarvest(h);
    mocks.read.mockResolvedValue([]);
    mocks.custom.mockResolvedValue([{ position: "self", pool: PublicKey.default.toBase58(), program: "dlmm", quote: "SOL", pair: "COIN / SOL", outOfRange: false, paused: false }]);
    h.states.set("self", { ...pilot("self"), wallet: OWNER, vault_id: "custom", surplus_raw: "1000000" });
    expect(await h.pass(start, true)).toBe(0);
    expect(mocks.customQuote).not.toHaveBeenCalled();
  });
  it("no busca un sobrante que nunca existió", async () => {
    const h = pro(null);
    expect(await h.pass(start, true)).toBe(0);
    expect(mocks.customQuote).not.toHaveBeenCalled();
  });
});

describe("Routine fee harvest between recentres", () => {
  const position = (outOfRange = false) => [{ position: "self", pool: PublicKey.default.toBase58(), program: "dlmm", quote: "SOL", pair: "BOOL / SOL", outOfRange, paused: false }];
  function bench(options: { protectedRow?: boolean } = {}) {
    const h = harness(false, true);
    mocks.read.mockImplementation(async () => []);
    mocks.custom.mockResolvedValue(position());
    h.states.set("self", { ...pilot("self"), wallet: OWNER, vault_id: "custom", ...(options.protectedRow ? { protection: newProtection("100000000", "SOL") } : {}) });
    const tx = new VersionedTransaction(new TransactionMessage({ payerKey: new PublicKey(OWNER), recentBlockhash: PublicKey.default.toBase58(), instructions: [new TransactionInstruction({ programId: new PublicKey("MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr"), keys: [], data: Buffer.from("test") })] }).compileToV0Message());
    mocks.customQuote.mockResolvedValue({ success: true, message: "verified", harvestRaw: "5000000", quoteSymbol: "SOL", harvested: { amount: "0.005000", symbol: "SOL" }, prepared: { transaction: Buffer.from(tx.serialize()).toString("base64"), wallet: OWNER, position: "self", expiresAt: start + 100_000_000, lastValidBlockHeight: 1000 } });
    mocks.sign.mockImplementation(async (_id, rpc) => {
      const signed = VersionedTransaction.deserialize(Buffer.from(rpc.params.transaction, "base64"));
      signed.signatures[0] = new Uint8Array(64).fill(1); // offline signature fixture, never sent to a real connection
      return { data: { signed_transaction: Buffer.from(signed.serialize()).toString("base64") } };
    });
    mocks.value.mockResolvedValue({ raw: "100000000", quote: "SOL", price: 1 });
    mocks.receipt.mockImplementation(async (_connection, row) => ({ protection: { ...row.protection, earnedRaw: "5000000", creditedSignature: row.last_signature } }));
    const pass = async (time: number) => {
      const spy = vi.spyOn(Date, "now").mockReturnValue(time);
      try { return await h.pass(time, true); } finally { spy.mockRestore(); }
    };
    return { h, pass };
  }
  it("harvests 0.005 SOL of fees in range, leaves liquidity open, sends no alert and waits 10 minutes before looking again", async () => {
    const { h, pass } = bench();
    expect(await pass(start)).toBe(1);
    expect(mocks.customQuote.mock.calls[0]?.[2]).toMatchObject({ mode: "harvest", feeMode: "harvest", maxImpactPct: 1.5 });
    const after = h.states.get("self");
    expect(after?.state).toBe("confirmed");
    expect(after?.last_result).toBe("Cosecha automática confirmada · 0.005000 SOL");
    expect(after?.last_rebalance_at).toBeNull();
    expect(h.send).toHaveBeenCalledOnce(); expect(h.alert).not.toHaveBeenCalled();
    await pass(start + 120_000); await pass(start + 480_000);
    expect(mocks.customQuote).toHaveBeenCalledOnce();
    await pass(start + 600_000);
    expect(mocks.customQuote).toHaveBeenCalledTimes(2);
  });
  it("fees under 0.005 SOL wait without a failure, a signature or a delayed recentre", async () => {
    const { h, pass } = bench();
    mocks.customQuote.mockResolvedValue({ success: false, belowMinimum: true, message: "small" });
    expect(await pass(start)).toBe(0);
    const after = h.states.get("self");
    expect(after?.state).toBe("idle"); expect(after?.last_attempt_at).toBeNull();
    expect(mocks.sign).not.toHaveBeenCalled(); expect(h.send).not.toHaveBeenCalled();
    await pass(start + 120_000);
    expect(mocks.customQuote).toHaveBeenCalledOnce();
  });
  it("credits the confirmed harvest to the protected total without touching the Take Profit step", async () => {
    const { h, pass } = bench({ protectedRow: true });
    h.states.get("self")!.protection = { ...newProtection("100000000", "SOL"), takeProfit: { stepPct: 30, level: 0, hitAt: null } };
    expect(await pass(start)).toBe(1);
    const after = h.states.get("self");
    expect(after?.protection?.earnedRaw).toBe("5000000");
    expect(after?.protection?.status).toBe("watching");
    expect(after?.protection?.takeProfit).toMatchObject({ level: 0 });
    expect(after?.pending_harvest_raw).toBeNull();
  });
  it("out of range the recentre goes first: no separate harvest", async () => {
    const { h, pass } = bench();
    mocks.custom.mockResolvedValue(position(true));
    for (const key of [rangeKey("self"), autopilotAttemptKey("self")]) h.persisted.set(key, { service: key, first_down_at: iso(start - 10 * 60_000), operator_alerted: false, public_alerted: false });
    await pass(start);
    expect(mocks.customQuote.mock.calls[0]?.[2]).toMatchObject({ mode: "rebalance" });
    expect(h.states.get("self")?.last_result).toContain("Rebalanceada");
  });
});

describe("Receipt isolation", () => {
  it("missing protected receipt metadata holds only its position while a sibling continues", async () => {
    const h = harness();
    h.states.set("gta", pilot("gta", { state: "pending", last_signature: "old", last_valid_block_height: 1000, protection: newProtection("100", "SOL"), pending_harvest_raw: "10" }));
    mocks.receipt.mockRejectedValue(new Error("metadata unavailable"));
    expect(await h.pass()).toBe(1);
    expect(h.states.get("gta")?.state).toBe("pending");
    expect(h.states.get("trump")?.state).toBe("confirmed");
    expect(mocks.sign).toHaveBeenCalledOnce();
  });
});


describe("Owner 69-bin replacement receipts", () => {
  const source = Keypair.fromSeed(new Uint8Array(32).fill(21)).publicKey.toBase58();
  const target = Keypair.fromSeed(new Uint8Array(32).fill(22)).publicKey.toBase58();
  const pool = PublicKey.default.toBase58();
  function replacementHarness(width = 71) {
    const h = harness(false, true);
    mocks.read.mockImplementation(async () => []);
    mocks.custom.mockResolvedValue([{ position: source, pool, program: "dlmm", quote: "SOL", pair: "BOOL / SOL", lowerBinId: 0, upperBinId: width - 1, outOfRange: true, paused: false }]);
    h.persisted.set(rangeKey(source), { service: rangeKey(source), first_down_at: iso(start - 300000), operator_alerted: false, public_alerted: false });
    const protection = { ...newProtection("100000000", "SOL"), earnedRaw: "2000000", peakRaw: "160000000", trailingFloorRaw: "148000000", takeProfit: { stepPct: 30, level: 2, hitAt: null } };
    h.states.set(source, { ...pilot(source), wallet: OWNER, vault_id: "custom", protection });
    mocks.value.mockResolvedValue({ raw: "160000000", quote: "SOL" });
    const tx = new VersionedTransaction(new TransactionMessage({ payerKey: new PublicKey(OWNER), recentBlockhash: PublicKey.default.toBase58(), instructions: [new TransactionInstruction({ programId: new PublicKey("MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr"), keys: [], data: Buffer.from("replacement fixture") })] }).compileToV0Message());
    const prepared = { transaction: Buffer.from(tx.serialize()).toString("base64"), wallet: OWNER, position: source, expiresAt: start + 10000000, lastValidBlockHeight: 1000 };
    mocks.customQuote.mockResolvedValue({ success: true, message: "verified", exitRaw: "100000000", harvestRaw: "5000000", quoteSymbol: "SOL", prepared });
    mocks.replacementOpen.mockResolvedValue({ success: true, message: "verified", replacementTarget: target, replacementLower: -34, prepared: { ...prepared, position: target } });
    mocks.sign.mockImplementation(async (_id, rpc) => {
      const signed = VersionedTransaction.deserialize(Buffer.from(rpc.params.transaction, "base64"));
      signed.signatures[0] = new Uint8Array(64).fill(3);
      return { data: { signed_transaction: Buffer.from(signed.serialize()).toString("base64") } };
    });
    mocks.replacementReceipt.mockImplementation(async (_c, row) => row.replacement.phase === "closing" ? { ...row.replacement, phase: "ready", closeSignature: row.last_signature, budgetRaw: "95000000" } : { ...row.replacement, phase: "completed", openSignature: row.last_signature });
    const pass = async (time = start) => { const spy = vi.spyOn(Date, "now").mockReturnValue(time); try { return await h.pass(time, true); } finally { spy.mockRestore(); } };
    return { h, pass, protection };
  }
  it("closes >70 bins once, then opens 69 with the confirmed budget and preserves controls", async () => {
    const { h, pass, protection } = replacementHarness();
    expect(await pass()).toBe(1);
    expect(mocks.customQuote.mock.calls[0]?.[2]).toMatchObject({ mode: "replace-close", maxImpactPct: 1.5 });
    expect(h.states.get(source)?.replacement).toMatchObject({ phase: "ready", budgetRaw: "95000000" });
    expect(h.states.get(source)?.protection).toMatchObject({ initialRaw: protection.initialRaw, takeProfit: protection.takeProfit, earnedRaw: "7000000", peakRaw: "162000000", trailingFloorRaw: "149600000", status: "watching" });
    mocks.custom.mockResolvedValue([]); // Source absent from discovery after the confirmed close.
    expect(await pass(start + 120000)).toBe(1);
    expect(mocks.replacementOpen.mock.calls[0]?.[1]).toMatchObject({ source, budgetRaw: "95000000" });
    expect(mocks.customQuote).toHaveBeenCalledTimes(1);
    expect(h.states.get(target)?.protection).toEqual(h.states.get(source)?.protection);
    expect(h.states.get(source)?.replacement?.phase).toBe("completed");
    expect(await pass(start + 240000)).toBe(0);
    expect(h.send).toHaveBeenCalledTimes(2);
  });
  it("a failed close intent cannot capture a later ordinary fee harvest", async () => {
    const { h, pass } = replacementHarness();
    const signing = mocks.sign.getMockImplementation()!;
    mocks.sign.mockRejectedValue(new Error("signing failed"));
    await pass();
    expect(h.states.get(source)?.replacement?.phase).toBe("closing");
    mocks.sign.mockImplementation(signing);
    mocks.custom.mockResolvedValue([{ position: source, pool, program: "dlmm", quote: "SOL", pair: "BOOL / SOL", lowerBinId: 0, upperBinId: 70, outOfRange: false, paused: false }]);
    mocks.receipt.mockImplementation(async (_c, row) => ({ protection: { ...row.protection, earnedRaw: "7000000" } }));
    expect(await pass(start + 120000)).toBe(1);
    expect(h.states.get(source)?.replacement).toBeNull();
    expect(h.states.get(source)?.state).toBe("confirmed");
    expect(h.states.get(source)?.protection?.earnedRaw).toBe("7000000");
    expect(mocks.replacementReceipt).not.toHaveBeenCalled();
    expect(mocks.customQuote.mock.calls[1]?.[2]?.mode).toBe("harvest");
  });
  it("keeps 69 and 70-bin positions on the existing same-position rebalance", async () => {
    for (const width of [69, 70]) {
      const { pass, h } = replacementHarness(width);
      mocks.customQuote.mockClear(); await pass();
      expect(mocks.customQuote.mock.calls[0]?.[2]?.mode).toBe("rebalance");
      expect(h.states.get(source)?.replacement).toBeUndefined();
    }
  });
  it("does not reopen while a close receipt is ambiguous", async () => {
    const { h, pass } = replacementHarness();
    h.statuses.mockResolvedValue({ value: [{ err: null, confirmationStatus: "processed" }] });
    await pass(); await pass(start + 120000);
    expect(h.states.get(source)?.state).toBe("pending");
    expect(mocks.replacementOpen).not.toHaveBeenCalled();
    expect(mocks.customQuote).toHaveBeenCalledTimes(1);
  });
  it("holds an unavailable opening without repeating the confirmed close", async () => {
    const { h, pass } = replacementHarness(); await pass();
    mocks.custom.mockResolvedValue([]);
    mocks.replacementOpen.mockResolvedValue({ success: false, message: "No liquidity" });
    await pass(start + 120000); await pass(start + 240000);
    expect(h.states.get(source)?.replacement?.phase).toBe("ready");
    expect(mocks.customQuote).toHaveBeenCalledTimes(1);
    expect(h.send).toHaveBeenCalledTimes(1);
  });
  it("a confirmed opening with temporarily unavailable metadata cannot duplicate the deposit", async () => {
    const { h, pass } = replacementHarness(); await pass();
    mocks.custom.mockResolvedValue([]);
    mocks.replacementReceipt.mockRejectedValue(new Error("metadata unavailable"));
    await pass(start + 120000); await pass(start + 240000);
    expect(h.states.get(source)?.state).toBe("pending");
    expect(mocks.replacementOpen).toHaveBeenCalledTimes(1);
    expect(h.send).toHaveBeenCalledTimes(2);
  });
});
