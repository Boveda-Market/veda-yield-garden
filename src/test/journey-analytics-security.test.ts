import { beforeEach, describe, expect, it, vi } from "vitest";
const mocks = vi.hoisted(() => ({ verify: vi.fn(), admin: vi.fn(), rpc: vi.fn(), existing: vi.fn(), tx: vi.fn(), ownership: vi.fn(), decode: vi.fn() }));
vi.mock("@tanstack/react-start", () => ({ createServerFn: () => ({ inputValidator: () => ({ handler: (fn: unknown) => fn }) }) }));
vi.mock("@/lib/account-profile.server", () => ({ verifiedPrivyId: mocks.verify }));
vi.mock("@/lib/affiliate.functions", () => ({ payoutAdmin: mocks.admin }));
vi.mock("@/integrations/supabase/client.server", () => ({ supabaseAdmin: { rpc: mocks.rpc, from: () => ({ select: () => ({ eq: () => ({ maybeSingle: mocks.existing }) }) }) } }));
vi.mock("@/lib/solana-read.server", () => ({ MAX_TX_VERSION: 1, heliusConnection: () => ({ getParsedTransaction: mocks.tx }) }));
vi.mock("@/lib/trade-guard.server", () => ({ assertReadableWallet: mocks.ownership }));
vi.mock("@/lib/meteora-history.server", () => ({ decodeMeteoraRecords: mocks.decode }));
import { getJourneyAnalytics, recordJourneyObservation } from "@/lib/journey-analytics.functions";
const record = recordJourneyObservation as unknown as (input: { data: Record<string, unknown> }) => Promise<{ ok: boolean }>;
const summary = getJourneyAnalytics as unknown as (input: { data: { token: string } }) => Promise<{ success: boolean }>;
const observation = { token: "verified-token", moment: "guide", source: "wallet", guided: true, completed: false };
beforeEach(() => { vi.resetAllMocks(); mocks.verify.mockResolvedValue("did:privy:test-reader"); mocks.rpc.mockResolvedValue({ error: null }); mocks.existing.mockResolvedValue({ data: null, error: null }); });
describe("journey analytics permissions", () => {
  it("does not persist an unverified account", async () => {
    mocks.verify.mockRejectedValue(new Error("invalid"));
    expect(await record({ data: observation })).toEqual({ ok: false }); expect(mocks.rpc).not.toHaveBeenCalled();
  });
  it("requires operator verification before reading comparisons", async () => {
    mocks.admin.mockRejectedValue(new Error("forbidden"));
    expect((await summary({ data: { token: "not-admin" } })).success).toBe(false); expect(mocks.rpc).not.toHaveBeenCalled();
  });
  it("uses the server-verified subject rather than a client-selected account", async () => {
    await record({ data: observation }); expect(mocks.rpc).toHaveBeenCalledWith("record_journey_observation", expect.objectContaining({ p_user: "did:privy:test-reader" }));
  });
  it("does not count a deposit without independent transaction evidence", async () => {
    expect(await record({ data: { ...observation, moment: "deposit" } })).toEqual({ ok: false }); expect(mocks.rpc).not.toHaveBeenCalled();
  });
  it("does not attribute guidance first observed after a completed deposit", async () => {
    mocks.existing.mockResolvedValue({ data: { deposit_verified_at: "2026-12-06", guide_used_at: null }, error: null });
    expect(await record({ data: observation })).toEqual({ ok: true }); expect(mocks.rpc).not.toHaveBeenCalled();
  });
});