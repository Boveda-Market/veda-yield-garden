// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";
import { Buffer } from "buffer";
import { PublicKey, Keypair, type Connection } from "@solana/web3.js";
import { AccountLayout, TOKEN_PROGRAM_ID, TOKEN_2022_PROGRAM_ID, getAssociatedTokenAddressSync } from "@solana/spl-token";
import { DLMM_PRO_PROGRAM, WSOL_MINT } from "@/lib/custom-positions";
import { proRanges } from "@/lib/custom-pro";
import { simulateProRebalance } from "@/lib/custom-pro-rebalance.server";

const mocks = vi.hoisted(() => ({ sdk: {} as Record<string, unknown>, found: vi.fn(), remove: vi.fn(), claim: vi.fn(), expand: vi.fn(), removeSlots: vi.fn(), add: vi.fn(), swap: vi.fn(), sol: { price: null as number | null } }));
vi.mock("@/lib/dlmm-pro-sdk.server", () => ({ loadDlmmProSdk: async () => mocks.sdk }));
vi.mock("@/lib/custom-pro.server", () => ({ readProPositions: mocks.found }));
vi.mock("@/lib/custom-positions.server", () => ({ stripNativeWrap: (v: unknown) => v, solUsd: async () => mocks.sol.price }));
vi.mock("@/lib/compute-budget", () => ({ computeBudgetIxs: () => [], computeLimit: () => 200000, MAX_COMPUTE_UNITS: 1400000, PRIORITY_MICRO_LAMPORTS: 1, networkFeeOf: async () => 5000n, recentAutopilotPriority: async () => 1 }));
const wallet = "8Jp2KwLmcEuu3iNbWHpr77mHY6fnFHTJuWAwa6nG5P91", owner = new PublicKey(wallet);
const position = Keypair.generate().publicKey, poolKey = Keypair.generate().publicKey, nft = Keypair.generate().publicKey, mintX = Keypair.generate().publicKey, mintY = new PublicKey(WSOL_MINT);
const ataX = getAssociatedTokenAddressSync(mintX, owner), ataY = getAssociatedTokenAddressSync(mintY, owner), nftAta = getAssociatedTokenAddressSync(nft, owner, false, TOKEN_2022_PROGRAM_ID);
let slots = [100000000n, 200000000n].map((unlockedLiquidity, i) => ({ tickLowerId: -512 + i * 128, tickUpperId: -128, unlockedLiquidity, permanentLockedLiquidity: 0n, vestingLiquidity: 0n }));
const pool = { tokenXMint: mintX.toBase58(), tokenYMint: mintY.toBase58(), sqrtPrice: 1n << 64n, tickCurrentId: 0, tickSpacing: 128 };
const pa = { pool: poolKey.toBase58(), nftMint: nft.toBase58(), layoutVersion: 7, vesting: { initialize: 0 } };
let ranges = proRanges(0, 128, slots)!;
const ix = { programAddress: DLMM_PRO_PROGRAM, accounts: [], data: new Uint8Array([1]) };
function token(mint: PublicKey, amount: bigint, program = TOKEN_PROGRAM_ID) {
  const data = Buffer.alloc(AccountLayout.span);
  AccountLayout.encode({ mint, owner, amount, delegateOption: 0, delegate: PublicKey.default, state: 1, isNativeOption: 0, isNative: 0n, delegatedAmount: 0n, closeAuthorityOption: 0, closeAuthority: PublicKey.default }, data);
  return { owner: program, data, lamports: 2039280, executable: false };
}
function simulated(a: { owner: PublicKey; data: Buffer; lamports: number }) { return { owner: a.owner.toBase58(), data: [a.data.toString("base64"), "base64"], lamports: a.lamports }; }
let finalSlots = slots;
let currentMode: "rebalance" | "harvest" | "exit" | "value" | "sweep";
let corrupt = false;
let largeSurplus = false;
let withdrawn = { x: 20000000n, y: 20000000n }, fees = { x: 0n, y: 5000000n }, finalY = 5000000n;
let surplusX = 0n; let sweep: { amount: bigint; out: bigint } | null = null;
function connection() {
  let count = 0;
  const own = { owner: PublicKey.default, data: Buffer.alloc(0), lamports: 100000000, executable: false };
  return {
    rpcEndpoint: "https://example.invalid", getGenesisHash: async () => "5eykt4UsFv8P8NJdTREpY1vzqKqZKvdpKuc147dw2N9d",
    getAccountInfo: async () => ({ owner: TOKEN_PROGRAM_ID, data: Buffer.alloc(82), lamports: 1, executable: false }),
    getMultipleAccountsInfo: async () => [own, token(mintX, 50000000n), token(mintY, 50000000n), { owner: new PublicKey(DLMM_PRO_PROGRAM), data: Buffer.alloc(0), lamports: 1, executable: false }, token(nft, 1n, TOKEN_2022_PROGRAM_ID), { owner: new PublicKey(DLMM_PRO_PROGRAM), data: Buffer.alloc(0), lamports: 1, executable: false }],
    getLatestBlockhash: async () => ({ blockhash: Keypair.generate().publicKey.toBase58(), lastValidBlockHeight: 100 }),
    simulateTransaction: async () => {
      count++;
      const isFinal = count > 2;
      const x = currentMode === "sweep" ? (count === 1 ? 0n : -sweep!.amount) : count === 1 ? withdrawn.x : isFinal ? (largeSurplus ? 10000000n : surplusX) : fees.x;
      const y = currentMode === "sweep" ? (count === 1 ? 0n : sweep!.out) : count === 1 ? withdrawn.y : currentMode === "exit" && isFinal ? 40000000n : isFinal ? finalY : fees.y;
      if (isFinal && currentMode === "exit") finalSlots = slots.map((s, i) => ({ ...s, unlockedLiquidity: corrupt && i === 1 ? 1n : 0n }));
      if (isFinal && currentMode === "harvest") finalSlots = slots.map((s, i) => ({ ...s, unlockedLiquidity: corrupt && i === 1 ? 1n : s.unlockedLiquidity }));
      return { value: { err: null, unitsConsumed: 100000, accounts: [simulated(own), simulated(token(mintX, 50000000n + x)), simulated(token(mintY, 50000000n + y)), { owner: DLMM_PRO_PROGRAM, data: ["AQ==", "base64"], lamports: 1 }, simulated(token(nft, 1n, TOKEN_2022_PROGRAM_ID)), { owner: DLMM_PRO_PROGRAM, data: ["AQ==", "base64"], lamports: 1 }] } };
    },
  } as unknown as Connection;
}
beforeEach(() => {
  vi.clearAllMocks(); slots = [100000000n, 200000000n].map((unlockedLiquidity, i) => ({ tickLowerId: -512 + i * 128, tickUpperId: -128, unlockedLiquidity, permanentLockedLiquidity: 0n, vestingLiquidity: 0n })); ranges = proRanges(0, 128, slots)!; finalSlots = slots; corrupt = false; largeSurplus = false; withdrawn = { x: 20000000n, y: 20000000n }; fees = { x: 0n, y: 5000000n }; finalY = 5000000n;
  surplusX = 0n; sweep = null; mocks.sol.price = null;
  mocks.found.mockResolvedValue([{ wallet, position: position.toBase58(), pool: poolKey.toBase58(), quote: "SOL", outOfRange: true }]);
  for (const fn of [mocks.remove, mocks.claim, mocks.expand, mocks.removeSlots, mocks.swap]) fn.mockResolvedValue({ instructions: [ix] });
  mocks.add.mockImplementation(async ({ parameters }: { parameters: { bitmap: bigint; multiplier: bigint; liquidities: Uint8Array } }) => {
    let next = 0;
    finalSlots = ranges.map((r, i) => ({ ...r, unlockedLiquidity: (parameters.bitmap >> BigInt(i)) & 1n ? parameters.multiplier * BigInt(parameters.liquidities[next++] ?? 0) : 0n, permanentLockedLiquidity: 0n, vestingLiquidity: 0n }));
    return { instructions: [ix] };
  });
  mocks.sdk = {
    liquidityBitmap: (indexes: number[]) => indexes.reduce((n, i) => n | (1n << BigInt(i)), 0n),
    getAmountsFromLiquidity: ({ liquidity }: { liquidity: bigint }) => ({ amountX: liquidity / 10n, amountY: liquidity / 10n }),
    getPositionArrayDecoder: () => ({ decode: () => pa }),
    getPoolDecoder: () => ({ decode: () => pool }),
    decodePositionsFromData: () => finalSlots,
    DlmmProClient: class {
      state = { fetchPoolAndPositionArray: async () => ({ pool, positionArray: pa, positions: slots }) };
      position = { removeLiquidityByBps: mocks.remove, claimFee: mocks.claim, expandPosition: mocks.expand, removePosition: mocks.removeSlots, addLiquidityByWeight: mocks.add };
      pool = { swap: mocks.swap, quoteExactIn: async ({ inputAmount }: { inputAmount: bigint }) => ({ quote: { amountLeft: 0n, nextSqrtPrice: pool.sqrtPrice, nextTickId: pool.tickCurrentId, transferFeeExcludedOutAmount: inputAmount }, tickArrays: [] }) };
    },
  };
});
async function run(mode: typeof currentMode, sweepAmount?: bigint) {
  currentMode = mode;
  return simulateProRebalance(connection(), { wallet, position: position.toBase58(), pool: poolKey.toBase58() }, { mode, maxImpactPct: mode === "exit" ? 5 : 1.5, ...(sweepAmount !== undefined ? { sweepAmount } : {}) });
}
describe("Motor Pro de varios rangos", () => {
  it("retira y cosecha todos los slots y repone su distribución con el mismo NFT", async () => {
    const conn = connection();
    currentMode = "rebalance";
    const result = await simulateProRebalance(conn, { wallet, position: position.toBase58(), pool: poolKey.toBase58() });
    expect(result.success).toBe(true);
    expect(mocks.remove.mock.calls[0]?.[0].parameters).toMatchObject({ bitmap: 3n, bps: 10000, expectedLayoutVersion: 7 });
    expect(mocks.claim.mock.calls[0]?.[0].bitmap).toBe(3n);
    expect(mocks.expand.mock.calls[0]?.[0].tickRanges).toEqual(ranges);
    expect(mocks.removeSlots.mock.calls[0]?.[0].parameters).toEqual({ bitmap: 3n, expectedLayoutVersion: 8 });
    const deposit = mocks.add.mock.calls[0]?.[0];
    expect(deposit.parameters.expectedLayoutVersion).toBe(9);
    expect(Array.from(deposit.parameters.liquidities)).toEqual([1, 2]);
    expect(deposit.parameters.multiplier > 0n).toBe(true);
    expect(finalSlots[1]?.unlockedLiquidity).toBe(2n * (finalSlots[0]?.unlockedLiquidity ?? 0n));
    expect(result.prepared).toBeUndefined();
  });
  it("vende las comisiones del token y equilibra el capital en un solo intercambio, repartiendo el mínimo garantizado", async () => {
    fees = { x: 2000000n, y: 5000000n }; finalY = 7000000n;
    const result = await run("rebalance");
    expect(result.success).toBe(true);
    expect(mocks.swap).toHaveBeenCalledTimes(1);
    expect(mocks.swap.mock.calls[0]?.[0]).toMatchObject({ swapForY: true, parameters: { inputAmount: 3500000n, minimumOutputAmount: 3465000n } });
    // 5,000,000 de comisiones en SOL + la parte proporcional (2/3.5) del mínimo garantizado.
    expect(result.harvestRaw).toBe("6980000");
  });
  it("si el capital necesita comprar token, las comisiones del token se quedan como capital y su valor se cosecha en la moneda del par, con un solo intercambio", async () => {
    withdrawn = { x: 4000000n, y: 36000000n }; fees = { x: 2000000n, y: 5000000n }; finalY = 7000000n;
    const result = await run("rebalance");
    expect(result.success).toBe(true);
    expect(mocks.swap).toHaveBeenCalledTimes(1);
    expect(mocks.swap.mock.calls[0]?.[0]).toMatchObject({ swapForY: false, parameters: { inputAmount: 12500000n } });
    expect(result.harvestRaw).toBe("7000000");
  });
  it("conserva un rango vacío sin intentar retirar liquidez inexistente", async () => {
    slots.push({ ...slots[0]!, tickLowerId: -256, unlockedLiquidity: 0n });
    ranges = proRanges(0, 128, slots)!;
    const result = await run("rebalance");
    expect(result.success).toBe(true);
    expect(mocks.remove.mock.calls[0]?.[0].parameters.bitmap).toBe(3n);
    expect(mocks.claim.mock.calls[0]?.[0].bitmap).toBe(3n);
    expect(mocks.removeSlots.mock.calls[0]?.[0].parameters.bitmap).toBe(7n);
    expect(mocks.add.mock.calls[0]?.[0].parameters.bitmap).toBe(3n);
    expect(finalSlots).toHaveLength(3);
    expect(finalSlots[2]?.unlockedLiquidity).toBe(0n);
  });
  it("rechaza un recentrado que deje capital significativo fuera del pool", async () => {
    largeSurplus = true;
    const result = await run("rebalance");
    expect(result.success).toBe(false);
    expect(result.message).toContain("demasiado capital");
    expect(result.prepared).toBeUndefined();
  });
  it("valora la suma de todos los rangos sin preparar firmas", async () => {
    const result = await run("value");
    expect(result.valueRaw).toBe("40000000");
    expect(result.prepared).toBeUndefined();
    expect(mocks.claim.mock.calls[0]?.[0].bitmap).toBe(3n);
    expect(mocks.add).not.toHaveBeenCalled();
  });
  it.each(["harvest", "exit"] as const)("%s verifica todos los rangos sin reponer liquidez", async mode => {
    const result = await run(mode);
    expect(result.success).toBe(true);
    expect(mocks.add).not.toHaveBeenCalled();
    expect(mocks.expand).not.toHaveBeenCalled();
    expect(mocks.claim.mock.calls[0]?.[0].bitmap).toBe(3n);
  });
  it.each(["harvest", "exit"] as const)("%s no puede aceptar liquidez alterada o sin retirar en el segundo rango", async mode => {
    corrupt = true;
    const result = await run(mode);
    expect(result.success).toBe(false);
    expect(result.prepared).toBeUndefined();
    expect(mocks.add).not.toHaveBeenCalled();
  });
  it("informa el sobrante del token que quedó fuera de los rangos", async () => {
    surplusX = 500000n;
    const result = await run("rebalance");
    expect(result.success).toBe(true);
    expect(result.surplusRaw).toBe("500000");
    expect(result.surplusUsd).toBeUndefined();
  });
  it("da dólares al sobrante cuando el precio de SOL está disponible", async () => {
    mocks.sol.price = 100; surplusX = 500000n;
    const result = await run("rebalance");
    expect(result.surplusRaw).toBe("500000");
    expect(result.surplusUsd).toBe("0.05");
  });
  it("cambia el sobrante del token a la moneda del par sin tocar la liquidez", async () => {
    mocks.sol.price = 100; sweep = { amount: 10000000n, out: 10000000n };
    const result = await run("sweep", 10000000n);
    expect(result.success).toBe(true);
    expect(mocks.swap.mock.calls[0]?.[0]).toMatchObject({ swapForY: true, parameters: { inputAmount: 10000000n, minimumOutputAmount: 9900000n } });
    expect(result.harvestRaw).toBe("10000000");
    expect(finalSlots).toEqual(slots);
    expect(mocks.add).not.toHaveBeenCalled();
    expect(mocks.remove).not.toHaveBeenCalled();
    expect(mocks.claim).not.toHaveBeenCalled();
  });
  it("deja el sobrante en la billetera cuando no llega al mínimo", async () => {
    mocks.sol.price = 100; sweep = { amount: 1000000n, out: 1000000n };
    const result = await run("sweep", 1000000n);
    expect(result.success).toBe(false);
    expect(result.belowMinimum).toBe(true);
    expect(mocks.swap).not.toHaveBeenCalled();
  });
  it("no prepara ningún cambio sin una cantidad de sobrante", async () => {
    const result = await run("sweep");
    expect(result.success).toBe(false);
    expect(result.belowMinimum).toBe(true);
    expect(mocks.swap).not.toHaveBeenCalled();
  });
});
