import { beforeEach, describe, expect, it, vi } from "vitest";
import { autopilotAttemptKey, AUTOPILOT_MAX_IMPACT_PCT, AUTOPILOT_POLICY_ID, AUTOPILOT_SIGNER_ID } from "@/lib/autopilot";
import { runAutopilot } from "@/lib/autopilot.server";
import type { MonitorRow } from "@/lib/status-monitor";
import type { Connection } from "@solana/web3.js";

const mocks = vi.hoisted(() => ({ read: vi.fn(), quote: vi.fn(), sign: vi.fn(), reinvest: vi.fn() }));
vi.mock("@/lib/dlmm.server", () => ({ readDlmmPositions: mocks.read, simulateDlmmRebalance: mocks.quote, dlmmConfig: () => null }));
vi.mock("@/lib/autopilot-sweep.server", () => ({ autopilotSweep: vi.fn() }));
vi.mock("@/lib/autopilot-policy.server", () => ({ autopilotFallingReinvestOn: mocks.reinvest }));
vi.mock("@/lib/privy-signer", async (original) => ({ ...await original<typeof import("@/lib/privy-signer")>(), privyWalletRpc: mocks.sign }));
vi.mock("@solana/web3.js", () => ({
  PublicKey: class { constructor(public value: string) {} },
  VersionedTransaction: { deserialize: () => ({ message: {
    staticAccountKeys: [{ toBase58: () => "wallet" }, { toBase58: () => "MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr" }],
    compiledInstructions: [{ programIdIndex: 1, data: [], accountKeyIndexes: [] }], addressTableLookups: [],
  } }) },
}));

const start = Date.parse("2026-11-29T12:00:00Z");
const iso = (now: number) => new Date(now).toISOString();

function harness() {
  const rows = new Map<string, MonitorRow>();
  const persisted = new Map<string, MonitorRow>();
  for (const address of ["gta", "trump"]) {
    const row = { service: `range:${address}`, first_down_at: iso(start - 30 * 60_000), operator_alerted: false, public_alerted: false };
    rows.set(row.service, row); persisted.set(row.service, row);
  }
  const enrollment = { wallet: "wallet", wallet_id: "embedded", privy_user_id: "user", enabled: true, last_attempt_at: iso(start), last_rebalance_at: null, last_signature: null as string | null, last_result: null as string | null };
  let failPersistence = false;
  const db = { from: (table: string) => ({
    select: () => ({ eq: () => ({ limit: async () => ({ data: [{ ...enrollment }] }) }) }),
    update: (patch: object) => ({ eq: async () => { Object.assign(enrollment, patch); return { error: null }; } }),
    upsert: async (row: MonitorRow) => {
      if (failPersistence && row.service.startsWith("autopilot:attempt:")) return { error: { message: "unavailable" } };
      persisted.set(row.service, row); return { error: null };
    },
    delete: () => ({ eq: async (_: string, key: string) => { persisted.delete(key); return { error: null }; } }),
  }) };
  const statuses = vi.fn().mockResolvedValue({ value: [{ err: null, confirmationStatus: "confirmed" }] });
  const send = vi.fn().mockResolvedValue("signature");
  const alert = vi.fn().mockResolvedValue(undefined);
  const pass = (now = start, reload = false) => runAutopilot({ db, connection: { getSignatureStatuses: statuses, sendRawTransaction: send } as unknown as Connection, rows: reload ? new Map(persisted) : rows, now, alert, vaultName: id => id });
  return { pass, persisted, enrollment, statuses, send, alert, failWrites: () => { failPersistence = true; } };
}

beforeEach(() => {
  vi.resetAllMocks();
  vi.stubEnv("PRIVY_APP_SECRET", "test-only"); vi.stubEnv("PRIVY_AUTOPILOT_KEY_SEED", "test-only");
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => ({ additional_signers: [{ signer_id: AUTOPILOT_SIGNER_ID, override_policy_ids: [AUTOPILOT_POLICY_ID] }] }) }));
  mocks.read.mockResolvedValue(["gta", "trump"].map(address => ({ address, vaultId: address === "gta" ? "gta6" : "trump", outOfRange: true, locked: false })));
  mocks.quote.mockImplementation(async (_connection, input) => input.position === "gta" ? { success: false, message: "No liquidity" } : { success: true, prepared: { wallet: "wallet", transaction: "AA==" } });
  mocks.sign.mockResolvedValue({ data: { signed_transaction: "AA==" } });
  mocks.reinvest.mockResolvedValue(true);
});

describe("Autopilot position-isolated retries", () => {
  it("confirms TRUMP even when GTA6 fails and the wallet timestamp is recent", async () => {
    const h = harness();
    expect(await h.pass()).toBe(1);
    expect(mocks.quote.mock.calls.map(call => call[1].position)).toEqual(["gta", "trump"]);
    expect(h.send).toHaveBeenCalledTimes(1);
    expect(h.alert).toHaveBeenCalledTimes(1);
    expect(h.persisted.has(autopilotAttemptKey("gta"))).toBe(true);
    expect(h.persisted.has(autopilotAttemptKey("trump"))).toBe(false);
    expect(mocks.quote.mock.calls[1]?.[2]).toMatchObject({ maxImpactPct: 1.5, reinvestFalling: true, adaptiveSlippage: true, adaptivePriority: true });
    expect(AUTOPILOT_MAX_IMPACT_PCT).toBe(1.5);
  });
  it("persists the individual five-minute wait across cron runs and retries when liquidity returns", async () => {
    const h = harness();
    mocks.read.mockResolvedValue([{ address: "gta", vaultId: "gta6", outOfRange: true, locked: false }]);
    expect(await h.pass()).toBe(0);
    mocks.quote.mockResolvedValue({ success: true, prepared: { wallet: "wallet", transaction: "AA==" } });
    expect(await h.pass(start + 4 * 60_000, true)).toBe(0);
    expect(mocks.quote).toHaveBeenCalledTimes(1);
    expect(await h.pass(start + 5 * 60_000, true)).toBe(1);
    expect(h.send).toHaveBeenCalledTimes(1);
  });
  it("continues to the next position when preparation throws", async () => {
    const h = harness();
    mocks.quote.mockRejectedValueOnce(new Error("provider unavailable"));
    expect(await h.pass()).toBe(1);
    expect(mocks.quote).toHaveBeenCalledTimes(2);
  });
  it("does not prepare or sign if the attempt could not be persisted", async () => {
    const h = harness(); h.failWrites();
    expect(await h.pass()).toBe(0);
    expect(mocks.quote).not.toHaveBeenCalled(); expect(mocks.sign).not.toHaveBeenCalled();
  });
  it("does not overwrite a pending confirmation with another position", async () => {
    const h = harness();
    h.enrollment.last_signature = "pending"; h.enrollment.last_result = "Enviada; confirmando… ·v=gta6";
    h.statuses.mockResolvedValue({ value: [null] });
    expect(await h.pass()).toBe(0);
    expect(mocks.quote).not.toHaveBeenCalled(); expect(h.send).not.toHaveBeenCalled();
    expect(h.enrollment.last_signature).toBe("pending");
  });
});