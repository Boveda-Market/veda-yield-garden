import { Buffer } from "buffer";
import { PublicKey, TransactionInstruction, TransactionMessage, VersionedTransaction, ComputeBudgetProgram, SystemProgram, type Connection, type AccountInfo } from "@solana/web3.js";
import { AccountLayout, TOKEN_PROGRAM_ID, TOKEN_2022_PROGRAM_ID, getAssociatedTokenAddressSync } from "@solana/spl-token";
import { address, createNoopSigner, createSolanaRpc, type Instruction } from "@solana/kit";
import { loadDlmmProSdk } from "./dlmm-pro-sdk.server";
import { readProPositions } from "./custom-pro.server";
import { CUSTOM_PRO_PROGRAMS, CUSTOM_PRO_MAX_RANGES, proRanges, proWeightShape, proWeightMultiplier, proShapeSwap, proSlotsMatch, proInRange, proImpactAllowed, proExitImpactAllowed, proSwapArrays } from "./custom-pro";
import { DLMM_PRO_PROGRAM, isCustomAutopilotWallet, WSOL_MINT, customUsd, customRebalancePlan, customCompoundedUsd, customHarvestAfterFeeQuote, customHarvestAmount, customHarvestDeposit, customHarvested, CUSTOM_STEP_HARVEST_MIN, CUSTOM_SURPLUS_MIN_USD, type CustomFeeMode } from "./custom-positions";
import { stripNativeWrap, solUsd } from "./custom-positions.server";
import { compactDepositInstructions, dropExistingAtaCreates } from "./compact-deposit";
import { computeBudgetIxs, computeLimit, MAX_COMPUTE_UNITS, PRIORITY_MICRO_LAMPORTS, networkFeeOf, recentAutopilotPriority } from "./compute-budget";
import { onlyAllowedPrograms } from "./autopilot";
import type { RebalanceResult } from "./dlmm";

const MAINNET = "5eykt4UsFv8P8NJdTREpY1vzqKqZKvdpKuc147dw2N9d";
type SimAccount = { owner: string; lamports: number; data: string[] } | null;
const asSim = (a: AccountInfo<Buffer> | null | undefined): SimAccount => a ? { owner: a.owner.toBase58(), lamports: a.lamports, data: [Buffer.from(a.data).toString("base64"), "base64"] } : null;
function balance(a: SimAccount | undefined, mint: PublicKey, owner: PublicKey, program: PublicKey) {
  if (!a) return 0n;
  if (a.owner !== program.toBase58() || !a.data[0]) throw new Error("Cuenta de token inesperada");
  const d = AccountLayout.decode(Buffer.from(a.data[0], "base64"));
  if (!d.mint.equals(mint) || !d.owner.equals(owner) || d.state !== 1) throw new Error("Cuenta de token inesperada");
  return d.amount;
}
function web3(ix: Instruction) {
  return new TransactionInstruction({ programId: new PublicKey(ix.programAddress), data: Buffer.from(ix.data ?? []), keys: (ix.accounts ?? []).map(a => ({ pubkey: new PublicKey(a.address), isSigner: a.role === 2 || a.role === 3, isWritable: a.role === 1 || a.role === 3 })) });
}

/** One atomic Pro recentre, same NFT, no wallet-token budget, no Bóveda fee, no top-level SOL transfer. Fees are harvested to the wallet on the money side. */
export async function simulateProRebalance(connection: Connection, input: { wallet: string; position: string; pool: string }, options: { prepare?: boolean; testInRange?: boolean; maxImpactPct?: number; memo?: string; adaptivePriority?: boolean; mode?: "rebalance" | "value" | "exit" | "harvest" | "sweep"; feeMode?: CustomFeeMode; sweepAmount?: bigint } = {}): Promise<RebalanceResult> {
  const started = Date.now();
  const mode = options.mode ?? "rebalance";
  const feeMode = options.feeMode ?? "harvest";
  const fail = (message: string): RebalanceResult => ({ success: false, message });
  let stage = "Lectura Pro";
  try {
    if (!isCustomAutopilotWallet(input.wallet)) return fail("No disponible para esta billetera.");
    if (options.testInRange && options.prepare) return fail("Una prueba dentro del rango nunca permite firmar.");
    if (await connection.getGenesisHash() !== MAINNET) return fail("La conexión no corresponde a la red principal.");
    const owner = new PublicKey(input.wallet), position = new PublicKey(input.position);
    const found = (await readProPositions(connection, owner)).find(p => p.position === input.position && p.pool === input.pool && !p.blocked);
    if (!found?.quote) return fail("La posición Pro no superó las comprobaciones de dueño y seguridad.");
    if (mode === "rebalance" && !found.outOfRange && !options.testInRange) return fail("La posición está dentro del rango; no necesita rebalanceo.");
    const sdk = await loadDlmmProSdk();
    const client = new sdk.DlmmProClient(createSolanaRpc(connection.rpcEndpoint));
    const poolAddress = address(input.pool);
    const { pool, positionArray: pa, positions } = await client.state.fetchPoolAndPositionArray(poolAddress, address(input.position));
    if (pa.pool !== input.pool || !positions.length || positions.length > CUSTOM_PRO_MAX_RANGES || pa.vesting.initialize !== 0) return fail("Solo se mantienen posiciones Pro de hasta 8 rangos y sin bloqueos.");
    const quote = found.quote;
    if (positions.some(s => s.permanentLockedLiquidity || s.vestingLiquidity) || !positions.some(s => s.unlockedLiquidity > 0n)) return fail("Esta posición Pro tiene liquidez bloqueada o está vacía.");
    const bitmap = sdk.liquidityBitmap(positions.map((_, i) => i));
    const activeIndexes = positions.flatMap((s, i) => s.unlockedLiquidity > 0n ? [i] : []);
    const activeBitmap = sdk.liquidityBitmap(activeIndexes);
    const nft = new PublicKey(pa.nftMint), nftAta = getAssociatedTokenAddressSync(nft, owner, false, TOKEN_2022_PROGRAM_ID);
    const mintX = new PublicKey(pool.tokenXMint), mintY = new PublicKey(pool.tokenYMint);
    const mint = await connection.getAccountInfo(mintX);
    if (!mint) return fail("No se pudo verificar la moneda.");
    const programX = mint.owner;
    const ataX = getAssociatedTokenAddressSync(mintX, owner, false, programX), ataY = getAssociatedTokenAddressSync(mintY, owner, false, TOKEN_PROGRAM_ID);
    const addresses = [owner, ataX, ataY, position, nftAta, new PublicKey(input.pool)];
    const before = await connection.getMultipleAccountsInfo(addresses);
    if (balance(asSim(before[4]), nft, owner, TOKEN_2022_PROGRAM_ID) !== 1n) return fail("El NFT de la posición no pertenece a esta billetera.");
    if (BigInt(before[0]?.lamports ?? 0) < 10_000_000n) return fail("Necesitas un poco más de reserva de operaciones.");
    const beforeX = balance(asSim(before[1]), mintX, owner, programX), beforeY = balance(asSim(before[2]), mintY, owner, TOKEN_PROGRAM_ID);
    const signer = createNoopSigner(address(input.wallet));
    const oldRange = positions.map(slot => ({ tickLowerId: slot.tickLowerId, tickUpperId: slot.tickUpperId }));
    const ranges = proRanges(pool.tickCurrentId, pool.tickSpacing, oldRange);
    if (!ranges) return fail("No se pudieron calcular rangos Pro válidos.");
    const range = ranges[0];
    if (!range) return fail("No se pudo calcular un rango Pro válido.");
    const ac = { pool: poolAddress, nftMint: pa.nftMint, owner: address(input.wallet), signer, tokenXMint: pool.tokenXMint, tokenYMint: pool.tokenYMint, tokenXProgram: address(programX.toBase58()), tokenYProgram: address(TOKEN_PROGRAM_ID.toBase58()), nftAccount: address(nftAta.toBase58()), tickRanges: oldRange.filter((_, i) => (positions[i]?.unlockedLiquidity ?? 0n) > 0n) };
    // A surplus sweep only swaps what the wallet already holds: no removal and no fee claim are built for it.
    const removal = mode === "sweep" ? { instructions: [] as Instruction[] } : await client.position.removeLiquidityByBps({ ...ac, parameters: { minAmountX: 0n, minAmountY: 0n, bps: 10_000, bitmap: activeBitmap, expectedLayoutVersion: pa.layoutVersion } });
    const claims = mode === "sweep" ? { instructions: [] as Instruction[] } : await client.position.claimFee({ ...ac, bitmap: activeBitmap });
    const wsolAta = mintY.toBase58() === WSOL_MINT ? ataY : mintX.toBase58() === WSOL_MINT ? ataX : null;
    const existing = new Set([before[1] ? ataX.toBase58() : "", before[2] ? ataY.toBase58() : ""].filter(Boolean));
    const clean = (ixs: Instruction[]) => {
      let out = ixs.map(web3).filter(ix => !ix.programId.equals(ComputeBudgetProgram.programId));
      if (wsolAta) out = stripNativeWrap(out, wsolAta);
      if (out.some(ix => ix.programId.equals(SystemProgram.programId) || ix.programId.equals(TOKEN_PROGRAM_ID) || ix.programId.equals(TOKEN_2022_PROGRAM_ID))) throw new Error("Movimiento directo no permitido");
      return dropExistingAtaCreates(compactDepositInstructions(out), existing);
    };
    const block = await connection.getLatestBlockhash();
    const build = (ixs: TransactionInstruction[], units: number, priority: number, lean = false) => new VersionedTransaction(new TransactionMessage({ payerKey: owner, recentBlockhash: block.blockhash, instructions: compactDepositInstructions([...(lean ? [ComputeBudgetProgram.setComputeUnitPrice({ microLamports: priority })] : computeBudgetIxs(units, priority)), ...ixs]) }).compileToV0Message());
    // A few bytes over the packet: drop the explicit unit limit and let the network default apply; the simulation still proves it is enough.
    const defaultUnits = (ixs: TransactionInstruction[]) => Math.min(MAX_COMPUTE_UNITS, 200_000 * ixs.length);
    // An oversized message cannot even be encoded: report it as too large, never as a crash.
    const size = (tx: VersionedTransaction) => { try { return tx.serialize().length; } catch { return 9999; } };
    const simulate = async (ixs: TransactionInstruction[], units = MAX_COMPUTE_UNITS, priority = PRIORITY_MICRO_LAMPORTS) => {
      let tx = build(ixs, units, priority);
      if (size(tx) > 1232) { units = defaultUnits(ixs); tx = build(ixs, units, priority, true); }
      if (size(tx) > 1232 || tx.message.addressTableLookups.length || tx.message.header.numRequiredSignatures !== 1 || !onlyAllowedPrograms(ixs.map(ix => ix.programId.toBase58()), CUSTOM_PRO_PROGRAMS)) throw new Error(`Operación Pro fuera de los límites (${size(tx)} bytes, ${tx.message.header.numRequiredSignatures} firmas)`);
      const fee = await networkFeeOf(connection, tx.message, units, priority);
      const r = await connection.simulateTransaction(tx, { sigVerify: false, replaceRecentBlockhash: true, accounts: { encoding: "base64", addresses: addresses.map(a => a.toBase58()) } });
      if (r.value.err || !r.value.accounts || r.value.accounts.length !== addresses.length) throw new Error(`Simulación Pro rechazada: ${JSON.stringify(r.value.err)} ${(r.value.logs ?? []).slice(-6).join(" | ")}`);
      return { tx, accounts: r.value.accounts, units: r.value.unitsConsumed, fee };
    };
    const price = Number(pool.sqrtPrice) ** 2 / Number(1n << 128n);
    if (!Number.isFinite(price) || price <= 0) return fail("Precio Pro no disponible.");
    // SPL and Token-2022 mints both keep their decimals at byte 44.
    const decimalsX = mint.data.length > 44 ? mint.data[44] : undefined;
    const priceUi = decimalsX === undefined || decimalsX > 18 ? NaN : price * 10 ** (decimalsX - (quote === "USDC" ? 6 : 9));

    const maxBps = Math.min(mode === "exit" ? 500 : 150, Math.floor((options.maxImpactPct ?? 1.5) * 100));
    const impactAllowed = mode === "exit" ? proExitImpactAllowed : proImpactAllowed;
    const buildSwap = async (swapForY: boolean, amountIn: bigint, feeOnly = false) => {
      if (amountIn <= 0n) return { instructions: [] as Instruction[], min: 0n, after: null, slim: null };
      stage = "Cotización Pro";
      const q = await client.pool.quoteExactIn({ pool: poolAddress, inputAmount: amountIn, swapForY, swapper: address(input.wallet), maxTickArrays: 4 });
      if (q.quote.amountLeft !== 0n || !impactAllowed(pool.sqrtPrice, q.quote.nextSqrtPrice, maxBps)) return fail(mode === "exit" ? "La salida supera el límite de impacto del 5%; no se firmará." : "El cambio movería más de 1.5% el precio; el piloto esperará.");
      const min = q.quote.transferFeeExcludedOutAmount * 99n / 100n;
      if (min <= 0n) return feeOnly ? { instructions: [] as Instruction[], min: 0n, after: null, slim: null } : fail("No hay liquidez suficiente para recentrar la posición Pro.");
      const swapWith = async (tickArrays: typeof q.tickArrays) => (await client.pool.swap({ ...ac, user: signer, swapForY, tickArrays, tickArrayBitmapExtension: q.tickArrayBitmapExtension, parameters: { inputAmount: amountIn, minimumOutputAmount: min } })).instructions;
      // Same quote with only the price-step accounts it really crosses (plus `margin` spare): used only when the packet is too large.
      const slim = async (margin: number) => { const fewer = proSwapArrays(q.tickArrays, q.quote.consumedTickArrayIndexes.length, margin); return fewer ? swapWith(fewer) : null; };
      return { instructions: await swapWith(q.tickArrays), min, after: { sqrtPrice: q.quote.nextSqrtPrice, tickId: q.quote.nextTickId, out: q.quote.transferFeeExcludedOutAmount }, slim };
    };

    // A surplus left outside the ranges by a confirmed recentre gets its own swap to the money side: liquidity untouched.
    if (mode === "sweep") {
      const wanted = options.sweepAmount ?? 0n;
      const amount = wanted > beforeX ? beforeX : wanted;
      const sol = quote === "SOL" ? await solUsd() : null;
      const worth = amount > 0n ? customUsd(Number(amount) * price, quote, sol) : null;
      const none: RebalanceResult = { success: false, belowMinimum: true, message: "El sobrante ya no llega al mínimo; se dejará en la billetera." };
      if (amount <= 0n || worth === null || worth < CUSTOM_SURPLUS_MIN_USD) return none;
      const sold = await buildSwap(true, amount, true);
      if ("success" in sold) return sold;
      if (!sold.instructions.length || sold.min <= 0n) return none;
      stage = "Simulación final Pro";
      const core = clean(sold.instructions);
      const sized = await simulate(core);
      const tight = computeLimit(sized.units);
      const units = size(build(core, tight, PRIORITY_MICRO_LAMPORTS)) > 1232 ? defaultUnits(core) : tight;
      const priority = options.adaptivePriority ? await recentAutopilotPriority(connection, units, [position, new PublicKey(input.pool)]) : PRIORITY_MICRO_LAMPORTS;
      const final = await simulate(core, units, priority);
      const post = final.accounts[3];
      if (!post?.data[0] || post.owner !== DLMM_PRO_PROGRAM) return fail("No se pudo verificar la posición Pro.");
      const state = sdk.getPositionArrayDecoder().decode(Buffer.from(post.data[0], "base64"));
      const slots = sdk.decodePositionsFromData(Buffer.from(post.data[0], "base64"), false);
      const leftX = balance(final.accounts[1], mintX, owner, programX) - beforeX;
      const leftY = balance(final.accounts[2], mintY, owner, TOKEN_PROGRAM_ID) - beforeY;
      const spent = BigInt(before[0]?.lamports ?? 0) - BigInt(final.accounts[0]?.lamports ?? 0);
      if (state.pool !== input.pool || state.nftMint !== pa.nftMint || !proSlotsMatch(positions, slots, "harvest") || leftX !== -amount || leftY < sold.min || balance(final.accounts[4], nft, owner, TOKEN_2022_PROGRAM_ID) !== 1n || spent > final.fee + 2_000_000n) {
        return fail("El cambio del sobrante no superó todas las comprobaciones; no se firmará.");
      }
      const harvested = customHarvested(leftY, quote, sol);
      return { success: true, quoteSymbol: quote, harvestRaw: leftY.toString(), bovedaFeeUsdc: "0", ...(harvested ? { harvested } : {}), message: "Sobrante cambiado a la moneda del par; la liquidez sigue intacta.", ...(options.prepare ? { prepared: { transaction: Buffer.from(final.tx.serialize()).toString("base64"), wallet: input.wallet, position: input.position, expiresAt: started + 45_000, lastValidBlockHeight: block.lastValidBlockHeight } } : {}) };
    }
    stage = "Verificación de fondos propios";
    const withdrew = await simulate(clean([...claims.instructions, ...removal.instructions]));
    const x = balance(withdrew.accounts[1], mintX, owner, programX) - beforeX;
    const y = balance(withdrew.accounts[2], mintY, owner, TOKEN_PROGRAM_ID) - beforeY;
    if (x < 0n || y < 0n || (x === 0n && y === 0n)) return fail("No se verificaron fondos propios suficientes.");
    if (mode === "value") return { success: true, message: "Valor estimado Pro.", quoteSymbol: quote, ...(Number.isFinite(priceUi) && priceUi > 0 ? { priceUi } : {}), valueRaw: (BigInt(Math.floor(Number(x) * price)) + y).toString() };

    stage = "Comisiones Pro";
    // Fees alone, measured by simulation: that part is harvested and never returns to the range.
    const claimed = await simulate(clean(claims.instructions));
    const feeX = balance(claimed.accounts[1], mintX, owner, programX) - beforeX, feeY = balance(claimed.accounts[2], mintY, owner, TOKEN_PROGRAM_ID) - beforeY;
    const small: RebalanceResult = { success: false, belowMinimum: true, message: "Las comisiones pendientes aún no llegan al mínimo; se esperará." };
    if (mode === "harvest" && (feeX < 0n || feeY < 0n)) return fail("No se pudieron medir las comisiones Pro.");
    if (mode === "harvest" && feeX === 0n && feeY === 0n) return small;
    // A fee harvest leaves liquidity untouched: it only claims and sells the token-side fees.
    let plan = mode === "exit" ? { feeX: 0n, feeY: 0n, swapForY: true, amountIn: x } : mode === "harvest" ? { feeX, feeY, swapForY: true, amountIn: 0n } : customRebalancePlan(x, y, feeX, feeY, price, feeMode);
    if (!plan) return fail("No se pudo calcular la cosecha de comisiones Pro.");
    const multi = positions.length > 1;
    // Several ranges are re-added as `unit * weight`: the program's compact form, so the whole recentre fits one packet.
    const shape = proWeightShape(positions.map(s => s.unlockedLiquidity));
    if (!shape) return fail("No se pudo leer la distribución de la posición Pro.");
    const amountsAt = (tickCurrentId: number, currentSqrtPrice: bigint) => ranges.map((r, i) => sdk.getAmountsFromLiquidity({ ...r, tickCurrentId, currentSqrtPrice, liquidity: BigInt(shape.weights[i] ?? 0) * shape.unit }));
    let shapeAmounts = amountsAt(pool.tickCurrentId, pool.sqrtPrice);
    const priceNumerator = pool.sqrtPrice * pool.sqrtPrice, priceDenominator = 1n << 128n;
    // The capital balance starts at the pool price and is refined with the quoted execution price.
    let tradeNumerator = priceNumerator, tradeDenominator = priceDenominator;
    const shapePlan = (p: NonNullable<typeof plan>) => {
      const capitalSwap = proShapeSwap(x - p.feeX, y - p.feeY, shapeAmounts, tradeNumerator, tradeDenominator);
      return capitalSwap ? { ...p, ...capitalSwap } : null;
    };
    if (mode === "rebalance" && multi) {
      plan = shapePlan(plan);
      if (!plan) return fail("No se pudo equilibrar el capital para sus rangos Pro.");
    }
    type Slim = ((margin: number) => Promise<Instruction[] | null>) | null;
    let feeSwap: { instructions: Instruction[]; min: bigint; slim: Slim }, capitalSwap: { instructions: Instruction[]; min: bigint; slim: Slim };
    // Opposite directions: token fees stay in the range as capital and their exact pool-price value is harvested from the money side instead.
    const internal = mode === "rebalance" && multi && plan.feeX > 0n && !plan.swapForY ? plan.feeX * priceNumerator / priceDenominator : 0n;
    const netted = internal > 0n && y - plan.feeY >= internal ? proShapeSwap(x, y - plan.feeY - internal, shapeAmounts, priceNumerator, priceDenominator) : null;
    if (netted) plan = { feeX: 0n, feeY: plan.feeY + internal, ...netted };
    if (mode === "rebalance" && multi && (plan.feeX === 0n || plan.swapForY)) {
      // One net in-pool swap: token fees and capital travel together and the guaranteed minimum is shared pro rata.
      // The deposit happens at the price the swap leaves behind, so the split is re-quoted against that price.
      let total = 0n, net: { instructions: Instruction[]; min: bigint; slim: Slim } | null = null;
      for (let pass = 0; pass < 4; pass++) {
        const amount: bigint = plan.feeX + plan.amountIn;
        const quoted = await buildSwap(plan.swapForY, amount, plan.amountIn === 0n);
        if ("success" in quoted) return quoted;
        total = amount; net = quoted;
        if (plan.feeX > 0n && quoted.min * plan.feeX / amount === 0n) {
          // A fee share rounded to zero cannot be harvested: fold that dust into capital.
          const folded = customHarvestAfterFeeQuote(plan, x, y, price, 0n);
          plan = folded && shapePlan(folded);
          if (!plan) return fail("No se pudo equilibrar el capital Pro tras cotizar las comisiones.");
          net = null;
          continue;
        }
        if (!quoted.after || quoted.after.out <= 0n) break;
        shapeAmounts = amountsAt(quoted.after.tickId, quoted.after.sqrtPrice);
        if (pass >= 2) break;
        [tradeNumerator, tradeDenominator] = plan.swapForY ? [quoted.after.out, amount] : [amount, quoted.after.out];
        const refined = shapePlan(plan);
        if (!refined || refined.swapForY !== plan.swapForY || refined.amountIn === plan.amountIn) break;
        plan = refined;
        net = null;
      }
      if (!net) return fail("No se pudo estabilizar el intercambio del recentrado Pro; se reintentará.");
      const feeMin = plan.feeX > 0n && total > 0n ? net.min * plan.feeX / total : 0n;
      feeSwap = { instructions: [], min: feeMin, slim: null };
      capitalSwap = { instructions: net.instructions, min: net.min - feeMin, slim: net.slim };
    } else {
    // Token fees are sold even when the capital swap goes in the opposite direction.
    const sold = await buildSwap(true, mode === "exit" ? 0n : plan.feeX, true);
    if ("success" in sold) return sold;
    feeSwap = sold;
    if (mode === "rebalance") {
      plan = customHarvestAfterFeeQuote(plan, x, y, price, feeSwap.min);
      if (!plan) return fail("No se pudo calcular el capital Pro tras la cotización de comisiones.");
      if (multi) {
        plan = shapePlan(plan);
        if (!plan) return fail("No se pudo equilibrar el capital Pro tras cotizar las comisiones.");
      }
    }
    const traded = await buildSwap(plan.swapForY, plan.amountIn);
    if ("success" in traded) return traded;
    capitalSwap = traded;
    }
    const swap = [...feeSwap.instructions, ...capitalSwap.instructions];
    let head: Instruction[] = [], tail: Instruction[] = [];
    const harvest = mode === "exit" ? 0n : customHarvestAmount(plan, feeSwap.min);
    if (mode === "harvest" && harvest < CUSTOM_STEP_HARVEST_MIN[quote]) return small;
    const exitMin = y + capitalSwap.min;
    const capital = mode !== "rebalance" ? { depX: 0n, depY: 0n } : customHarvestDeposit(plan, x, y, capitalSwap.min);
    if (!capital) return fail("Fondos Pro insuficientes para el nuevo rango.");
    const dx = capital.depX, dy = capital.depY;
    stage = "Nuevo rango Pro";
    let minLiquidity = 0n;
    let expectedLiquidities: bigint[] = [];
    if (mode === "rebalance") {
    const expand = await client.position.expandPosition({ pool: poolAddress, nftMint: pa.nftMint, owner: ac.owner, signer, payer: signer, tickRanges: ranges });
    const remove = await client.position.removePosition({ pool: poolAddress, nftMint: pa.nftMint, owner: ac.owner, signer, rentReceiver: ac.owner, nftAccount: ac.nftAccount, tickRanges: oldRange, parameters: { bitmap, expectedLayoutVersion: pa.layoutVersion + 1 } });
    let deposit: { instructions: Instruction[] };
    if (!multi) {
      minLiquidity = sdk.getLiquidityFromAmounts({ maxTokenX: dx, maxTokenY: dy, tickLowerId: range.tickLowerId, tickUpperId: range.tickUpperId, tickCurrentId: pool.tickCurrentId, currentSqrtPrice: pool.sqrtPrice }) * 98n / 100n;
      if (minLiquidity <= 0n) return fail("La posición es demasiado pequeña para recentrarla.");
      expectedLiquidities = [minLiquidity];
      deposit = await client.position.addLiquidityImbalance({ ...ac, tickRanges: ranges, parameters: { index: 0, maxAmountX: dx || null, maxAmountY: dy || null, expectedLayoutVersion: pa.layoutVersion + 2, slippage: { sqrtPriceSlippage: null, minLiquidity } } });
    } else {
      const multiplier = proWeightMultiplier(shape.unit, shapeAmounts, dx, dy);
      if (!multiplier) return fail("La posición es demasiado pequeña para conservar sus rangos.");
      expectedLiquidities = shape.weights.map(w => BigInt(w) * multiplier);
      const indexes = shape.weights.flatMap((w, i) => w > 0 ? [i] : []);
      deposit = await client.position.addLiquidityByWeight({ ...ac, tickRanges: ranges.filter((_, i) => (shape.weights[i] ?? 0) > 0), parameters: { bitmap: sdk.liquidityBitmap(indexes), multiplier, liquidities: Uint8Array.from(shape.weights.filter(w => w > 0)), maxAmountX: dx, maxAmountY: dy, expectedLayoutVersion: pa.layoutVersion + 2 } });
    }
    // Expansion precedes the swap and deposit, preserving the v1 recentre order.
    head = [...expand.instructions, ...remove.instructions];
    tail = deposit.instructions;
    }
    const assemble = (s: Instruction[]) => clean(mode === "harvest" ? [...claims.instructions, ...s] : [...claims.instructions, ...removal.instructions, ...(mode === "exit" ? s : [...head, ...s, ...tail])]);
    let core = assemble(swap);
    // Too large for one packet (a missing token account or a Token-2022 coin adds accounts): keep the same swap with fewer spare price-step accounts.
    for (const margin of [1, 0]) {
      if (size(build(core, MAX_COMPUTE_UNITS, PRIORITY_MICRO_LAMPORTS, true)) <= 1232) break;
      const slimFee = await feeSwap.slim?.(margin) ?? null, slimCapital = await capitalSwap.slim?.(margin) ?? null;
      if (slimFee || slimCapital) core = assemble([...(slimFee ?? feeSwap.instructions), ...(slimCapital ?? capitalSwap.instructions)]);
    }
    if (options.memo) {
      const memo = new TransactionInstruction({ programId: new PublicKey("MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr"), keys: [], data: Buffer.from(options.memo) });
      try { if (build([...core, memo], MAX_COMPUTE_UNITS, PRIORITY_MICRO_LAMPORTS).serialize().length <= 1232) core.push(memo); } catch { /* optional receipt memo */ }
    }
    stage = "Simulación final Pro";
    const sized = await simulate(core);
    const tight = computeLimit(sized.units);
    const units = size(build(core, tight, PRIORITY_MICRO_LAMPORTS)) > 1232 ? defaultUnits(core) : tight;
    const priority = options.adaptivePriority ? await recentAutopilotPriority(connection, units, [position, new PublicKey(input.pool)]) : PRIORITY_MICRO_LAMPORTS;
    const final = await simulate(core, units, priority);
    const post = final.accounts[3], postPool = final.accounts[5];
    if (!post?.data[0] || post.owner !== DLMM_PRO_PROGRAM || !postPool?.data[0] || postPool.owner !== DLMM_PRO_PROGRAM) return fail("No se pudo verificar el rango resultante.");
    const state = sdk.getPositionArrayDecoder().decode(Buffer.from(post.data[0], "base64"));
    const slots = sdk.decodePositionsFromData(Buffer.from(post.data[0], "base64"), false);
    const ps = sdk.getPoolDecoder().decode(Buffer.from(postPool.data[0], "base64"));
    const leftX = balance(final.accounts[1], mintX, owner, programX) - beforeX, leftY = balance(final.accounts[2], mintY, owner, TOKEN_PROGRAM_ID) - beforeY;
    const spent = BigInt(before[0]?.lamports ?? 0) - BigInt(final.accounts[0]?.lamports ?? 0);
    const rent = [1, 2].reduce((sum, i) => sum + BigInt(before[i] ? 0 : final.accounts[i]?.lamports ?? 0), 0n);
    const rangesOk = mode === "rebalance" ? slots.length === ranges.length && slots.every((s, i) => {
      const r = ranges[i], minimum = expectedLiquidities[i];
      return !!r && minimum !== undefined && s.tickLowerId === r.tickLowerId && s.tickUpperId === r.tickUpperId && s.permanentLockedLiquidity === 0n && s.vestingLiquidity === 0n && (multi ? s.unlockedLiquidity === minimum : s.unlockedLiquidity >= minimum);
    }) && proInRange(ps.tickCurrentId, slots) : proSlotsMatch(positions, slots, mode);
    const surplusValue = leftX * priceNumerator + (leftY - harvest) * priceDenominator;
    const capitalValue = (x - plan.feeX) * priceNumerator + (y - plan.feeY) * priceDenominator;
    if (mode === "rebalance" && multi && surplusValue * 100n > capitalValue * 3n) return fail("El recentrado dejaría demasiado capital fuera de sus rangos; no se firmará.");
    if (state.pool !== input.pool || state.nftMint !== pa.nftMint || !rangesOk || !impactAllowed(pool.sqrtPrice, ps.sqrtPrice, maxBps) || leftX < 0n || (mode === "exit" && leftX > 1n) || leftY < (mode === "exit" ? exitMin : harvest) || balance(final.accounts[4], nft, owner, TOKEN_2022_PROGRAM_ID) !== 1n || spent > final.fee + rent + 2_000_000n) return fail("El recentrado Pro no superó todas las comprobaciones; no se firmará.");
    if (options.prepare && Date.now() - started > 45_000) return fail("La preparación Pro tardó demasiado; se reintentará.");
    const sol = quote === "SOL" ? await solUsd() : null;
    const surplusUsd = leftX > 0n ? customUsd(Number(leftX) * price, quote, sol) : null;
    const deposited = mode === "rebalance" && multi ? slots.map(s => sdk.getAmountsFromLiquidity({ tickLowerId: s.tickLowerId, tickUpperId: s.tickUpperId, tickCurrentId: ps.tickCurrentId, currentSqrtPrice: ps.sqrtPrice, liquidity: s.unlockedLiquidity })) : null;
    const value = mode === "harvest" ? null : deposited ? customUsd(deposited.reduce((n, a) => n + Number(a.amountX) * price + Number(a.amountY), 0), quote, sol) : customUsd(Number(dx) * price + Number(dy), quote, sol);
    const harvested = customHarvested(harvest, quote, sol);
    const gainsAddedUsd = mode === "rebalance" && feeMode === "compound" ? customCompoundedUsd(feeX, feeY, price, quote, sol) : undefined;
    return { success: true, quoteSymbol: quote, ...(mode === "exit" ? { exitRaw: exitMin.toString() } : { harvestRaw: harvest.toString() }), bovedaFeeUsdc: "0", ...(leftX > 0n ? { surplusRaw: leftX.toString(), ...(surplusUsd !== null ? { surplusUsd: surplusUsd.toFixed(2) } : {}) } : {}), ...(harvested ? { harvested } : {}), ...(gainsAddedUsd ? { gainsAddedUsd } : {}), ...(mode === "harvest" ? {} : { direction: pool.tickCurrentId < Math.min(...oldRange.map(r => r.tickLowerId)) ? "down" as const : "up" as const }), message: mode === "harvest" ? "Cosecha Pro verificada: las comisiones quedan en la billetera y la liquidez sigue abierta." : mode === "exit" ? "Salida Pro verificada: liquidez retirada y fondos en la moneda del par." : feeMode === "compound" ? "Recentrado Pro verificado, con el mismo NFT y las comisiones reinvertidas." : "Recentrado Pro verificado, con el mismo NFT; las comisiones quedan en la billetera.", ...(value !== null ? { valueUsd: value.toFixed(2) } : {}), ...(options.prepare ? { prepared: { transaction: Buffer.from(final.tx.serialize()).toString("base64"), wallet: input.wallet, position: input.position, expiresAt: started + 45_000, lastValidBlockHeight: block.lastValidBlockHeight } } : {}) };
  } catch (error) {
    console.error("[pro-rebalance]", stage, String(error instanceof Error ? error.message : error).replace(/api-key=[^&\s"]+/gi, "api-key=***").slice(0, 500));
    return fail(`No se pudo verificar el recentrado Pro. Etapa: ${stage}. No se firmó ni envió nada.`);
  }
}
