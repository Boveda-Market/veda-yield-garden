// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";
import { webcrypto } from "node:crypto";

const mock = vi.hoisted(() => ({ row: null as Record<string, unknown> | null, guard: vi.fn(), error: null as object | null }));
vi.mock("@/lib/trade-guard.server", () => ({ assertTradingWallet: mock.guard, assertReadableWallet: vi.fn() }));
vi.mock("@/integrations/supabase/client.server", () => ({ supabaseAdmin: { from: () => {
  const query = { select: () => query, eq: () => query, maybeSingle: async () => ({ data: mock.row, error: mock.error }) };
  return query;
} } }));
import { resumeGiftClaim } from "@/lib/vault-gifts.server";

beforeEach(() => {
  vi.stubGlobal("crypto", webcrypto);
  mock.guard.mockReset().mockResolvedValue(undefined);
  mock.error = null;
  mock.row = { status: "claimed", claimed_by_privy_id: "recipient", claimed_wallet: "wallet", claim_signature: "claim", vault_id: "nvda", amount_micro: "5000000" };
});
describe("private gift recovery", () => {
  it("restores only a confirmed claim for the original recipient and wallet", async () => {
    expect(await resumeGiftClaim("recipient", "token", "wallet")).toEqual({ wallet: "wallet", vaultId: "nvda", amountMicro: "5000000", claimSignature: "claim", claimConfirmed: true, recoveredClaim: true });
    expect(mock.guard).toHaveBeenCalledWith("recipient", "wallet");
  });
  it.each([["stranger", "wallet"], ["recipient", "other-wallet"]])("refuses a different account or wallet (%s, %s)", async (account, wallet) => {
    expect(await resumeGiftClaim(account, "token", wallet)).toBeNull();
  });
  it.each(["pending", "claiming", "cancelled", "review"])("does not turn %s into a confirmed claim", async (status) => {
    mock.row = { ...mock.row, status };
    expect(await resumeGiftClaim("recipient", "token", "wallet")).toBeNull();
  });
  it("fails closed if the wallet verification fails", async () => {
    mock.guard.mockRejectedValue(new Error("not linked"));
    await expect(resumeGiftClaim("recipient", "token", "wallet")).rejects.toThrow("not linked");
  });
  it("fails closed on a lookup error or missing receipt", async () => {
    mock.error = { message: "unavailable" };
    await expect(resumeGiftClaim("recipient", "token", "wallet")).rejects.toThrow("gift lookup");
    mock.error = null;
    mock.row = { ...mock.row, claim_signature: null };
    expect(await resumeGiftClaim("recipient", "token", "wallet")).toBeNull();
  });
});