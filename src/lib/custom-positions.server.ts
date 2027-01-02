import BN from "bn.js";
import { Buffer } from "buffer";
import { ComputeBudgetProgram, PublicKey, SystemProgram, TransactionInstruction, TransactionMessage, VersionedTransaction, type AccountInfo, type Connection } from "@solana/web3.js";
import { AccountLayout, TOKEN_2022_PROGRAM_ID, TOKEN_PROGRAM_ID, createAssociatedTokenAccountIdempotentInstruction, getAssociatedTokenAddressSync, getExtensionTypes, getMint } from "@solana/spl-token";
import { loadDlmmSdk } from "@/lib/dlmm-sdk.server";
import { token2022ExtensionsSafe } from "@/lib/dlmm.server";
import { ALL_POOLS, USDC_MINT, tokenAmount } from "@/lib/solana-data";
import { compactDepositInstructions, dropExistingAtaCreates } from "@/lib/compact-deposit";
import { computeBudgetIxs, computeLimit, MAX_COMPUTE_UNITS, networkFeeOf, PRIORITY_MICRO_LAMPORTS, recentAutopilotPriority } from "@/lib/compute-budget";
import { autopilotSlippageBps, DLMM_MAX_SWAP_IMPACT_PCT, type RebalanceResult } from "@/lib/dlmm";
import { WSOL_MINT, customQuote, customTokenSafe, customUsd, customRebalancePlan, customCompoundedUsd, customHarvestAfterFeeQuote, customHarvestAmount, customHarvestDeposit, customHarvested, CUSTOM_STEP_HARVEST_MIN, isCustomAutopilotWallet, type CustomBlock, type CustomFeeMode, type CustomPosition, type CustomQuote } from "@/lib/custom-positions";
import { needsCustomReplacement, replacementRange, CUSTOM_REPLACEMENT_WIDTH } from "./custom-replacement";

type Sdk = Awaited<ReturnType<typeof loadDlmmSdk>>;
type Pool = Awaited<ReturnType<Sdk["DLMM"]["create"]>>;
type SimAccount = { owner: string; lamports: number; data: [string, string] | string[] } | null;

const MAINNET = "5eykt4UsFv8P8NJdTREpY1vzqKqZKvdpKuc147dw2N9d";
const catalogPools = () => new Set<string>(ALL_POOLS.map((p) => p.pool));
const short = (a: string) => `${a.slice(0, 4)}…${a.slice(-4)}`;
const log = (stage: string, error: unknown) => console.error("[custom-rebalance]", stage, String(error instanceof Error ? error.message : error).replace(/api-key=[^&\s"]+/gi, "api-key=***").slice(0, 500));

function rawFloor(value: string | number | { toString(): string }) {
  const text = String(value);
  if (/e/i.test(text)) return BigInt(Math.floor(Number(text)));
  const whole = text.split(".")[0] ?? "0";
  return /^\d+$/.test(whole) ? BigInt(whole) : 0n;
}
function tokenBalance(account: SimAccount, mint: PublicKey, owner: PublicKey, program: PublicKey) {
  if (!account) return 0n;
  if (account.owner !== program.toBase58() || !account.data[0]) throw new Error("Cuenta de token inesperada");
  const decoded = AccountLayout.decode(Buffer.from(account.data[0], "base64"));
  if (!decoded.mint.equals(mint) || !decoded.owner.equals(owner)) throw new Error("Cuenta de token inesperada");
  return decoded.amount;
}
const asSim = (a: AccountInfo<Buffer> | null | undefined): SimAccount => a ? { owner: a.owner.toBase58(), lamports: a.lamports, data: [Buffer.from(a.data).toString("base64"), "base64"] } : null;

/** Live safety read of a self-opened pool: money side, token programs, status, rewards and the other coin's issuer powers. */
async function poolCheck(connection: Connection, pool: Pool): Promise<{ quote: CustomQuote | null; blocked?: CustomBlock }> {
  const lb = pool.lbPair;
  const mintX = lb.tokenXMint.toBase58(), mintY = lb.tokenYMint.toBase58();
  const quote = customQuote(mintX, mintY, USDC_MINT);
  if (!quote || !pool.tokenY.owner.equals(TOKEN_PROGRAM_ID)) return { quote, blocked: "quote" };
  if (lb.status !== 0) return { quote, blocked: "status" };
  if (!lb.rewardInfos.every((r) => r.mint.equals(PublicKey.default))) return { quote, blocked: "rewards" };
  const programX = pool.tokenX.owner;
  const token2022 = programX.equals(TOKEN_2022_PROGRAM_ID);
  if (!token2022 && !programX.equals(TOKEN_PROGRAM_ID)) return { quote, blocked: "token" };
  if (mintX === USDC_MINT || mintX === WSOL_MINT) return { quote };
  const mint = await getMint(connection, lb.tokenXMint, "confirmed", programX).catch(() => null);
  if (!mint) return { quote, blocked: "token" };
  const safe = customTokenSafe({ freezeAuthority: mint.freezeAuthority !== null, mintAuthority: mint.mintAuthority !== null, token2022, extensionsSafe: token2022ExtensionsSafe(getExtensionTypes(mint.tlvData)) });
  return safe ? { quote } : { quote, blocked: "token" };
}

/** Best-effort market name; a failure only shows short addresses, it never blocks maintenance. */
export async function pairLabel(pool: string, mintX: string, quote: CustomQuote | null): Promise<string> {
  try {
    const res = await fetch(`https://api.dexscreener.com/latest/dex/pairs/solana/${pool}`, { signal: AbortSignal.timeout(2500) });
    const body = (await res.json()) as { pairs?: Array<{ pairAddress?: string; baseToken?: { symbol?: string }; quoteToken?: { symbol?: string } }> | null };
    const pair = body.pairs?.find((p) => p.pairAddress === pool);
    const base = pair?.baseToken?.symbol?.slice(0, 12), quoteSymbol = pair?.quoteToken?.symbol?.slice(0, 12);
    if (base && quoteSymbol) return `${base} / ${quoteSymbol}`;
  } catch { /* fall through to addresses */ }
  return `${short(mintX)} / ${quote ?? "?"}`;
}

/** Positions this allowlisted wallet opened by itself in classic DLMM pools outside the catalog. */
export async function readCustomPositions(connection: Connection, wallet: PublicKey, opts: { labels?: boolean } = {}): Promise<CustomPosition[]> {
  if (!isCustomAutopilotWallet(wallet.toBase58())) return [];
  const sdk = await loadDlmmSdk();
  const found = await sdk.DLMM.getAllLbPairPositionsByUser(connection, wallet);
  const skip = catalogPools();
  const out: CustomPosition[] = [];
  for (const [poolAddress, info] of found) {
    if (skip.has(poolAddress)) continue;
    const pool = await sdk.DLMM.create(connection, new PublicKey(poolAddress));
    if (pool.pubkey.toBase58() !== poolAddress) continue;
    const check = await poolCheck(connection, pool);
    const pair = opts.labels ? await pairLabel(poolAddress, pool.lbPair.tokenXMint.toBase58(), check.quote) : `${short(pool.lbPair.tokenXMint.toBase58())} / ${check.quote ?? "?"}`;
    const active = pool.lbPair.activeId;
    for (const p of info.lbPairPositionsData) {
      const d = p.positionData;
      if (!d.owner.equals(wallet)) continue;
      if (d.feeOwner && !(d.feeOwner.equals(PublicKey.default) || d.feeOwner.equals(wallet))) continue;
      out.push({
        position: p.publicKey.toBase58(), pool: poolAddress, program: "dlmm", pair, quote: check.quote,
        lowerBinId: d.lowerBinId, upperBinId: d.upperBinId,
        outOfRange: active < d.lowerBinId || active > d.upperBinId, paused: false,
        ...(check.blocked ? { blocked: check.blocked } : {}),
      });
    }
  }
  const { readProPositions } = await import("./custom-pro.server");
  return [...out, ...await readProPositions(connection, wallet, opts.labels)];
}

/** Dollars per SOL for receipts only; null when unavailable (amounts are then left out, never guessed). */
export async function solUsd(): Promise<number | null> {
  try {
    const res = await fetch(`https://lite-api.jup.ag/price/v3?ids=${WSOL_MINT}`, { signal: AbortSignal.timeout(2500) });
    const body = (await res.json()) as Record<string, { usdPrice?: number } | undefined>;
    const price = body[WSOL_MINT]?.usdPrice;
    return typeof price === "number" && Number.isFinite(price) && price > 0 ? price : null;
  } catch { return null; }
}

const stripBudget = (ixs: TransactionInstruction[]) => ixs.filter((ix) => !ix.programId.equals(ComputeBudgetProgram.programId));

/**
 * SOL pairs stay wrapped from start to finish: the SDK's wrap (System transfer + sync) and unwrap (close) of the wallet's
 * wrapped-SOL account are removed, so the position's SOL never mixes with the wallet's operations reserve and the
 * unattended signer never needs the System program.
 */
export function stripNativeWrap(ixs: TransactionInstruction[], wsolAta: PublicKey): TransactionInstruction[] {
  return ixs.filter((ix) => {
    if (ix.programId.equals(SystemProgram.programId)) return !(ix.data.length >= 4 && ix.data.readUInt32LE(0) === 2 && ix.keys[1]?.pubkey.equals(wsolAta));
    if (ix.programId.equals(TOKEN_PROGRAM_ID)) return !((ix.data[0] === 17 || ix.data[0] === 9) && ix.keys[0]?.pubkey.equals(wsolAta));
    return true;
  });
}

/**
 * Re-centres a self-opened classic DLMM position in one transaction: claim fees, remove all liquidity (no close),
 * swap inside the same pool and add the capital back 50/50 around the current price. The fees are harvested: they stay in
 * the wallet on the money side (USDC or wrapped SOL) and that amount is verified after simulation. No Bóveda Market fee and
 * no wallet balance joins it. Prior wallet balances are verified untouched.
 */
export async function simulateCustomRebalance(connection: Connection, input: { wallet: string; position: string; pool: string }, options: { prepare?: boolean; maxImpactPct?: number; memo?: string; adaptiveSlippage?: boolean; adaptivePriority?: boolean; mode?: "rebalance" | "value" | "exit" | "harvest" | "replace-close"; feeMode?: CustomFeeMode } = {}): Promise<RebalanceResult> {
  const startedAt = Date.now();
  const mode = options.mode ?? "rebalance";
  const feeMode = options.feeMode ?? "harvest";
  const closing = mode === "replace-close";
  const exiting = mode === "exit" || closing;
  let stage = "Lectura de posición";
  const fail = (message: string): RebalanceResult => ({ success: false, message });
  try {
    if (!isCustomAutopilotWallet(input.wallet)) return fail("Esta billetera no tiene posiciones propias habilitadas.");
    if (catalogPools().has(input.pool)) return fail("Esta posición pertenece a una bóveda del catálogo.");
    if (await connection.getGenesisHash() !== MAINNET) return fail("La conexión no corresponde a la red principal.");
    const sdk = await loadDlmmSdk();
    const pool = await sdk.DLMM.create(connection, new PublicKey(input.pool));
    if (pool.pubkey.toBase58() !== input.pool) return fail("Pool no válido.");
    const check = await poolCheck(connection, pool);
    if (check.blocked || !check.quote) return fail("Este pool no cumple las comprobaciones de seguridad.");
    const quote = check.quote;
    const owner = new PublicKey(input.wallet), position = new PublicKey(input.position);
    const mintX = pool.lbPair.tokenXMint, mintY = pool.lbPair.tokenYMint, programX = pool.tokenX.owner;
    const info = await connection.getAccountInfo(position);
    if (!info || info.lamports <= 0 || !info.owner.equals(pool.program.programId)) return fail("La posición no pertenece a esta wallet y pool.");
    const wrapped = sdk.wrapPosition(pool.program, position, info);
    const feeOwner = wrapped.feeOwner();
    if (!wrapped.lbPair().equals(pool.pubkey) || !wrapped.owner().equals(owner) || !(feeOwner.equals(PublicKey.default) || feeOwner.equals(owner))) return fail("La posición no pertenece a esta wallet y pool.");
    if (!new BN(wrapped.lockReleasePoint().toString()).isZero()) return fail("Esta posición está bloqueada y no se puede rebalancear.");
    const lb = await pool.getPosition(position);
    const data = lb.positionData;
    const active = pool.lbPair.activeId;
    if (closing && (!needsCustomReplacement("dlmm", data.lowerBinId, data.upperBinId) || active >= data.lowerBinId && active <= data.upperBinId)) return fail("La posición no necesita reemplazo de rango.");
    if (mode === "rebalance" && active >= data.lowerBinId && active <= data.upperBinId) return fail("La posición está dentro del rango; no necesita rebalanceo.");
    const x = rawFloor(data.totalXAmount) + BigInt(data.feeX.toString()), y = rawFloor(data.totalYAmount) + BigInt(data.feeY.toString());
    if (x === 0n && y === 0n) return fail("Esta posición no tiene saldo para rebalancear.");
    const price = Number(sdk.getPriceOfBinByBinId(active, pool.lbPair.binStep).toString());
    const priceUi = price * 10 ** (pool.tokenX.mint.decimals - (quote === "USDC" ? 6 : 9));
    if (mode === "value") return { success: true, message: "Valor estimado de la posición.", quoteSymbol: quote, ...(Number.isFinite(priceUi) && priceUi > 0 ? { priceUi } : {}), valueRaw: (BigInt(Math.floor(Number(x) * price)) + y).toString() };
    const ataX = getAssociatedTokenAddressSync(mintX, owner, false, programX), ataY = getAssociatedTokenAddressSync(mintY, owner, false, TOKEN_PROGRAM_ID);
    const wsol = new PublicKey(WSOL_MINT);
    const wsolAta = mintY.equals(wsol) ? ataY : mintX.equals(wsol) ? ataX : null;
    const addresses = [ataY, ataX, position, owner, pool.pubkey];
    const before = await connection.getMultipleAccountsInfo(addresses);
    const yBefore = tokenBalance(asSim(before[0]), mintY, owner, TOKEN_PROGRAM_ID), xBefore = tokenBalance(asSim(before[1]), mintX, owner, programX);
    if (BigInt(before[3]?.lamports ?? 0) < 10_000_000n) return fail("Necesitas un poco más de reserva de operaciones para rebalancear.");

    stage = "Preparación del rebalanceo";
    const small: RebalanceResult = { success: false, belowMinimum: true, message: "Las comisiones pendientes aún no llegan al mínimo; se esperará." };
    if (mode === "harvest" && data.feeX.isZero() && data.feeY.isZero()) return small;
    const claims = data.feeX.isZero() && data.feeY.isZero() ? [] : await pool.claimSwapFee({ owner, position: lb });
    // A fee harvest leaves liquidity untouched: it only claims and sells the token-side fees.
    const removals = mode === "harvest" ? [] : await pool.removeLiquidity({ user: owner, position, fromBinId: data.lowerBinId, toBinId: data.upperBinId, bps: new BN(10_000), shouldClaimAndClose: false });
    // Ranges wider than 70 bins come back split in parts: all parts still go in the same single operation, and the
    // size limit plus the post-simulation checks below decide whether it can be signed.
    if (mode !== "harvest" && !removals.length) return fail("No se pudo preparar el retiro de la posición.");
    const claimIxs = claims.flatMap((t) => t.instructions), removalIxs = removals.flatMap((t) => t.instructions);
    const rawFeeX = BigInt(data.feeX.toString()), rawFeeY = BigInt(data.feeY.toString());
    let plan = exiting ? { feeX: 0n, feeY: 0n, swapForY: true, amountIn: x } : mode === "harvest" ? { feeX: rawFeeX, feeY: rawFeeY, swapForY: true, amountIn: 0n } : customRebalancePlan(x, y, rawFeeX, rawFeeY, price, feeMode);
    if (!plan) return fail("No se pudo calcular la cosecha de comisiones.");
    const buildSwap = async (swapForY: boolean, amountIn: bigint, feeOnly = false) => {
      if (amountIn <= 0n) return { ixs: [] as TransactionInstruction[], outMin: 0n };
      stage = "Cotización del intercambio";
      const binArrays = await pool.getBinArrayForSwap(swapForY, 4);
      const amount = new BN(amountIn.toString());
      const initial = pool.swapQuote(amount, swapForY, new BN(100), binArrays);
      const impact = Number(initial.priceImpact.toString());
      if (!Number.isFinite(impact) || impact > Math.min(options.maxImpactPct ?? DLMM_MAX_SWAP_IMPACT_PCT, exiting ? 5 : 1.5)) return fail("Ahora mismo el rebalanceo movería demasiado el precio de este pool. Se reintentará.");
      const slippageBps = options.adaptiveSlippage ? autopilotSlippageBps(impact, Number(pool.lbPair.vParameters.volatilityAccumulator)) : 100;
      const swapQuote = slippageBps === 100 ? initial : pool.swapQuote(amount, swapForY, new BN(slippageBps), binArrays);
      if (swapQuote.minOutAmount.isZero()) return feeOnly ? { ixs: [] as TransactionInstruction[], outMin: 0n } : fail("No hay liquidez suficiente para rebalancear ahora.");
      const [inToken, outToken] = swapForY ? [mintX, mintY] : [mintY, mintX];
      const swapTx = await pool.swap({ inToken, outToken, inAmount: amount, minOutAmount: swapQuote.minOutAmount, lbPair: pool.pubkey, user: owner, binArraysPubkey: swapQuote.binArraysPubkey });
      return { ixs: stripBudget(swapTx.instructions), outMin: BigInt(swapQuote.minOutAmount.toString()) };
    };
    // Sell token fees first, then balance only the capital. This also works when the capital needs to buy token.
    const feeSwap = await buildSwap(true, exiting ? 0n : plan.feeX, true);
    if ("success" in feeSwap) return feeSwap;
    if (mode === "rebalance") {
      plan = customHarvestAfterFeeQuote(plan, x, y, price, feeSwap.outMin);
      if (!plan) return fail("No se pudo calcular el capital tras la cotización de comisiones.");
    }
    const capitalSwap = await buildSwap(plan.swapForY, plan.amountIn);
    if ("success" in capitalSwap) return capitalSwap;
    const swapIxs = [...feeSwap.ixs, ...capitalSwap.ixs];
    const harvest = exiting ? 0n : customHarvestAmount(plan, feeSwap.outMin);
    if (mode === "harvest" && harvest < CUSTOM_STEP_HARVEST_MIN[quote]) return small;
    const exitMin = y + capitalSwap.outMin;
    // A conservative share of the guaranteed exit proceeds belongs to fees, never new capital in Swap fees.
    const replacementHarvest = closing && feeMode === "harvest" ? rawFeeY + (x > 0n ? capitalSwap.outMin * rawFeeX / x : 0n) : 0n;
    const deposit = mode !== "rebalance" ? { depX: 0n, depY: 0n } : customHarvestDeposit(plan, x, y, capitalSwap.outMin);
    if (!deposit) return fail("El saldo es demasiado pequeño para rebalancear y cosechar.");
    const { depX, depY } = deposit;
    stage = "Nuevo rango centrado";
    const emptied = { ...data, totalXAmount: "0", totalYAmount: "0", feeX: new BN(0), feeY: new BN(0), rewardOne: new BN(0), rewardTwo: new BN(0), positionBinData: data.positionBinData.map((b) => ({ ...b, positionXAmount: "0", positionYAmount: "0", positionFeeXAmount: "0", positionFeeYAmount: "0", positionLiquidity: "0" })) } as typeof data;
    let addIxs: TransactionInstruction[] = [];
    if (mode === "rebalance") {
    const planned = await pool.simulateRebalancePositionWithBalancedStrategy(position, emptied, sdk.StrategyType.Spot, new BN(depX.toString()), new BN(depY.toString()), new BN(0), new BN(0));
    if (planned.binArrayCount > 0) return fail("El precio actual está en una zona sin liquidez preparada; rebalancear costaría una reserva extra no recuperable. Se reintentará.");
    const rebalance = await pool.rebalancePosition(planned, new BN(3), owner, 1);
    if (rebalance.initBinArrayInstructions.length) return fail("El precio actual está en una zona sin liquidez preparada. Se reintentará.");
    addIxs = rebalance.rebalancePositionInstruction;
    }
    const closeIxs = closing ? (await pool.closePosition({ owner, position: lb })).instructions : [];
    let core = stripBudget([...claimIxs, ...removalIxs, ...swapIxs, ...addIxs, ...closeIxs]);
    if (wsolAta) {
      core = stripNativeWrap(core, wsolAta);
      // The wrapped-SOL account must exist before the first instruction pays into it.
      const exists = wsolAta.equals(ataY) ? !!before[0] : !!before[1];
      if (!exists) core = [createAssociatedTokenAccountIdempotentInstruction(owner, wsolAta, owner, wsol), ...core];
    }
    // Nothing may move plain SOL or tokens directly: every transfer happens inside the pool program.
    if (core.some((ix) => ix.programId.equals(SystemProgram.programId) || ix.programId.equals(TOKEN_PROGRAM_ID) || ix.programId.equals(TOKEN_2022_PROGRAM_ID))) return fail("Este pool necesitaría movimientos fuera de lo permitido; no se preparó.");
    const existingAtas = new Set([before[0] ? ataY.toBase58() : "", before[1] ? ataX.toBase58() : ""].filter(Boolean));
    core = dropExistingAtaCreates(core, existingAtas);
    const block = await connection.getLatestBlockhash();
    const memoIx = options.memo ? new TransactionInstruction({ programId: new PublicKey("MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr"), keys: [], data: Buffer.from(options.memo) }) : null;
    const build = (ixs: TransactionInstruction[], units: number, priority: number) => new VersionedTransaction(new TransactionMessage({ payerKey: owner, recentBlockhash: block.blockhash, instructions: compactDepositInstructions([...computeBudgetIxs(units, priority), ...ixs]) }).compileToV0Message());
    const fits = (ixs: TransactionInstruction[]) => { try { return build(ixs, MAX_COMPUTE_UNITS, PRIORITY_MICRO_LAMPORTS).serialize().length <= 1232; } catch { return false; } };
    const instructions = memoIx && fits([...core, memoIx]) ? [...core, memoIx] : core;
    const simulate = async (units = MAX_COMPUTE_UNITS, priority = PRIORITY_MICRO_LAMPORTS) => {
      const tx = build(instructions, units, priority);
      if (tx.serialize().length > 1232) throw new Error("Tamaño excedido");
      const networkFee = await networkFeeOf(connection, tx.message, units, priority);
      const r = await connection.simulateTransaction(tx, { sigVerify: false, replaceRecentBlockhash: true, accounts: { encoding: "base64", addresses: addresses.map((a) => a.toBase58()) } });
      if (r.value.err || !r.value.accounts || r.value.accounts.length !== addresses.length) throw new Error(`Simulación rechazada ${JSON.stringify(r.value.err)} ${(r.value.logs ?? []).slice(-4).join(" | ")}`);
      return { tx, accounts: r.value.accounts, units: r.value.unitsConsumed, networkFee };
    };
    stage = "Simulación del rebalanceo";
    const sized = await simulate();
    const finalUnits = computeLimit(sized.units);
    const priority = options.adaptivePriority ? await recentAutopilotPriority(connection, finalUnits, [pool.pubkey, position]) : PRIORITY_MICRO_LAMPORTS;
    const final = await simulate(finalUnits, priority);
    const yLeft = tokenBalance(final.accounts[0] ?? null, mintY, owner, TOKEN_PROGRAM_ID) - yBefore, xLeft = tokenBalance(final.accounts[1] ?? null, mintX, owner, programX) - xBefore;
    const pa = final.accounts[2];
    let rangeOk = closing && (!pa || pa.lamports === 0);
    if (!closing && pa?.data[0] && pa.owner === pool.program.programId.toBase58()) {
      const state = sdk.wrapPosition(pool.program, position, { data: Buffer.from(pa.data[0], "base64"), owner: pool.program.programId, lamports: pa.lamports, executable: false } as AccountInfo<Buffer>);
      const shares = (list: { toString(): string }[]) => list.map((s) => s.toString()).join(",");
      rangeOk = state.lbPair().equals(pool.pubkey) && state.owner().equals(owner) && (exiting ? state.liquidityShares().every((s) => s.isZero()) : mode === "harvest" ? state.lowerBinId().toNumber() === data.lowerBinId && state.upperBinId().toNumber() === data.upperBinId && shares(state.liquidityShares()) === shares(wrapped.liquidityShares()) : state.lowerBinId().toNumber() <= active && state.upperBinId().toNumber() >= active && state.liquidityShares().some((s) => !s.isZero()));
    }
    const solSpent = BigInt(before[3]?.lamports ?? 0) - BigInt(final.accounts[3]?.lamports ?? 0);
    const newAtaRent = [0, 1].reduce((sum, i) => sum + BigInt(before[i] ? 0 : final.accounts[i]?.lamports ?? 0), 0n);
    let exitImpactOk = true;
    if (exiting) {
      const poolAfter = final.accounts[4];
      if (!poolAfter?.data[0] || poolAfter.owner !== pool.program.programId.toBase58()) exitImpactOk = false;
      else {
        const after = pool.program.coder.accounts.decode("lbPair", Buffer.from(poolAfter.data[0], "base64")) as typeof pool.lbPair;
        const next = Number(sdk.getPriceOfBinByBinId(after.activeId, after.binStep).toString());
        exitImpactOk = Number.isFinite(next) && Math.abs(next - price) / price <= Math.min(options.maxImpactPct ?? (closing ? 1.5 : 5), closing ? 1.5 : 5) / 100;
      }
    }
    const checks = { range: rangeOk, impact: exitImpactOk, balances: yLeft >= (exiting ? exitMin : harvest) && xLeft >= 0n && (!exiting || xLeft <= 1n), budget: solSpent <= final.networkFee + newAtaRent + 2_000_000n };
    if (!Object.values(checks).every(Boolean)) { log("checks", JSON.stringify({ ...checks, solSpent: solSpent.toString() })); return fail("El rebalanceo no superó todas las comprobaciones. No se pidió ninguna firma."); }
    if (options.prepare && Date.now() - startedAt > 45_000) return fail("La preparación tardó demasiado. Se reintentará.");
    const sol = quote === "SOL" ? await solUsd() : null;
    const value = mode === "harvest" ? null : customUsd(Number(depX) * price + Number(depY), quote, sol);
    const harvested = customHarvested(harvest, quote, sol);
    const gainsAddedUsd = mode === "rebalance" && feeMode === "compound" ? customCompoundedUsd(rawFeeX, rawFeeY, price, quote, sol) : undefined;
    const decimalsY = quote === "USDC" ? 6 : 9;
    return {
      success: true, quoteSymbol: quote, ...(exiting ? { exitRaw: exitMin.toString(), ...(closing ? { harvestRaw: replacementHarvest.toString() } : {}) } : { harvestRaw: harvest.toString() }),
      ...(value !== null ? { valueUsd: value.toFixed(2) } : {}),
      feesUsdc: tokenAmount(data.feeY.toString(), decimalsY), feesToken: tokenAmount(data.feeX.toString(), pool.tokenX.mint.decimals),
      usdcLeft: tokenAmount(yLeft.toString(), decimalsY), tokenLeft: tokenAmount(xLeft.toString(), pool.tokenX.mint.decimals),
      swapped: plan.feeX === 0n && plan.amountIn === 0n ? "none" : plan.feeX > 0n || plan.swapForY ? "token" : "usdc",
      bovedaFeeUsdc: "0",
      ...(harvested ? { harvested } : {}),
      ...(gainsAddedUsd ? { gainsAddedUsd } : {}),
      ...(mode === "harvest" ? {} : { direction: active < data.lowerBinId ? "down" as const : "up" as const }),
      message: mode === "harvest" ? "Cosecha verificada: las comisiones quedan en la billetera y la liquidez sigue abierta." : exiting ? "Salida de protección verificada: sin liquidez abierta; fondos en la moneda del par." : feeMode === "compound" ? "Rebalanceo verificado: la posición vuelve a quedar centrada con las comisiones reinvertidas." : "Rebalanceo verificado: la posición vuelve a quedar centrada y las comisiones quedan en la billetera.",
      ...(options.prepare ? { prepared: { transaction: Buffer.from(final.tx.serialize()).toString("base64"), expiresAt: startedAt + 45_000, lastValidBlockHeight: block.lastValidBlockHeight, wallet: input.wallet, position: input.position } } : {}),
    };
  } catch (error) {
    log(stage, error);
    return fail(`No se pudo preparar el rebalanceo. Etapa: ${stage}. No se firmó ni envió nada; la posición sigue intacta.`);
  }
}

/** Close-funded replacement: a new owner-derived PDA, no ephemeral key or broader signer policy.
 * The budget comes only from an independently verified receipt in the durable journal. */
export async function simulateCustomReplacementOpen(connection: Connection, input: { wallet: string; pool: string; source: string; budgetRaw: string }, options: { prepare?: boolean; adaptivePriority?: boolean } = {}): Promise<RebalanceResult & { replacementTarget?: string; replacementLower?: number }> {
  const started = Date.now();
  const fail = (message: string): RebalanceResult => ({ success: false, message });
  try {
    if (!isCustomAutopilotWallet(input.wallet) || catalogPools().has(input.pool) || !/^\d+$/.test(input.budgetRaw) || BigInt(input.budgetRaw) <= 0n) return fail("Capital de reemplazo no verificable.");
    if (await connection.getGenesisHash() !== MAINNET) return fail("Red no válida.");
    // A closed source can never be withdrawn again, and an old account still alive blocks opening.
    if (await connection.getAccountInfo(new PublicKey(input.source))) return fail("El cierre original aún no está verificado.");
    const sdk = await loadDlmmSdk();
    const pool = await sdk.DLMM.create(connection, new PublicKey(input.pool));
    const check = await poolCheck(connection, pool);
    if (check.blocked || !check.quote || pool.pubkey.toBase58() !== input.pool) return fail("El pool no permite una apertura segura.");
    const owner = new PublicKey(input.wallet), mintX = pool.lbPair.tokenXMint, mintY = pool.lbPair.tokenYMint;
    const programX = pool.tokenX.owner;
    const { lower, upper } = replacementRange(pool.lbPair.activeId);
    const lowerBytes = Buffer.alloc(4), widthBytes = Buffer.alloc(4);
    lowerBytes.writeInt32LE(lower); widthBytes.writeInt32LE(CUSTOM_REPLACEMENT_WIDTH);
    const [position] = PublicKey.findProgramAddressSync([Buffer.from("position"), pool.pubkey.toBuffer(), owner.toBuffer(), lowerBytes, widthBytes], pool.program.programId);
    const ataX = getAssociatedTokenAddressSync(mintX, owner, false, programX), ataY = getAssociatedTokenAddressSync(mintY, owner);
    const addresses = [ataY, ataX, position, owner, pool.pubkey];
    const before = await connection.getMultipleAccountsInfo(addresses);
    if (before[2]) return fail("Ya existe una posición en ese rango; no se usarán ni modificarán sus fondos.");
    const yBefore = tokenBalance(asSim(before[0]), mintY, owner, TOKEN_PROGRAM_ID), xBefore = tokenBalance(asSim(before[1]), mintX, owner, programX);
    const budget = BigInt(input.budgetRaw);
    if (yBefore < budget) return fail("El capital del cierre ya no está completo; no se usará dinero adicional.");
    // No new bin arrays: only the recoverable position rent and normal network/ATA rent are allowed.
    const coverage: PublicKey[] = [];
    const first = sdk.binIdToBinArrayIndex(new BN(lower)).toNumber(), last = sdk.binIdToBinArrayIndex(new BN(upper)).toNumber();
    for (let index = first; index <= last; index++) coverage.push(sdk.deriveBinArray(pool.pubkey, new BN(index), pool.program.programId)[0]);
    const arrays = await connection.getMultipleAccountsInfo(coverage);
    if (arrays.some(a => !a || !a.owner.equals(pool.program.programId))) return fail("El rango nuevo necesita liquidez preparada; se esperará sin gastar el capital.");
    const amountIn = budget / 2n;
    if (amountIn <= 0n) return fail("Capital demasiado pequeño.");
    const binArrays = await pool.getBinArrayForSwap(false, 4);
    const quote = pool.swapQuote(new BN(amountIn.toString()), false, new BN(100), binArrays);
    const impact = Number(quote.priceImpact.toString());
    if (!Number.isFinite(impact) || impact > 1.5 || quote.minOutAmount.isZero()) return fail("El intercambio movería demasiado el precio; se esperará.");
    const swap = await pool.swap({ inToken: mintY, outToken: mintX, inAmount: new BN(amountIn.toString()), minOutAmount: quote.minOutAmount, lbPair: pool.pubkey, user: owner, binArraysPubkey: quote.binArraysPubkey });
    const initialize = await pool.program.methods.initializePositionPda(lower, CUSTOM_REPLACEMENT_WIDTH).accountsPartial({ payer: owner, base: owner, position, lbPair: pool.pubkey, owner }).instruction();
    const add = await pool.addLiquidityByStrategy({ positionPubKey: position, totalXAmount: quote.minOutAmount, totalYAmount: new BN((budget - amountIn).toString()), strategy: { minBinId: lower, maxBinId: upper, strategyType: sdk.StrategyType.Spot }, user: owner, slippage: 1 });
    let core = stripBudget([initialize, ...swap.instructions, ...add.instructions]);
    if (mintY.toBase58() === WSOL_MINT) core = stripNativeWrap(core, ataY);
    if (core.some(ix => ix.programId.equals(SystemProgram.programId) || ix.programId.equals(TOKEN_PROGRAM_ID) || ix.programId.equals(TOKEN_2022_PROGRAM_ID))) return fail("Apertura fuera del permiso existente; no se firmó.");
    core = dropExistingAtaCreates(core, new Set([before[0] ? ataY.toBase58() : "", before[1] ? ataX.toBase58() : ""]));
    const block = await connection.getLatestBlockhash();
    const simulate = async (units: number, priority: number) => {
      const tx = new VersionedTransaction(new TransactionMessage({ payerKey: owner, recentBlockhash: block.blockhash, instructions: compactDepositInstructions([...computeBudgetIxs(units, priority), ...core]) }).compileToV0Message());
      if (tx.serialize().length > 1232 || tx.message.header.numRequiredSignatures !== 1) throw new Error("Apertura demasiado grande");
      const networkFee = await networkFeeOf(connection, tx.message, units, priority);
      const result = await connection.simulateTransaction(tx, { sigVerify: false, replaceRecentBlockhash: true, accounts: { encoding: "base64", addresses: addresses.map(a => a.toBase58()) } });
      if (result.value.err || result.value.accounts?.length !== addresses.length) throw new Error(`Apertura rechazada: ${JSON.stringify(result.value.err)}`);
      return { tx, accounts: result.value.accounts!, units: result.value.unitsConsumed, networkFee };
    };
    const sized = await simulate(MAX_COMPUTE_UNITS, PRIORITY_MICRO_LAMPORTS);
    const units = computeLimit(sized.units), priority = options.adaptivePriority ? await recentAutopilotPriority(connection, units, [pool.pubkey, position]) : PRIORITY_MICRO_LAMPORTS;
    const final = await simulate(units, priority), account = final.accounts[2];
    if (!account?.data[0] || account.owner !== pool.program.programId.toBase58()) return fail("Posición nueva no verificable.");
    const state = sdk.wrapPosition(pool.program, position, { data: Buffer.from(account.data[0], "base64"), owner: pool.program.programId, lamports: account.lamports, executable: false } as AccountInfo<Buffer>);
    const afterPool = final.accounts[4];
    if (!afterPool?.data[0] || afterPool.owner !== pool.program.programId.toBase58()) return fail("Precio final no verificable.");
    const poolAfter = pool.program.coder.accounts.decode("lbPair", Buffer.from(afterPool.data[0], "base64")) as typeof pool.lbPair;
    const initialPrice = Number(sdk.getPriceOfBinByBinId(pool.lbPair.activeId, pool.lbPair.binStep)), endPrice = Number(sdk.getPriceOfBinByBinId(poolAfter.activeId, poolAfter.binStep));
    const positionRent = BigInt(await connection.getMinimumBalanceForRentExemption(Buffer.from(account.data[0], "base64").length));
    const ataRent = [0, 1].reduce((n, i) => n + BigInt(before[i] ? 0 : final.accounts[i]?.lamports ?? 0), 0n);
    const spent = BigInt(before[3]?.lamports ?? 0) - BigInt(final.accounts[3]?.lamports ?? 0);
    const feeOwner = state.feeOwner();
    if (!state.owner().equals(owner) || !state.lbPair().equals(pool.pubkey) || !(feeOwner.equals(owner) || feeOwner.equals(PublicKey.default)) || !new BN(state.lockReleasePoint().toString()).isZero() || state.lowerBinId().toNumber() !== lower || state.upperBinId().toNumber() !== upper || !state.liquidityShares().some(s => !s.isZero()) || poolAfter.activeId < lower || poolAfter.activeId > upper || !Number.isFinite(initialPrice) || initialPrice <= 0 || !Number.isFinite(endPrice) || Math.abs(endPrice / initialPrice - 1) > 0.015 || tokenBalance(final.accounts[0] ?? null, mintY, owner, TOKEN_PROGRAM_ID) < yBefore - budget || tokenBalance(final.accounts[1] ?? null, mintX, owner, programX) < xBefore || spent > final.networkFee + ataRent + positionRent || account.lamports !== Number(positionRent)) return fail("La apertura no superó todas las comprobaciones de fondos y rango.");
    if (Date.now() - started > 45_000) return fail("Apertura vencida; se reintentará.");
    return { success: true, message: "Nueva posición de 69 bins verificada.", quoteSymbol: check.quote, replacementTarget: position.toBase58(), replacementLower: lower, ...(options.prepare ? { prepared: { transaction: Buffer.from(final.tx.serialize()).toString("base64"), expiresAt: started + 45_000, lastValidBlockHeight: block.lastValidBlockHeight, wallet: input.wallet, position: position.toBase58() } } : {}) };
  } catch (error) { log("Apertura de reemplazo", error); return fail("No se pudo preparar la nueva posición. El cierre no se repetirá."); }
}
