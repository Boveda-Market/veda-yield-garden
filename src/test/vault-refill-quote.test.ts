import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { depositPortion } from "@/lib/deposit-funding";

const m = vi.hoisted(() => ({ balance: vi.fn(), positions: vi.fn(), trading: vi.fn(), build: vi.fn(), history: vi.fn(), signatures: vi.fn(), cache: vi.fn() }));
vi.mock("@tanstack/react-start", () => ({ createServerFn: () => ({ middleware() { return this; }, inputValidator() { return this; }, handler(fn: unknown) { return fn; } }) }));
vi.mock("@/lib/privy-auth.middleware", () => ({ requirePrivyAuth: {} }));
vi.mock("@/lib/trade-guard.server", () => ({ assertTradingWallet: m.trading }));
vi.mock("@/lib/solana-read.server", () => ({ heliusConnection: () => ({ getBalance: m.balance, getSignaturesForAddress: m.signatures }) }));
vi.mock("@/lib/dlmm.server", () => ({ readDlmmPositions: m.positions }));
vi.mock("@/lib/affiliate.server", () => ({ buildGasRefill: m.build }));
vi.mock("@/lib/meteora-history.server", () => ({ readMeteoraHistory: m.history }));
vi.mock("@/integrations/supabase/client.server", () => ({ supabaseAdmin: { from: () => ({ select: () => ({ eq: () => ({ limit: m.cache }) }) }) } }));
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
  m.signatures.mockResolvedValue([{ signature: "existing-transaction" }]);
  m.cache.mockResolvedValue({ data: [] });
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
  it("starts position verification while the wallet balance is still pending", async () => {
    let finish!: (balance: number) => void;
    m.balance.mockReset().mockReturnValueOnce(new Promise<number>((resolve) => { finish = resolve; })).mockResolvedValue(1_000_000_000);
    const pending = invoke();
    await vi.waitFor(() => expect(m.positions).toHaveBeenCalledOnce());
    finish(43_716_292);
    expect(await pending).toMatchObject({ success: false, ready: true });
  });
  it("skips historical scanning for a verified transaction-free wallet without changing its reserve price", async () => {
    m.balance.mockReset().mockResolvedValueOnce(0).mockResolvedValue(1_000_000_000);
    m.positions.mockResolvedValue([]);
    m.signatures.mockResolvedValue([]);
    expect(await invoke()).toMatchObject({ success: true, lamports: "65000000", chargeMicro: "1611645", transaction: null });
    expect(m.signatures).toHaveBeenCalledWith(expect.anything(), { limit: 1 }, "finalized");
    expect(m.cache).not.toHaveBeenCalled();
    expect(m.history).not.toHaveBeenCalled();
    expect(m.build).not.toHaveBeenCalled();
  });
  it.each(["existing", "failed"])("does not infer a new wallet from zero balance when the history check is %s", async (state) => {
    m.balance.mockReset().mockResolvedValueOnce(0).mockResolvedValue(1_000_000_000);
    m.positions.mockResolvedValue([]);
    if (state === "failed") m.signatures.mockRejectedValue(new Error("history unavailable"));
    expect(await invoke()).toMatchObject({ success: true, lamports: "65000000", chargeMicro: "1611645" });
    expect(m.cache).toHaveBeenCalledOnce();
    expect(m.build).not.toHaveBeenCalled();
  });
  it("starts the price lookup before the treasury balance finishes", async () => {
    let finish!: (balance: number) => void;
    m.balance.mockReset().mockResolvedValueOnce(0).mockReturnValueOnce(new Promise<number>((resolve) => { finish = resolve; }));
    m.positions.mockResolvedValue([]);
    m.signatures.mockResolvedValue([]);
    const pending = invoke();
    await vi.waitFor(() => expect(fetch).toHaveBeenCalledOnce());
    expect(m.signatures).toHaveBeenCalledOnce();
    expect(m.build).not.toHaveBeenCalled();
    finish(1_000_000_000);
    expect(await pending).toMatchObject({ success: true, chargeMicro: "1611645" });
  });
  it("still blocks an unfunded treasury even for a transaction-free wallet", async () => {
    m.balance.mockReset().mockResolvedValue(0);
    m.positions.mockResolvedValue([]);
    m.signatures.mockResolvedValue([]);
    expect(await invoke()).toMatchObject({ success: false });
    expect(m.build).not.toHaveBeenCalled();
  });
});
describe("play reserve quote and signing", () => {
  const play = (quoteOnly: boolean) => (prepareGasRefill as unknown as (args: { data: { wallet: string; activation: true; play: true; quoteOnly: boolean }; context: { privyUserId: string } }) => Promise<Result>)({ data: { wallet, activation: true, play: true, quoteOnly }, context: { privyUserId: "owner" } });
  it.each([0, 5_000_000])("uses the 0.01 SOL target for both quote and signed refill from %s", async (balance) => {
    m.balance.mockReset().mockResolvedValueOnce(balance).mockResolvedValueOnce(1_000_000_000).mockResolvedValueOnce(balance).mockResolvedValue(1_000_000_000);
    const quote = await play(true), signed = await play(false);
    const missing = 10_000_000 - balance;
    expect(quote).toMatchObject({ success: true, lamports: String(missing), chargeMicro: "1611645", transaction: null });
    expect(signed).toMatchObject({ success: true, lamports: quote.lamports, chargeMicro: quote.chargeMicro, transaction: "signed-treasury-bytes" });
    expect(m.build.mock.calls[0]?.slice(3, 6)).toEqual([wallet, BigInt(missing), 1_611_645n]);
    expect(m.trading).toHaveBeenCalledWith("owner", wallet);
  });
  it("charges nothing when the play reserve is already ready", async () => {
    m.balance.mockReset().mockResolvedValue(10_000_000);
    expect(await play(true)).toMatchObject({ success: false, ready: true });
    expect(m.build).not.toHaveBeenCalled(); expect(fetch).not.toHaveBeenCalled();
  });
});
