// @vitest-environment node
import { describe, expect, it, vi } from "vitest";
import { Keypair, PublicKey, SystemProgram, TransactionInstruction, type Connection } from "@solana/web3.js";
import { TOKEN_PROGRAM_ID, createCloseAccountInstruction, createSyncNativeInstruction } from "@solana/spl-token";
import { CUSTOM_AUTOPILOT_WALLETS, CUSTOM_VAULT_ID, WSOL_MINT, customPauseKey, customQuote, customTokenSafe, customUsd, isCustomAutopilotWallet } from "@/lib/custom-positions";
import { readCustomPositions, simulateCustomRebalance, stripNativeWrap } from "@/lib/custom-positions.server";
import { vaultFromResult, autopilotReceiptTag } from "@/lib/autopilot";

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
  });
});
