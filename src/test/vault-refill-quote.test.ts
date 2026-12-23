import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { depositPortion } from "@/lib/deposit-funding";

const m = vi.hoisted(() => ({ balance: vi.fn(), positions: vi.fn(), trading: vi.fn(), build: vi.fn(), history: vi.fn() }));
vi.mock("@tanstack/react-start", () => ({ createServerFn: () => ({ middleware() { return this; }, inputValidator() { return this; }, handler(fn: unknown) { return fn; } }) }));
vi.mock("@/lib/privy-auth.middleware", () => ({ requirePrivyAuth: {} }));
vi.mock("@/lib/trade-guard.server", () => ({ assertTradingWallet: m.trading }));
vi.mock("@/lib/solana-read.server", () => ({ heliusConnection: () => ({ getBalance: m.balance }) }));
vi.mock("@/lib/dlmm.server", () => ({ readDlmmPositions: m.positions }));
vi.mock("@/lib/affiliate.server", () => ({ buildGasRefill: m.build }));
vi.mock("@/lib/meteora-history.server", () => ({ readMeteoraHistory: m.history }));
vi.mock("@/integrations/supabase/client.server", () => ({ supabaseAdmin: { from: () => ({ select: () => ({ eq: () => ({ limit: async () => ({ data: [] }) }) }) }) } }));
import { prepareGasRefill } from "@/lib/gas-refill.functions";

const wallet = "AWphFtECnX66LCbA2wUFfsRpteH6VvYLS2fteNAwyNV7";
type Result = { success: boolean; ready?: boolean; lamports?: string; chargeMicro?: string; transaction?: string | null };
const invoke = (quoteOnly = true, vault = "btc") => (prepareGasRefill as unknown as (args: { data: { wallet: string; activation: true; vault: string; quoteOnly: boolean }; context: { privyUserId: string } }) => Promise<Result>)({ data: { wallet, activation: true, vault, quoteOnly }, context: { privyUserId: "owner" } });

beforeEach(() => {
  vi.resetAllMocks();
  vi.stubEnv("HELIUS_API_KEY", "test-only");
  vi.stubEnv("AFFILIATE_PAYOUT_SECRET_KEY", "test-only");
  m.balance.mockResolvedValueOnce(43_716_292).mockResolvedValue(1_000_000_000);
  m.positions.mockResolvedValue([{ vaultId: "btc", locked: false }]);
  m.history.mockResolvedValue({ records: [], next: null });
  m.build.mockResolvedValue("signed-treasury-bytes");
  vi.stubGlobal("fetch", vi.fn().mockImplementation(async () => new Response(JSON.stringify({ outAmount: "1237859" }))));
});
afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); });

describe("verified existing-vault reserve quote and preparation", () => {
  it.each([true, false])("keeps the observed $2.098815 fully depositable, quoteOnly=%s", async (quoteOnly) => {
    const result = await invoke(quoteOnly);
    expect(result).toMatchObject({ success: false, ready: true });
    expect(depositPortion(2_098_815n, result.ready ? 0n : BigInt(result.chargeMicro ?? "0"), 100n)).toBe(2_098_815n);
    expect(m.trading).toHaveBeenCalledWith("owner", wallet);
    expect(m.positions).toHaveBeenCalledTimes(1);
    expect(m.build).not.toHaveBeenCalled();
    expect(fetch).not.toHaveBeenCalled();
  });
  it("still quotes opening rent when only another vault is open", async () => {
    m.positions.mockResolvedValue([{ vaultId: "trump", locked: false }]);
    expect(await invoke()).toMatchObject({ success: true, lamports: "21283708", chargeMicro: "1611645" });
    expect(m.positions).toHaveBeenCalledTimes(1);
  });
  it("uses the same 0.01 SOL floor for quote and signed refill below the minimum", async () => {
    m.balance.mockReset().mockResolvedValueOnce(5_000_000).mockResolvedValueOnce(1_000_000_000).mockResolvedValueOnce(5_000_000).mockResolvedValue(1_000_000_000);
    const quote = await invoke();
    const prepared = await invoke(false);
    expect(quote).toMatchObject({ success: true, lamports: "5000000", chargeMicro: "1611645", transaction: null });
    expect(prepared).toMatchObject({ success: true, lamports: quote.lamports, chargeMicro: quote.chargeMicro, transaction: "signed-treasury-bytes" });
    expect(m.build.mock.calls[0]?.slice(3, 6)).toEqual([wallet, 5_000_000n, 1_611_645n]);
  });
  it("does not offer a smaller reserve when position verification fails", async () => {
    m.positions.mockRejectedValue(new Error("read unavailable"));
    expect(await invoke()).toMatchObject({ success: false });
    expect(m.build).not.toHaveBeenCalled();
    expect(fetch).not.toHaveBeenCalled();
  });
});