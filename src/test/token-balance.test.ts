// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";
import { PublicKey, type Connection } from "@solana/web3.js";
import { TokenAccountNotFoundError } from "@solana/spl-token";
import { FEE_WALLET } from "@/lib/fees";

const mocks = vi.hoisted(() => ({ getAccount: vi.fn() }));
vi.mock("@solana/spl-token", async (original) => ({ ...await original<typeof import("@solana/spl-token")>(), getAccount: mocks.getAccount }));
import { spendableBalance } from "@/lib/token-balance.server";

describe("balance read for a funds check", () => {
  const connection = {} as Connection, account = new PublicKey(FEE_WALLET);
  beforeEach(() => { vi.resetAllMocks(); });
  it("returns the amount held", async () => {
    mocks.getAccount.mockResolvedValue({ amount: 2_870_000n });
    expect(await spendableBalance(connection, account)).toBe(2_870_000n);
  });
  it("counts only a confirmed missing account as zero", async () => {
    mocks.getAccount.mockRejectedValue(new TokenAccountNotFoundError());
    expect(await spendableBalance(connection, account)).toBe(0n);
  });
  it("never reports a failed read as an empty balance", async () => {
    mocks.getAccount.mockRejectedValue(new Error("429 Too Many Requests"));
    await expect(spendableBalance(connection, account)).rejects.toThrow("429");
  });
});
