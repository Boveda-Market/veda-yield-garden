// @vitest-environment node
import { describe, expect, it, vi } from "vitest";
import { Keypair, TransactionMessage, PublicKey, type Connection } from "@solana/web3.js";
import { creditProtection, newProtection, observeProtection, priceText, protectionAmount, takeProfitTarget } from "@/lib/custom-protection";
import { protectionReceipt } from "@/lib/custom-protection.server";
import { proExitImpactAllowed, proImpactAllowed } from "@/lib/custom-pro";
import { WSOL_MINT } from "@/lib/custom-positions";
import type { PositionPilot } from "@/lib/autopilot-receipt.server";

describe("Protección del dueño", () => {
  it("fija el piso inicial en −20% y exige dos observaciones separadas", () => {
    const p = newProtection("1000000000", "SOL");
    const first = observeProtection(p, "800000000", 1000);
    expect(first.state.floorBps).toBe(-2000); expect(first.exit).toBe(false);
    expect(observeProtection(first.state, "799000000", 121000).exit).toBe(true);
  });
  it("al llegar a +20% sube a 0% y nunca vuelve a −20%", () => {
    const raised = observeProtection(newProtection("100", "USDC"), "120", 1000).state;
    expect(raised.floorBps).toBe(0);
    expect(observeProtection(raised, "110", 121000).state.floorBps).toBe(0);
    const first = observeProtection(raised, "100", 121000);
    expect(first.exit).toBe(false); expect(observeProtection(first.state, "99", 241000).exit).toBe(true);
  });
  it("al llegar a +40% sube a +20% incluso si no pasó por +20%", () => {
    const raised = observeProtection(newProtection("100", "USDC"), "140", 1000).state;
    expect(raised.floorBps).toBe(2000);
    const first = observeProtection(raised, "120", 121000);
    expect(first.state.floorBps).toBe(2000); expect(first.exit).toBe(false);
    expect(observeProtection(first.state, "119", 241000).exit).toBe(true);
  });
  it("cuenta cosechas confirmadas desde la activación en la moneda del par", () => {
    const p = creditProtection(newProtection("100", "SOL"), "receipt", "40", 41n);
    expect(observeProtection(p, "100", 1000).state.floorBps).toBe(2000);
    expect(observeProtection(p, "81", 121000).exit).toBe(false);
  });
  it("una recuperación borra la primera caída y una lectura tardía no es consecutiva", () => {
    const first = observeProtection(newProtection("100", "USDC"), "70", 1000).state;
    const recovered = observeProtection(first, "90", 121000).state;
    expect(recovered.breachAt).toBeNull();
    expect(observeProtection(recovered, "70", 241000).exit).toBe(false);
    expect(observeProtection(first, "70", 400000).exit).toBe(false);
  });
  it("una salida disparada no se cancela ni reabre al recuperarse el precio", () => {
    const first = observeProtection(newProtection("100", "USDC"), "70", 1000).state;
    const triggered = observeProtection(first, "70", 121000).state;
    expect(observeProtection(triggered, "150", 241000).exit).toBe(true);
    expect(observeProtection({ ...triggered, status: "closed" }, "150", 241000).exit).toBe(false);
  });
  it("no duplica cosechas ni acredita una cantidad mayor que la recibida", () => {
    const p = newProtection("100", "SOL"), paid = creditProtection(p, "s", "10", 10n);
    expect(creditProtection(paid, "s", "10", 10n).earnedRaw).toBe("10");
    expect(creditProtection(paid, "other", "20", 19n).earnedRaw).toBe("29");
    expect(creditProtection(paid, "other", "20", -1n).earnedRaw).toBe("10");
  });
  it("mantiene 1.5% para recentrados y permite hasta 5% únicamente para salidas", () => {
    expect(proImpactAllowed(10000n, 10200n, 150)).toBe(false);
    expect(proExitImpactAllowed(10000n, 10200n, 500)).toBe(true);
    expect(proExitImpactAllowed(10000n, 10250n, 500)).toBe(false);
    expect(proExitImpactAllowed(10000n, 10200n, 501)).toBe(false);
  });
  it("interpreta capital editable sin redondear ni aceptar negativos", () => {
    expect(protectionAmount("1.234567891", "SOL")).toBe(1234567891n);
    expect(protectionAmount("1.234567891", "USDC")).toBeNull();
    expect(protectionAmount("-1", "SOL")).toBeNull(); expect(protectionAmount("0", "SOL")).toBeNull();
  });
});

describe("Take Profit por precio del dueño", () => {
  const goal = { target: 1.5, base: 1, pct: 50, hitAt: null };
  const armed = { ...newProtection("100", "SOL"), takeProfit: goal };
  it("calcula la meta por % de subida del precio o por precio exacto, siempre por encima del actual", () => {
    expect(takeProfitTarget(0.00002, { pct: 50 })).toBeCloseTo(0.00003, 12);
    expect(takeProfitTarget(2, { price: "3.5" })).toBe(3.5);
    expect(takeProfitTarget(2, { price: "2" })).toBeNull();
    expect(takeProfitTarget(2, { price: "1.9" })).toBeNull();
    expect(takeProfitTarget(2, { pct: 0 })).toBeNull();
    expect(takeProfitTarget(2, { price: "-3" })).toBeNull();
    expect(takeProfitTarget(0, { pct: 50 })).toBeNull();
    expect(takeProfitTarget(2, {})).toBeNull();
  });
  it("cierra solo tras dos revisiones seguidas en o sobre la meta y marca el motivo", () => {
    const first = observeProtection(armed, "100", 1000, 1.5);
    expect(first.exit).toBe(false); expect(first.state.takeProfit?.hitAt).toBe(1000);
    const second = observeProtection(first.state, "100", 121000, 1.6);
    expect(second.exit).toBe(true); expect(second.state.status).toBe("exiting"); expect(second.state.exitReason).toBe("take-profit");
  });
  it("un precio que vuelve a bajar, falta o llega tarde reinicia la confirmación", () => {
    const first = observeProtection(armed, "100", 1000, 1.6).state;
    const fell = observeProtection(first, "100", 121000, 1.49);
    expect(fell.exit).toBe(false); expect(fell.state.takeProfit?.hitAt).toBeNull();
    expect(observeProtection(first, "100", 121000).exit).toBe(false);
    expect(observeProtection(first, "100", 121000, null).state.takeProfit?.hitAt).toBeNull();
    expect(observeProtection(first, "100", 400000, 1.6).exit).toBe(false);
  });
  it("sin meta el precio nunca cierra y la ganancia de la bóveda no dispara el Take Profit", () => {
    const none = observeProtection(newProtection("100", "SOL"), "100", 1000, 99).state;
    expect(observeProtection(none, "100", 121000, 99).exit).toBe(false);
    const rich = observeProtection(armed, "300", 1000, 1.2).state;
    expect(observeProtection(rich, "300", 121000, 1.2).exit).toBe(false);
  });
  it("el piso sigue cerrando por caída aunque haya meta y no lo atribuye al Take Profit", () => {
    const first = observeProtection(armed, "70", 1000, 0.5).state;
    const out = observeProtection(first, "70", 121000, 0.5);
    expect(out.exit).toBe(true); expect(out.state.exitReason).toBeUndefined();
  });
  it("muestra precios diminutos sin notación exponencial", () => {
    expect(priceText(0.0000123456)).toBe("0.00001235");
    expect(priceText(12.3456789)).toBe("12.3457");
    expect(priceText(0)).toBe("—");
  });
});

describe("Contabilidad confirmada de protección", () => {
  const wallet = "8Jp2KwLmcEuu3iNbWHpr77mHY6fnFHTJuWAwa6nG5P91";
  const message = new TransactionMessage({ payerKey: new PublicKey(wallet), recentBlockhash: PublicKey.default.toBase58(), instructions: [] }).compileToV0Message();
  const row: PositionPilot = { position: "position", wallet, vault_id: "custom", state: "pending", last_attempt_at: null, last_rebalance_at: null, last_signature: "s", last_result: null, last_gains_usd: null, gains_destination: "wallet", last_valid_block_height: 1, blockhash: null, submitted_at: null, protection: newProtection("100", "SOL"), pending_harvest_raw: "10" };
  const metadata = (delta: string, owner = wallet) => ({ transaction: { message }, meta: { err: null, preTokenBalances: [{ mint: WSOL_MINT, owner, uiTokenAmount: { amount: "1000" } }], postTokenBalances: [{ mint: WSOL_MINT, owner, uiTokenAmount: { amount: (1000n + BigInt(delta)).toString() } }] } });
  it("no acredita un recibo cuya cadena todavía no se puede leer", async () => {
    const connection = { getTransaction: vi.fn().mockResolvedValue(null) } as unknown as Connection;
    await expect(protectionReceipt(connection, row)).rejects.toThrow();
  });
  it("acredita solo el mínimo verificado de esa operación y una sola vez", async () => {
    const connection = { getTransaction: vi.fn().mockResolvedValue(metadata("12")) } as unknown as Connection;
    const first = await protectionReceipt(connection, row);
    expect(first?.protection.earnedRaw).toBe("10");
    const second = await protectionReceipt(connection, { ...row, protection: first!.protection });
    expect(second?.protection.earnedRaw).toBe("10");
  });
  it("un recibo de salida cierra sin sumar el principal como cosecha", async () => {
    const connection = { getTransaction: vi.fn().mockResolvedValue(metadata("80")) } as unknown as Connection;
    const result = await protectionReceipt(connection, { ...row, pending_exit_raw: "79" });
    expect(result?.protection.status).toBe("closed"); expect(result?.exitAmount).toBe("80"); expect(result?.protection.earnedRaw).toBe("0");
  });
  it("no acredita monedas recibidas por otra billetera", async () => {
    const connection = { getTransaction: vi.fn().mockResolvedValue(metadata("80", Keypair.generate().publicKey.toBase58())) } as unknown as Connection;
    const result = await protectionReceipt(connection, row);
    expect(result?.protection.earnedRaw).toBe("0");
  });
  it("cierra una salida confirmada aunque reciba menos que la simulación", async () => {
    const connection = { getTransaction: vi.fn().mockResolvedValue(metadata("60")) } as unknown as Connection;
    const result = await protectionReceipt(connection, { ...row, pending_exit_raw: "79" });
    expect(result?.protection.status).toBe("closed"); expect(result?.exitAmount).toBe("60");
  });
  it("acredita el mínimo entre la cosecha prevista y la recibida", async () => {
    const connection = { getTransaction: vi.fn().mockResolvedValue(metadata("7")) } as unknown as Connection;
    const result = await protectionReceipt(connection, row);
    expect(result?.protection.earnedRaw).toBe("7");
  });
});