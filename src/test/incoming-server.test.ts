import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { USDC_MINT } from "@/lib/solana-data";
import { activeIncoming, activeIncomingList, cancelIncoming, followIncoming } from "@/lib/incoming-deposit.server";
const m = vi.hoisted(() => ({ tx: vi.fn(), balance: vi.fn(), alert: vi.fn(), rows: [] as Record<string, unknown>[] }));
vi.mock("@tanstack/react-start/server", () => ({ getRequestHeader: () => null }));
vi.mock("@/lib/helius.server", () => ({ heliusConnection: () => ({ getParsedTransaction: m.tx, getParsedTokenAccountsByOwner: m.balance }) }));
vi.mock("@/lib/telegram.server", () => ({ userAlert: m.alert }));
vi.mock("@/integrations/supabase/client.server", () => ({ supabaseAdmin: { from: () => {
  const filters: [string, unknown][] = []; let changes: Record<string, unknown> | null = null;
  const result = () => { const found = m.rows.filter((row) => filters.every(([key, value]) => row[key] === value)); if (changes) for (const row of found) Object.assign(row, changes); return found.map((r) => ({ ...r })); };
  const builder = {
    select: (_s: string) => builder,
    eq: (key: string, value: unknown) => { filters.push([key, value]); return builder; },
    update: (data: Record<string, unknown>) => { changes = data; return builder; },
    or: (_s: string) => builder,
    order: (_column: string, _options: { ascending: boolean }) => builder,
    limit: (_count: number) => builder,
    single: async () => ({ data: result()[0] ?? null, error: null }),
    maybeSingle: async () => ({ data: result()[0] ?? null, error: null }),
    then: (resolve: (r: { data: Record<string, unknown>[]; error: null }) => unknown) => Promise.resolve({ data: result(), error: null }).then(resolve),
  }; return builder;
} } }));
const wallet = "7eAb9SwyxdZj6jr88pMAnGAG41iPgMNa67xGT377zFT7", address = "11111111111111111111111111111111";
const hash = "1".repeat(88);
const row = { id: "row", privy_user_id: "owner", wallet, source: "venmo", mode: "pyusd", quote_id: "quote", shift_id: "shift", deposit_address: address, deposit_amount: "25", settle_amount: "24.5", baseline_micro: null, received_micro: null, settle_hash: null, status: "waiting", credited: false, closed: false, notified: false, notification_lock_until: null, expires_at: "2026-11-28T23:00:00.000Z" };
const shift = { id: "shift", depositCoin: "PYUSD", depositNetwork: "solana", settleCoin: "USDC", settleNetwork: "solana", depositAddress: address, settleAddress: wallet, refundAddress: wallet, depositAmount: "25", settleAmount: "24.5", expiresAt: row.expires_at, status: "settled", settleHash: hash };
const receipt = { meta: { err: null, preTokenBalances: [], postTokenBalances: [{ accountIndex: 1, mint: USDC_MINT, owner: wallet, uiTokenAmount: { amount: "24500000", decimals: 6 } }] } };
beforeEach(() => { vi.clearAllMocks(); vi.stubEnv("SIDESHIFT_ACCOUNT_ID", "test-affiliate"); vi.stubEnv("SIDESHIFT_SECRET", "x".repeat(32)); vi.stubEnv("HELIUS_API_KEY", "test-only"); m.rows = [{ ...row }]; vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify(shift), { status: 200 }))); m.tx.mockResolvedValue(null); m.alert.mockResolvedValue(true); });
afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); });
describe("provider tracking never invents available dollars", () => {
  it("keeps active addresses independent by source for the same owner and wallet", async () => {
    m.rows = [{ ...row }, { ...row, id: "paypal-row", source: "paypal", shift_id: "paypal-shift" }];
    expect((await activeIncoming("owner", wallet, "paypal"))?.id).toBe("paypal-row");
    expect((await activeIncoming("owner", wallet, "venmo"))?.id).toBe("row");
    expect(await activeIncomingList("owner", wallet)).toHaveLength(2);
    expect(await activeIncomingList("stranger", wallet)).toHaveLength(0);
  });
  it("discards only the owner's unsent quote persistently without claiming a provider cancellation", async () => {
    vi.mocked(fetch).mockImplementation(async () => new Response(JSON.stringify({ ...shift, status: "waiting", settleHash: null }), { status: 200 }));
    expect(await cancelIncoming("row", "owner")).toEqual({ cancelled: true });
    expect(m.rows[0]?.['closed']).toBe(true); expect(m.rows[0]?.['credited']).toBe(false);
    expect(m.rows[0]?.['shift_id']).toBe("shift");
    expect(vi.mocked(fetch).mock.calls.every(([, init]) => init?.method === "GET")).toBe(true);
  });
  it("cannot discard another account's quote", async () => {
    await expect(cancelIncoming("row", "stranger")).rejects.toThrow("No se encontró");
    expect(m.rows[0]?.['closed']).toBe(false);
  });
  it("does not discard an order already processing", async () => {
    await expect(cancelIncoming("row", "owner")).rejects.toThrow("en proceso");
    expect(m.rows[0]?.['closed']).toBe(false);
  });
  it("still verifies and credits a late payment after discarding a quote", async () => {
    m.rows = [{ ...row, closed: true }]; m.tx.mockResolvedValue(receipt);
    const result = await followIncoming("row", "owner");
    expect(result.credited).toBe(true); expect(result.received_micro).toBe("24500000");
    expect(m.alert).toHaveBeenCalledOnce();
  });
  it("open-amount orders credit whatever amount the person sent, verified on-chain", async () => {
    m.rows = [{ ...row, quote_id: null, deposit_amount: null, settle_amount: null }]; m.tx.mockResolvedValue({ meta: { err: null, preTokenBalances: [], postTokenBalances: [{ accountIndex: 1, mint: USDC_MINT, owner: wallet, uiTokenAmount: { amount: "42100000", decimals: 6 } }] } });
    vi.mocked(fetch).mockResolvedValue(new Response(JSON.stringify({ ...shift, depositAmount: "43", settleAmount: "42.1", depositMin: "10" }), { status: 200 }));
    const r = await followIncoming("row", "owner");
    expect(r.credited).toBe(true); expect(r.received_micro).toBe("42100000"); expect(r.deposit_amount).toBe("43");
  });
  it("open-amount orders still reject a different destination", async () => {
    m.rows = [{ ...row, quote_id: null, deposit_amount: null, settle_amount: null }];
    vi.mocked(fetch).mockResolvedValue(new Response(JSON.stringify({ ...shift, status: "waiting", depositAmount: null, settleAmount: null, settleAddress: address }), { status: 200 }));
    await expect(followIncoming("row", "owner")).rejects.toThrow("La orden no coincide");
  });
  it("scopes each lookup to the authenticated owner", async () => {
    await expect(followIncoming("row", "stranger")).rejects.toThrow("No se encontró"); expect(fetch).not.toHaveBeenCalled();
  });
  it("does not credit a sent status without finalized chain evidence", async () => {
    const r = await followIncoming("row", "owner"); expect(r.credited).toBe(false); expect(r.closed).toBe(false); expect(m.alert).not.toHaveBeenCalled();
  });
  it("rejects mismatched provider destinations", async () => {
    vi.mocked(fetch).mockResolvedValue(new Response(JSON.stringify({ ...shift, settleAddress: address }), { status: 200 }));
    await expect(followIncoming("row", "owner")).rejects.toThrow("La orden no coincide"); expect(m.tx).not.toHaveBeenCalled();
  });
  it("never credits a failed settlement transaction", async () => {
    m.tx.mockResolvedValue({ meta: { ...receipt.meta, err: { InstructionError: [0, "failure"] } } });
    expect((await followIncoming("row", "owner")).credited).toBe(false);
  });
  it("credits exact confirmed USDC and notifies once", async () => {
    m.tx.mockResolvedValue(receipt); await followIncoming("row", "owner");
    expect(m.rows[0]?.['credited']).toBe(true); expect(m.rows[0]?.['received_micro']).toBe("24500000");
    expect(m.rows[0]?.['notified']).toBe(true); await followIncoming("row", "owner"); expect(m.alert).toHaveBeenCalledOnce();
  });
  it("leaves a failed Telegram delivery retryable", async () => {
    m.tx.mockResolvedValue(receipt); m.alert.mockResolvedValue(false); await followIncoming("row", "owner");
    expect(m.rows[0]?.['notified']).toBe(false); m.alert.mockResolvedValue(true); await followIncoming("row", "owner"); expect(m.alert).toHaveBeenCalledTimes(2);
  });
  it("keeps PYUSD refunds distinct from spendable USDC", async () => {
    vi.mocked(fetch).mockResolvedValue(new Response(JSON.stringify({ ...shift, status: "refunded", settleHash: null }), { status: 200 }));
    const r = await followIncoming("row", "owner"); expect(r.closed).toBe(true); expect(r.credited).toBe(false); expect(m.tx).not.toHaveBeenCalled();
  });
  it("direct deposits require a finalized balance increase, not a swap or operations reserve", async () => {
    m.rows = [{ ...row, mode: "direct", source: "coinbase", baseline_micro: "5000000" }];
    m.balance.mockResolvedValue({ value: [{ account: { data: { parsed: { info: { mint: USDC_MINT, owner: wallet, tokenAmount: { amount: "30000000", decimals: 6 } } } } } }] });
    const r = await followIncoming("row", "owner");
    expect(r.credited).toBe(true); expect(r.received_micro).toBe("25000000"); expect(fetch).not.toHaveBeenCalled();
    expect(m.balance.mock.calls[0]?.[2]).toBe("finalized");
  });
  it("a stale poll cannot undo a receipt finalized by another poll", async () => {
    m.tx.mockImplementation(async () => { Object.assign(m.rows[0] ?? {}, { credited: true, closed: true, received_micro: "24500000" }); return null; });
    const r = await followIncoming("row", "owner"); expect(r.credited).toBe(true); expect(r.closed).toBe(true);
  });
});
