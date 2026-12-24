// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";
const mocks = vi.hoisted(() => ({ read: vi.fn() }));
vi.mock("@/lib/helius.server", () => ({ heliusConnection: () => ({ getParsedTokenAccountsByOwner: mocks.read }) }));
import { readWalletTokenBalances } from "@/lib/wallet-token-balances.server";
const owner = "11111111111111111111111111111111";
const account = (mint: string, amount: string, wallet = owner) => ({ account: { data: { parsed: { info: { mint, owner: wallet, tokenAmount: { amount } } } } } });
beforeEach(() => mocks.read.mockReset());
describe("bounded wallet token batch", () => {
  it("reads both programs exactly once, sums same-mint accounts and ignores unlisted coins", async () => {
    mocks.read.mockResolvedValueOnce({ value: [account("coin", "2"), account("coin", "3"), account("unlisted", "999")] }).mockResolvedValueOnce({ value: [account("newcoin", "7")] });
    expect(await readWalletTokenBalances("test", owner, ["coin", "newcoin", "empty"])).toEqual({ coin: "5", newcoin: "7", empty: "0" });
    expect(mocks.read).toHaveBeenCalledTimes(2);
    expect(mocks.read.mock.calls.map((call) => call[1].programId.toBase58())).toEqual(["TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA", "TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb"]);
  });
  it("rejects another owner's account instead of counting it", async () => {
    mocks.read.mockResolvedValueOnce({ value: [account("coin", "5", "other")] });
    await expect(readWalletTokenBalances("test", owner, ["coin"])).rejects.toThrow("Invalid token account");
  });
  it("fails the batch rather than showing false zeros when one program cannot be read", async () => {
    mocks.read.mockResolvedValueOnce({ value: [] }).mockRejectedValueOnce(new Error("Temporary"));
    await expect(readWalletTokenBalances("test", owner, ["coin"])).rejects.toThrow("Temporary");
  });
});