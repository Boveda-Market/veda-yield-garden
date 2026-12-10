// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";
import { Keypair, PublicKey, TransactionInstruction, TransactionMessage, VersionedTransaction, type Connection } from "@solana/web3.js";
import { Buffer } from "buffer";
import { autopilotAttemptKey, AUTOPILOT_POLICY_ID, AUTOPILOT_SIGNER_ID } from "@/lib/autopilot";
import { runAutopilot } from "@/lib/autopilot.server";
import type { PositionPilot } from "@/lib/autopilot-receipt.server";
import type { MonitorRow } from "@/lib/status-monitor";

const mocks = vi.hoisted(() => ({ read: vi.fn(), quote: vi.fn(), sign: vi.fn(), reinvest: vi.fn(), sweep: vi.fn(), credits: vi.fn() }));
vi.mock("@/lib/strategy-autopilot.server", () => ({ strategyCreditController: mocks.credits }));
vi.mock("@/lib/dlmm.server", () => ({ readDlmmPositions: mocks.read, simulateDlmmRebalance: mocks.quote, dlmmConfig: () => null }));
vi.mock("@/lib/autopilot-sweep.server", () => ({ autopilotSweep: mocks.sweep }));
vi.mock("@/lib/autopilot-policy.server", () => ({ autopilotFallingReinvestOn: mocks.reinvest }));
vi.mock("@/lib/privy-signer", async original => ({ ...await original<typeof import("@/lib/privy-signer")>(), privyWalletRpc: mocks.sign }));

const owner = Keypair.fromSeed(new Uint8Array(32).fill(7));
const wallet = owner.publicKey.toBase58();
const start = Date.now();
const iso = (time: number) => new Date(time).toISOString();
const transaction = new VersionedTransaction(new TransactionMessage({ payerKey: owner.publicKey, recentBlockhash: PublicKey.default.toBase58(), instructions: [new TransactionInstruction({ programId: new PublicKey("MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr"), keys: [], data: Buffer.from("boveda:autopilot") })] }).compileToV0Message());
const quote = () => ({ success: true, message: "verified", prepared: { wallet, transaction: Buffer.from(transaction.serialize()).toString("base64"), lastValidBlockHeight: 1000 } });
const pilot = (position: string, patch: Partial<PositionPilot> = {}): PositionPilot => ({ position, wallet, vault_id: position === "gta" ? "gta6" : "trump", state: "idle", last_attempt_at: null, last_rebalance_at: null, last_signature: null, last_result: null, last_gains_usd: null, gains_destination: "vault", last_valid_block_height: null, blockhash: null, submitted_at: null, ...patch });

function harness(withPair = false) {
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
  mocks.reinvest.mockResolvedValue(true);
  mocks.credits.mockResolvedValue(null);
});

describe("Independent position autopilots", () => {
  it("adds a verified $0.50 companion credit to Bitcoin and binds it before broadcasting", async () => {
    const h = harness(true), bind = vi.fn().mockResolvedValue(undefined), forRebalance = vi.fn().mockResolvedValue({ credit: 500_000n, floor: 20_000_000n, bind });
    mocks.read.mockResolvedValue([{ address: "btc", vaultId: "btc", outOfRange: true, locked: false }, { address: "trump", vaultId: "trump", outOfRange: false, locked: false }]);
    mocks.credits.mockResolvedValue({ forRebalance, reserved: () => true }); mocks.quote.mockResolvedValue(quote());
    expect(await h.pass()).toBe(1);
    expect(forRebalance.mock.calls[0]?.[1]?.address).toBe("trump");
    expect(mocks.quote.mock.calls[0]?.[2]).toMatchObject({ absorbUsdc: 500_000n, absorbUsdcFloor: 20_000_000n, reinvestFalling: true });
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
    expect(mocks.quote.mock.calls[1]?.[2]).toMatchObject({ maxImpactPct: 1.5, reinvestFalling: true, adaptiveSlippage: true, adaptivePriority: true });
  });
  it("retains the five-minute retry per position across reloads", async () => {
    const h = harness(); mocks.read.mockImplementation(async () => [{ address: "gta", vaultId: "gta6", outOfRange: true, locked: false }]);
    expect(await h.pass()).toBe(0); mocks.quote.mockResolvedValue(quote());
    expect(await h.pass(start + 4 * 60_000, true)).toBe(0); expect(mocks.quote).toHaveBeenCalledTimes(1);
    expect(await h.pass(start + 5 * 60_000, true)).toBe(1);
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
    mocks.quote.mockResolvedValue({ ...quote(), direction: "down", gainsAddedUsd: "0.00", gainsKeptUsd: "6.20" });
    expect(await h.pass()).toBe(1);
    const text = h.alert.mock.calls[0]?.[1] as string;
    expect(text).toContain("↘️");
    expect(text).toContain("Comisiones reinvertidas");
    expect(text).toContain("+$0.00");
    expect(text).toContain("Llegó a disponible");
    expect(text).toContain("+$6.20");
    expect(h.states.get("trump")?.last_result).toContain("·d=down ·a=0.00 ·k=6.20");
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
