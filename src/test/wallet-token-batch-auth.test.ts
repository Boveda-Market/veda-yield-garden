// @vitest-environment node
import { beforeEach, expect, it, vi } from "vitest";
const mocks = vi.hoisted(() => ({ assertOwner: vi.fn(), read: vi.fn(), auth: { verified: true } }));
vi.mock("@/lib/privy-auth.middleware", () => ({ requirePrivyAuth: mocks.auth }));
vi.mock("@/lib/trade-guard.server", () => ({ assertReadableWallet: mocks.assertOwner }));
vi.mock("@/lib/wallet-token-balances.server", () => ({ readWalletTokenBalances: mocks.read }));
vi.mock("@/lib/wallet-actions", () => ({ SWAP_TOKENS: [{ mint: "allowed" }] }));
vi.mock("@tanstack/react-start", () => ({ createServerFn: () => {
  let auth: unknown;
  const builder = { middleware: (value: unknown) => { auth = value; return builder; }, inputValidator: (_parse: unknown) => builder, handler: (run: unknown) => ({ run, auth }) };
  return builder;
} }));
import { getWalletTokenBalances } from "@/lib/wallet-chain.functions";
const endpoint = getWalletTokenBalances as unknown as { auth: unknown; run: (input: { data: { wallet: string }; context: { privyUserId: string } }) => Promise<{ success: boolean; amounts?: Record<string, string>; error?: string }> };
beforeEach(() => { vi.clearAllMocks(); vi.stubEnv("HELIUS_API_KEY", "test-only"); });
it("requires the verified session and verifies ownership before spending provider quota", async () => {
  expect(endpoint.auth).toEqual([mocks.auth]);
  mocks.assertOwner.mockRejectedValueOnce(new Error("private detail"));
  expect(await endpoint.run({ data: { wallet: "other" }, context: { privyUserId: "account" } })).toEqual({ success: false, error: "No se pudo verificar tu billetera. Inténtalo de nuevo." });
  expect(mocks.assertOwner).toHaveBeenCalledWith("account", "other");
  expect(mocks.read).not.toHaveBeenCalled();
});
it("returns only admitted mint amounts for the verified wallet and sanitizes upstream failures", async () => {
  mocks.assertOwner.mockResolvedValue(undefined);
  mocks.read.mockResolvedValueOnce({ allowed: "7" }).mockRejectedValueOnce(new Error("private provider URL"));
  const input = { data: { wallet: "own" }, context: { privyUserId: "account" } };
  expect(await endpoint.run(input)).toEqual({ success: true, amounts: { allowed: "7" } });
  expect(mocks.read).toHaveBeenCalledWith("test-only", "own", ["allowed"]);
  expect(await endpoint.run(input)).toEqual({ success: false, error: "No se pudo leer el saldo." });
});