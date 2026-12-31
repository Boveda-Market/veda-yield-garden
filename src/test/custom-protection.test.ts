// @vitest-environment node
import { describe, expect, it, vi } from "vitest";
import { Keypair, TransactionMessage, PublicKey, type Connection } from "@solana/web3.js";
import { creditProtection, newProtection, observeProtection, protectionAmount } from "@/lib/custom-protection";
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