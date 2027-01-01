// @vitest-environment node
import { describe, expect, it, vi } from "vitest";
import { Keypair, PublicKey, SystemProgram, TransactionInstruction, type Connection } from "@solana/web3.js";
import { TOKEN_PROGRAM_ID, createCloseAccountInstruction, createSyncNativeInstruction } from "@solana/spl-token";
import { CUSTOM_AUTOPILOT_WALLETS, CUSTOM_VAULT_ID, WSOL_MINT, customCompoundKey, customPauseKey, customQuote, customTokenSafe, customUsd, isCustomAutopilotWallet, CUSTOM_WAIT_MS, customHarvestPlan, customRebalancePlan, customCompoundedUsd, customHarvestAfterFeeQuote, customHarvestAmount, customHarvestDeposit, customHarvested } from "@/lib/custom-positions";
import { readCustomPositions, simulateCustomRebalance, stripNativeWrap } from "@/lib/custom-positions.server";
import { vaultFromResult, autopilotReceiptTag, autopilotPositionDecision, autopilotDoneText, rebalanceHarvestFromResult } from "@/lib/autopilot";

const USDC = "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v";
const OWNER = "8Jp2KwLmcEuu3iNbWHpr77mHY6fnFHTJuWAwa6nG5P91";

describe("posiciones abiertas por cuenta propia", () => {
  it("solo la billetera designada entra al mantenimiento", () => {
    expect(CUSTOM_AUTOPILOT_WALLETS).toEqual([OWNER]);
    expect(isCustomAutopilotWallet(OWNER)).toBe(true);
    expect(isCustomAutopilotWallet(Keypair.generate().publicKey.toBase58())).toBe(false);
    expect(isCustomAutopilotWallet(null)).toBe(false);
  });

  it("mantiene pares contra USDC o SOL y ningún otro", () => {
    expect(customQuote("AINN", USDC, USDC)).toBe("USDC");
    expect(customQuote("AINN", WSOL_MINT, USDC)).toBe("SOL");
    expect(customQuote(WSOL_MINT, "AINN", USDC)).toBeNull();
    expect(customQuote("AINN", "OTRA", USDC)).toBeNull();
  });

  it("rechaza monedas congelables, de emisión libre o con reglas de transferencia", () => {
    const safe = { freezeAuthority: false, mintAuthority: false, token2022: false, extensionsSafe: true };
    expect(customTokenSafe(safe)).toBe(true);
    expect(customTokenSafe({ ...safe, token2022: true })).toBe(true);
    expect(customTokenSafe({ ...safe, freezeAuthority: true })).toBe(false);
    expect(customTokenSafe({ ...safe, mintAuthority: true })).toBe(false);
    expect(customTokenSafe({ ...safe, token2022: true, extensionsSafe: false })).toBe(false);
  });

  it("nunca inventa dólares cuando falta el precio de SOL", () => {
    expect(customUsd(2_500_000, "USDC", null)).toBe(2.5);
    expect(customUsd(2_000_000_000, "SOL", 60)).toBe(120);
    expect(customUsd(2_000_000_000, "SOL", null)).toBeNull();
    expect(customUsd(2_000_000_000, "SOL", 0)).toBeNull();
  });

  it("deja el SOL de la posición envuelto: quita solo el envolver y desenvolver de su propia cuenta", () => {
    const owner = Keypair.generate().publicKey, wsolAta = Keypair.generate().publicKey, other = Keypair.generate().publicKey;
    const pool = new TransactionInstruction({ programId: new PublicKey("LBUZKhRxPF3XUpBCjp4YzTKgLccjZhTSDM9YuVaPwxo"), keys: [], data: Buffer.from([1]) });
    const wrap = SystemProgram.transfer({ fromPubkey: owner, toPubkey: wsolAta, lamports: 5 });
    const sendAway = SystemProgram.transfer({ fromPubkey: owner, toPubkey: other, lamports: 5 });
    const closeOther = createCloseAccountInstruction(other, owner, owner);
    const kept = stripNativeWrap([wrap, createSyncNativeInstruction(wsolAta), pool, createCloseAccountInstruction(wsolAta, owner, owner), sendAway, closeOther], wsolAta);
    // Anything that is not the wrap/unwrap of that exact account stays, so the later "no direct transfers" check still refuses it.
    expect(kept).toEqual([pool, sendAway, closeOther]);
    expect(kept.some((ix) => ix.programId.equals(TOKEN_PROGRAM_ID))).toBe(true);
  });

  it("otra billetera no lee ni prepara nada, y las bóvedas del catálogo quedan fuera", async () => {
    const connection = new Proxy({}, { get: () => vi.fn(() => { throw new Error("no debe leerse la red"); }) }) as unknown as Connection;
    const stranger = Keypair.generate().publicKey;
    expect(await readCustomPositions(connection, stranger)).toEqual([]);
    const refused = await simulateCustomRebalance(connection, { wallet: stranger.toBase58(), position: stranger.toBase58(), pool: stranger.toBase58() });
    expect(refused.success).toBe(false);
    expect(refused.prepared).toBeUndefined();
    const catalog = await simulateCustomRebalance(connection, { wallet: OWNER, position: stranger.toBase58(), pool: "7ubS3GccjhQY99AYNKXjNJqnXjaokEdfdV915xnCb96r" });
    expect(catalog.success).toBe(false);
    expect(catalog.prepared).toBeUndefined();
  });

  it("recibos y pausa usan claves que el piloto ya entiende", () => {
    expect(vaultFromResult("Rebalanceada" + autopilotReceiptTag({ vaultId: CUSTOM_VAULT_ID }))).toBe("custom");
    expect(customPauseKey("abc")).toBe("autopilot:paused:abc");
    expect(customCompoundKey("abc")).toBe("autopilot:compound:abc");
  });

  it("cosecha las comisiones en la moneda del par: solo el capital vuelve al rango", () => {
    // Fuera de rango por abajo: capital de 1,000 monedas más comisiones de 10 monedas y 5 del lado del dinero; precio 2.
    const plan = customHarvestPlan(1_010n, 5n, 10n, 5n, 2)!;
    expect(plan.feeX).toBe(10n); // Esas 10 monedas se venden aparte, siempre a la moneda del par.
    expect(customHarvestAmount(plan, 20n)).toBe(25n); // 5 + la salida mínima de vender las 10 monedas.
    expect(plan.swapForY).toBe(true);
    expect(plan.amountIn).toBe(500n); // Solo la mitad del capital; las comisiones no se mezclan con ese intercambio.
    const dep = customHarvestDeposit(plan, 1_010n, 5n, 1_000n)!;
    expect(dep).toEqual({ depX: 500n, depY: 1_000n }); // Sin reservar 1% del token en la billetera.
    // Fuera de rango por arriba: el capital compra moneda, pero las comisiones de la moneda se venden aparte y no se recompran.
    const up = customHarvestPlan(10n, 2_025n, 10n, 5n, 2)!;
    expect(up).toEqual({ feeX: 10n, feeY: 5n, swapForY: false, amountIn: 1_010n });
    expect(customHarvestAmount(up, 20n)).toBe(25n);
    expect(customHarvestDeposit(up, 10n, 2_025n, 480n)).toEqual({ depX: 480n, depY: 1_010n });
  });

  it("en modo autocompound reinvierte todas las comisiones dentro del nuevo rango sin retener cosecha", () => {
    // Capital 1,000 + comisiones 10 monedas y 20 del lado del dinero; precio 2 → total 2,040, mitad 1,020.
    const plan = customRebalancePlan(1_010n, 20n, 10n, 20n, 2, "compound")!;
    expect(plan).toEqual({ feeX: 0n, feeY: 0n, swapForY: true, amountIn: 500n });
    expect(customHarvestAmount(plan, 0n)).toBe(0n);
    expect(customHarvestDeposit(plan, 1_010n, 20n, 1_000n)).toEqual({ depX: 510n, depY: 1_020n });
    expect(customCompoundedUsd(10_000_000n, 20_000_000n, 2, "SOL", 100)).toBe("4.00");
    expect(customCompoundedUsd(10_000_000n, 20_000_000n, 2, "SOL", null)).toBeUndefined();
    expect(customRebalancePlan(10n, 10n, 11n, 0n, 2, "compound")).toBeNull();
    // En modo harvest conserva el comportamiento actual de separar comisiones.
    expect(customRebalancePlan(1_010n, 20n, 10n, 20n, 2, "harvest")).toEqual({ feeX: 10n, feeY: 20n, swapForY: true, amountIn: 500n });
  });

  it("una comisión cuyo cambio redondea a cero no bloquea el capital ni inventa cosecha", () => {
    const original = customHarvestPlan(1_001n, 5n, 1n, 5n, 0.01)!;
    const dust = customHarvestAfterFeeQuote(original, 1_001n, 5n, 0.01, 0n)!;
    expect(dust).toEqual({ feeX: 0n, feeY: 5n, swapForY: true, amountIn: 500n });
    expect(customHarvestAmount(dust, 0n)).toBe(5n);
    expect(customHarvestDeposit(dust, 1_001n, 5n, 4n)).toEqual({ depX: 501n, depY: 4n });
    expect(customHarvestAfterFeeQuote(original, 1_001n, 5n, 0.01, 1n)).toBe(original);
    expect(customHarvestAfterFeeQuote(original, 1_001n, 5n, 0.01, -1n)).toBeNull();
  });

  it("sin comisiones no retiene nada y nunca prepara con datos imposibles", () => {
    expect(customHarvestPlan(1_000n, 0n, 0n, 0n, 2)).toEqual({ feeX: 0n, feeY: 0n, swapForY: true, amountIn: 500n });
    expect(customHarvestPlan(10n, 10n, 11n, 0n, 2)).toBeNull();
    expect(customHarvestPlan(10n, 10n, 0n, 0n, 0)).toBeNull();
    expect(customHarvestDeposit({ feeX: 0n, feeY: 0n, swapForY: false, amountIn: 30n }, 10n, 20n, 0n)).toBeNull();
    expect(customHarvested(0n, "SOL", 100)).toBeNull();
  });

  it("el recibo dice cuánto se cosechó en SOL o USDC", () => {
    expect(customHarvested(12_345_000n, "SOL", 200)).toEqual({ amount: "0.012345", symbol: "SOL", usd: "2.47" });
    expect(customHarvested(12_345_000n, "SOL", null)).toEqual({ amount: "0.012345", symbol: "SOL" });
    expect(customHarvested(2_500_000n, "USDC", null)).toEqual({ amount: "2.50", symbol: "USDC", usd: "2.50" });
    const tag = autopilotReceiptTag({ vaultId: CUSTOM_VAULT_ID, destination: "wallet", harvest: "0.012345 SOL", gainsKeptUsd: "2.47", gainsAddedUsd: 0 });
    expect(rebalanceHarvestFromResult("Rebalanceada" + tag)).toBe("0.012345 SOL");
    expect(rebalanceHarvestFromResult("Rebalanceada ·v=btc ·g=vault")).toBeNull();
    const text = autopilotDoneText("posición LEANBOY / SOL", undefined, { destination: "wallet", harvest: "0.012345 SOL", gainsKeptUsd: "2.47", gainsAddedUsd: 0 });
    expect(text).toContain("Comisiones cosechadas");
    expect(text).toContain("0.012345 SOL (≈ $2.47)");
    expect(text).not.toContain("reinvertid");
  });

  it("recentra tras dos revisiones seguidas de 2 minutos; las bóvedas siguen en 5 minutos", () => {
    const now = Date.parse("2026-12-31T12:00:00Z");
    const ago = (s: number) => new Date(now - s * 1000).toISOString();
    expect(CUSTOM_WAIT_MS).toBeLessThanOrEqual(120_000);
    expect(autopilotPositionDecision(true, ago(60), null, now, CUSTOM_WAIT_MS)).toBe("waiting");
    expect(autopilotPositionDecision(true, ago(118), null, now, CUSTOM_WAIT_MS)).toBe("due");
    expect(autopilotPositionDecision(true, ago(118), null, now)).toBe("waiting");
    expect(autopilotPositionDecision(true, ago(300), null, now)).toBe("due");
  });
});
