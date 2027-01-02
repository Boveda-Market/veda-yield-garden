// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";
import BN from "bn.js";
import { Buffer } from "buffer";
import { Keypair, PublicKey, TransactionInstruction, type Connection } from "@solana/web3.js";
import { AccountLayout, TOKEN_PROGRAM_ID } from "@solana/spl-token";
import { simulateCustomReplacementOpen } from "@/lib/custom-positions.server";
import { WSOL_MINT } from "@/lib/custom-positions";

const mock = vi.hoisted(() => ({ sdk: vi.fn() }));
vi.mock("@/lib/dlmm-sdk.server", () => ({ loadDlmmSdk: mock.sdk }));
const owner = new PublicKey("8Jp2KwLmcEuu3iNbWHpr77mHY6fnFHTJuWAwa6nG5P91"), source = Keypair.fromSeed(new Uint8Array(32).fill(18)).publicKey;
const poolKey = Keypair.fromSeed(new Uint8Array(32).fill(19)).publicKey, mintX = Keypair.fromSeed(new Uint8Array(32).fill(20)).publicKey, mintY = new PublicKey(WSOL_MINT);
const program = new PublicKey("LBUZKhRxPF3XUpBCjp4YzTKgLccjZhTSDM9YuVaPwxo");
function token(mint: PublicKey, amount: bigint) {
  const data = Buffer.alloc(AccountLayout.span);
  AccountLayout.encode({ mint, owner, amount, delegateOption: 0, delegate: PublicKey.default, state: 1, isNativeOption: 0, isNative: 0n, delegatedAmount: 0n, closeAuthorityOption: 0, closeAuthority: PublicKey.default }, data);
  return { owner: TOKEN_PROGRAM_ID, lamports: 2039280, data, executable: false };
}
const sim = (a: ReturnType<typeof token>) => ({ owner: a.owner.toBase58(), lamports: a.lamports, data: [a.data.toString("base64"), "base64"] });
function setup() {
  const instruction = new TransactionInstruction({ programId: program, keys: [], data: Buffer.from([1]) });
  const pool = { pubkey: poolKey, lbPair: { activeId: 0, binStep: 80, tokenXMint: mintX, tokenYMint: mintY, status: 0, rewardInfos: [] }, tokenX: { owner: TOKEN_PROGRAM_ID }, tokenY: { owner: TOKEN_PROGRAM_ID }, program: { programId: program, methods: { initializePositionPda: vi.fn(() => ({ accountsPartial: () => ({ instruction: async () => instruction }) })) }, coder: { accounts: { decode: () => ({ activeId: 0, binStep: 80 }) } } }, getBinArrayForSwap: async () => [], swapQuote: vi.fn(() => ({ priceImpact: new BN(0), minOutAmount: new BN(50000000), binArraysPubkey: [] })), swap: async () => ({ instructions: [instruction] }), addLiquidityByStrategy: vi.fn(async (_input: { strategy: { minBinId: number; maxBinId: number }; totalYAmount: BN }) => ({ instructions: [instruction] })) };
  // Mint safety is a separate public-chain check, before any instruction is built.
  const connection = {
    getGenesisHash: vi.fn(async () => "5eykt4UsFv8P8NJdTREpY1vzqKqZKvdpKuc147dw2N9d"),
    getAccountInfo: vi.fn(async (key: PublicKey) => key.equals(mintX) ? { owner: TOKEN_PROGRAM_ID, data: mintData(), lamports: 1, executable: false } : null),
    getMultipleAccountsInfo: vi.fn(async (keys: PublicKey[]) => keys.length === 5 ? [token(mintY, 200000000n), token(mintX, 120n), null, { lamports: 20000000 }, null] : keys.map(() => ({ owner: program, lamports: 1 }))),
    getLatestBlockhash: async () => ({ blockhash: PublicKey.default.toBase58(), lastValidBlockHeight: 1000 }),
    getFeeForMessage: async () => ({ value: 5000 }), getMinimumBalanceForRentExemption: async () => 1000,
    simulateTransaction: vi.fn(async () => ({ value: { err: null, unitsConsumed: 100000, accounts: [sim(token(mintY, 100000000n)), sim(token(mintX, 120n)), { owner: program.toBase58(), lamports: 1000, data: ["AA==", "base64"] }, { lamports: 19994000 }, { owner: program.toBase58(), data: ["AA==", "base64"] }] } })),
  };
  mock.sdk.mockResolvedValue({ DLMM: { create: async () => pool }, StrategyType: { Spot: 0 }, binIdToBinArrayIndex: () => new BN(0), deriveBinArray: () => [poolKey], getPriceOfBinByBinId: () => new BN(1), wrapPosition: () => ({ owner: () => owner, lbPair: () => poolKey, feeOwner: () => owner, lockReleasePoint: () => new BN(0), lowerBinId: () => new BN(-34), upperBinId: () => new BN(34), liquidityShares: () => [new BN(1)] }) });
  return { connection, pool, run: () => simulateCustomReplacementOpen(connection as unknown as Connection, { wallet: owner.toBase58(), pool: poolKey.toBase58(), source: source.toBase58(), budgetRaw: "100000000" }, { prepare: true }) };
}
// SPL mint with neither freeze nor mint authority.
function mintData() { const b = Buffer.alloc(82); b[44] = 9; b[45] = 1; return b; }
beforeEach(() => vi.resetAllMocks());
describe("Replacement opening simulation", () => {
  it("opens 69 bins with one required signer and leaves prior wallet balances untouched", async () => {
    const h = setup(), result = await h.run();
    expect(result.success).toBe(true);
    expect(result.replacementLower).toBe(-34);
    expect(h.pool.addLiquidityByStrategy.mock.calls[0]?.[0]).toMatchObject({ strategy: { minBinId: -34, maxBinId: 34 }, totalYAmount: new BN(50000000) });
    expect(result.prepared?.position).toBe(result.replacementTarget);
  });
  it("refuses any simulated spend beyond the exact close budget", async () => {
    const h = setup();
    const base = await h.connection.simulateTransaction();
    base.value.accounts[0] = sim(token(mintY, 99999999n));
    h.connection.simulateTransaction.mockResolvedValue(base);
    expect((await h.run()).success).toBe(false);
  });
  it("does not draw on additional wallet funds when the close budget is no longer available", async () => {
    const h = setup(); h.connection.getMultipleAccountsInfo.mockResolvedValue([token(mintY, 99999999n), token(mintX, 120n), null, { lamports: 20000000 }, null]);
    expect((await h.run()).success).toBe(false);
    expect(h.connection.simulateTransaction).not.toHaveBeenCalled();
  });
  it("does not open if the source is still alive", async () => {
    const h = setup(); h.connection.getAccountInfo.mockResolvedValue({ owner: TOKEN_PROGRAM_ID, data: mintData(), lamports: 1, executable: false });
    expect((await h.run()).success).toBe(false);
    expect(mock.sdk).not.toHaveBeenCalled();
  });
});