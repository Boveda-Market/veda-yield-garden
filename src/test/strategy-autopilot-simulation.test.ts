// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";
import BN from "bn.js";
import { Buffer } from "buffer";
import { Keypair, PublicKey, TransactionInstruction, VersionedTransaction, type Connection } from "@solana/web3.js";
import { AccountLayout, TOKEN_PROGRAM_ID } from "@solana/spl-token";
import { CHAIN_POOLS, USDC_MINT } from "@/lib/solana-data";
import { FEE_WALLET, harvestFee } from "@/lib/fees";
import { simulateStrategyCreditDeposit, simulateStrategyFeeHarvest } from "@/lib/dlmm.server";
import { pilotTransactionAllowed } from "@/lib/strategy-autopilot.server";

const mocks = vi.hoisted(() => ({ sdk: vi.fn() }));
vi.mock("@/lib/dlmm-sdk.server", () => ({ loadDlmmSdk: mocks.sdk }));
vi.mock("@/lib/compute-budget", async original => ({ ...await original<object>(), networkFeeOf: async () => 5000n, recentAutopilotPriority: async () => 60_000 }));
const owner = Keypair.generate().publicKey, position = Keypair.generate().publicKey;
const usdc = new PublicKey(USDC_MINT), feeOwner = new PublicKey(FEE_WALLET), program = new PublicKey("LBUZKhRxPF3XUpBCjp4YzTKgLccjZhTSDM9YuVaPwxo");
function account(amount: bigint, mint: PublicKey, who: PublicKey) {
  const data = Buffer.alloc(AccountLayout.span);
  AccountLayout.encode({ mint, owner: who, amount, delegateOption: 0, delegate: PublicKey.default, state: 1, isNativeOption: 0, isNative: 0n, delegatedAmount: 0n, closeAuthorityOption: 0, closeAuthority: PublicKey.default }, data);
  return { owner: TOKEN_PROGRAM_ID, data, lamports: 2_039_280 };
}
function fixture(id: "btc" | "trump", feeX = 250_000n, feeY = 250_000n) {
  const config = CHAIN_POOLS.find(p => p.id === id);
  if (!config) throw new Error("Missing fixture");
  const coin = new PublicKey(config.mint), poolKey = new PublicKey(config.pool);
  let swapped = 0n, deposit = 0n, isDeposit = false, corrupt = false, corruptShares = false;
  const data = { totalXAmount: "10000000", totalYAmount: "10000000", feeX: new BN(feeX.toString()), feeY: new BN(feeY.toString()), lowerBinId: -10, upperBinId: 10 };
  const state = (after: boolean) => ({ feeOwner: () => PublicKey.default, lbPair: () => poolKey, owner: () => owner, lockReleasePoint: () => new BN(0), lowerBinId: () => new BN(-10), upperBinId: () => new BN(10), liquidityShares: () => [new BN(after ? (corruptShares ? 9 : isDeposit ? 11 : 10) : 10)] });
  const ix = (tag: number) => new TransactionInstruction({ programId: program, keys: [{ pubkey: owner, isSigner: true, isWritable: true }], data: Buffer.from([tag]) });
  const pool = {
    pubkey: poolKey, program: { programId: program }, tokenX: { owner: TOKEN_PROGRAM_ID }, tokenY: { owner: TOKEN_PROGRAM_ID },
    lbPair: { activeId: 0, binStep: 80, tokenXMint: coin, tokenYMint: usdc, rewardInfos: [], status: 0, vParameters: { volatilityAccumulator: 0 } },
    getPosition: async () => ({ positionData: data }),
    claimSwapFee: vi.fn(async () => [{ instructions: [ix(1)] }]),
    getBinArrayForSwap: async () => [],
    swapQuote: vi.fn((amount: BN) => ({ priceImpact: new BN(0), minOutAmount: amount, binArraysPubkey: [] })),
    swap: vi.fn(async (input: { inAmount: BN; inToken: PublicKey }) => { swapped = BigInt(input.inAmount.toString()); isDeposit = input.inToken.equals(usdc); return { instructions: [ix(2)] }; }),
    addLiquidityByStrategy: vi.fn(async (input: { totalXAmount: BN }) => { deposit = BigInt(input.totalXAmount.toString()); return { instructions: [ix(3)] }; }),
  };
  const posAccount = { owner: program, lamports: 40_000_000, data: Buffer.from([0]) };
  mocks.sdk.mockResolvedValue({ DLMM: { create: async () => pool }, wrapPosition: (_p: unknown, _a: unknown, info: { data: Buffer }) => state(info.data[0] === 1), getPriceOfBinByBinId: () => new BN(1), StrategyType: { Spot: 0 } });
  const fee = harvestFee(feeY), cashBefore = 20_500_000n, coinBefore = 7_000_000n;
  const before = [account(cashBefore, usdc, owner), account(coinBefore, coin, owner), account(0n, usdc, feeOwner), posAccount, { owner, lamports: 30_000_000, data: Buffer.alloc(0) }];
  let calls = 0;
  const send = vi.fn(), simulate = vi.fn(async () => {
    const firstClaim = !isDeposit && ++calls === 1;
    const cash = isDeposit ? cashBefore - swapped : cashBefore + feeY + (firstClaim ? 0n : swapped - fee);
    const amount = isDeposit ? coinBefore + swapped - deposit : coinBefore + feeX - (firstClaim ? 0n : swapped);
    const afterPosition = { ...posAccount, data: Buffer.from([1]) };
    const after = isDeposit
      ? [account(cash, usdc, owner), account(corrupt ? coinBefore - 1n : amount, coin, owner), afterPosition, { owner, lamports: 29_995_000, data: Buffer.alloc(0) }]
      : [account(corrupt ? cashBefore - 1n : cash, usdc, owner), account(amount, coin, owner), account(firstClaim ? 0n : fee, usdc, feeOwner), afterPosition, { owner, lamports: 29_995_000, data: Buffer.alloc(0) }];
    return { value: { err: null, unitsConsumed: 100_000, accounts: after.map(a => ({ owner: a.owner.toBase58(), lamports: a.lamports, data: [a.data.toString("base64"), "base64"] })) } };
  });
  const connection = { getGenesisHash: async () => "5eykt4UsFv8P8NJdTREpY1vzqKqZKvdpKuc147dw2N9d", getAccountInfo: async () => posAccount,
    getMultipleAccountsInfo: async (addresses: PublicKey[]) => addresses.length === 4 ? [before[0], before[1], before[3], before[4]] : before,
    getLatestBlockhash: async () => ({ blockhash: USDC_MINT, lastValidBlockHeight: 1000 }), simulateTransaction: simulate, sendRawTransaction: send } as unknown as Connection;
  return { connection, input: { wallet: owner.toBase58(), position: position.toBase58(), vaultId: id }, pool, send, simulate, corrupt: () => { corrupt = true; }, corruptShares: () => { corruptShares = true; } };
}
beforeEach(() => vi.resetAllMocks());
describe("Atomic companion claim and credit deposit", () => {
  for (const id of ["btc", "trump"] as const) {
    it(`${id}: claims exactly $0.50, converts only the earned coin and preserves liquidity`, async () => {
      const f = fixture(id), quote = await simulateStrategyFeeHarvest(f.connection, f.input);
      expect(quote?.minimumCredit).toBe(492_500n); expect(quote?.cashFloor).toBe(20_500_000n);
      expect(f.pool.swap).toHaveBeenCalledWith(expect.objectContaining({ inAmount: new BN(250_000) }));
      if (!quote) throw new Error("Expected safe quote");
      const tx = VersionedTransaction.deserialize(Buffer.from(quote.transaction, "base64"));
      expect(pilotTransactionAllowed(tx, f.input.wallet)).toBe(true); expect(tx.signatures[0]?.every(b => b === 0)).toBe(true); expect(f.send).not.toHaveBeenCalled();
    });
  }
  it("leaves less than $0.50 unclaimed", async () => {
    const f = fixture("trump", 249_999n, 250_000n);
    expect(await simulateStrategyFeeHarvest(f.connection, f.input)).toBeNull(); expect(f.pool.claimSwapFee).not.toHaveBeenCalled();
  });
  it("does not require a conversion when all earnings are already dollars", async () => {
    const f = fixture("btc", 0n, 500_000n);
    expect((await simulateStrategyFeeHarvest(f.connection, f.input))?.minimumCredit).toBe(485_000n); expect(f.pool.swap).not.toHaveBeenCalled();
  });
  it("rejects any loss of prior wallet dollars or companion liquidity", async () => {
    const f = fixture("btc"); f.corrupt(); expect(await simulateStrategyFeeHarvest(f.connection, f.input)).toBeNull();
    const other = fixture("trump"); other.corruptShares(); expect(await simulateStrategyFeeHarvest(other.connection, other.input)).toBeNull();
  });
  it("does not harvest a companion that moved outside its range", async () => {
    const f = fixture("btc"); f.pool.lbPair.activeId = 11;
    expect(await simulateStrategyFeeHarvest(f.connection, f.input)).toBeNull(); expect(f.pool.claimSwapFee).not.toHaveBeenCalled();
  });
  it("rejects impact above 1.5% without signing", async () => {
    const f = fixture("trump"); f.pool.swapQuote.mockImplementation(amount => ({ priceImpact: new BN(2), minOutAmount: amount, binArraysPubkey: [] }));
    expect(await simulateStrategyFeeHarvest(f.connection, f.input)).toBeNull(); expect(f.pool.swap).not.toHaveBeenCalled(); expect(f.send).not.toHaveBeenCalled();
  });
  it("recovers a $0.50 credit into the target coin without moving its range or spending its capital", async () => {
    const f = fixture("btc"), quote = await simulateStrategyCreditDeposit(f.connection, f.input, 500_000n, 20_000_000n);
    expect(quote?.minimumCredit).toBe(500_000n);
    expect(f.pool.addLiquidityByStrategy.mock.calls[0]?.[0].totalXAmount.toString()).toBe("499500");
    expect(f.pool.claimSwapFee).not.toHaveBeenCalled(); expect(f.send).not.toHaveBeenCalled();
  });
  it("does not deposit a credit when the protected cash floor is missing", async () => {
    const f = fixture("btc");
    expect(await simulateStrategyCreditDeposit(f.connection, f.input, 500_001n, 20_000_000n)).toBeNull(); expect(f.pool.swap).not.toHaveBeenCalled();
  });
});