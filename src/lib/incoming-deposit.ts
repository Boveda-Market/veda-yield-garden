import { z } from "zod";
import { decimalToUnits } from "./onboarding";
import { WITHDRAWAL_DESTINATIONS, type WithdrawalDestinationId } from "./withdrawal-destinations";

export const INCOMING_SOURCES = ["venmo", "paypal", "robinhood", "bitso", "coinbase", "kraken", "binance", "billetera"] as const;
export type IncomingSource = (typeof INCOMING_SOURCES)[number];
export const incomingAmount = z.string().regex(/^\d+(\.\d{1,6})?$/).refine((s) => { const n = decimalToUnits(s, 6); return n != null && n > 0n && n <= 5_000_000_000n; });
export const INCOMING_PAIR = { depositCoin: "pyusd", depositNetwork: "solana", settleCoin: "usdc", settleNetwork: "solana" } as const;
export const isPyusdSource = (source: IncomingSource) => source === "venmo" || source === "paypal";
export const INCOMING_GUIDES = INCOMING_SOURCES.map((id) => {
  const d = WITHDRAWAL_DESTINATIONS.find((d) => d.id === id);
  const name = d?.name ?? id;
  return { to: `/guias/transferir-desde-${id}` as const, toEn: `/en/guides/transfer-from-${id}` as const, title: `Cómo traer dólares desde ${name}`, titleEn: `How to bring digital dollars from ${id === "billetera" ? "an external wallet" : name}`, descEn: `Transfer safely from ${name} to Bóveda Market, check currency and network, and open your first vault.` };
});
export function incomingGuide(id: WithdrawalDestinationId) { return INCOMING_GUIDES.find((g) => g.to === `/guias/transferir-desde-${id}`); }
export const SOURCE_STEPS: Record<IncomingSource, { es: string; en: string }> = {
  venmo: { es: "En Venmo, abre Cripto → PayPal USD (PYUSD); si no tienes PYUSD, cómpralo primero. Toca las flechas (⇄) → Enviar y pega la dirección en el buscador (no elijas un contacto de Venmo).", en: "In Venmo, open Crypto → PayPal USD (PYUSD); if you have no PYUSD, buy it first. Tap the arrows (⇄) → Send and paste the address in the search box (do not pick a Venmo contact)." },
  paypal: { es: "En PayPal, ve a Finanzas → Cripto → PayPal USD (PYUSD); si no tienes PYUSD, toca Comprar primero. Toca las flechas de Transferir (⇄) → Enviar, pega la dirección en el buscador o toca el icono QR para escanearla (no elijas un contacto, correo ni PayPal.Me) y toca Entendido en el aviso de red.", en: "In PayPal, go to Finances → Crypto → PayPal USD (PYUSD); if you have no PYUSD, tap Buy first. Tap the Transfer arrows (⇄) → Send, paste the address in the search box or tap the QR icon to scan it (do not pick a contact, email or PayPal.Me) and tap Got it on the network notice." },
  robinhood: { es: "En Robinhood, abre USDC → Enviar e introduce la dirección. Continúa solo si tu cuenta permite enviar USDC en Solana.", en: "In Robinhood, open USDC → Send and enter the address. Continue only if your account allows sending USDC on Solana." },
  bitso: { es: "En Bitso, abre Transferir → Enviar → Cripto y selecciona USDC. Comprueba que Solana esté disponible para retiros.", en: "In Bitso, open Transfer → Send → Crypto and select USDC. Check that Solana is available for withdrawals." },
  coinbase: { es: "En Coinbase, abre Enviar → USDC, pega la dirección y selecciona Solana. No uses una transferencia interna por correo.", en: "In Coinbase, open Send → USDC, paste the address and select Solana. Do not use an internal email transfer." },
  kraken: { es: "En Kraken, abre Transferir → Retirar → USDC. Añade la dirección y selecciona Solana si está habilitada en tu cuenta.", en: "In Kraken, open Transfer → Withdraw → USDC. Add the address and choose Solana if enabled in your account." },
  binance: { es: "En Binance, abre Billeteras → Retirar → Cripto → USDC. Selecciona Solana (SOL) solo si está habilitada. Binance.US puede tener opciones distintas.", en: "In Binance, open Wallets → Withdraw → Crypto → USDC. Select Solana (SOL) only if enabled. Binance.US may offer different options." },
  billetera: { es: "En tu billetera externa, abre USDC → Enviar y pega la dirección. Debe ser USDC nativo en Solana; no una versión puenteada.", en: "In your external wallet, open USDC → Send and paste the address. It must be native USDC on Solana, not a bridged version." },
};
type TokenBalance = { accountIndex: number; mint: string; owner?: string; uiTokenAmount: { amount: string; decimals: number } };
/** Finalized transaction evidence, never a provider status or rounded balance. */
export function incomingCredit(pre: readonly TokenBalance[], post: readonly TokenBalance[], wallet: string, mint: string, expected: string): bigint | null {
  const need = decimalToUnits(expected, 6);
  if (need == null || need <= 0n) return null;
  let delta = 0n;
  for (const b of post) {
    if (b.owner !== wallet || b.mint !== mint || b.uiTokenAmount.decimals !== 6) continue;
    const old = pre.find((a) => a.accountIndex === b.accountIndex);
    if (old && (old.mint !== mint || old.owner !== wallet || old.uiTokenAmount.decimals !== 6)) return null;
    if (!/^\d+$/.test(b.uiTokenAmount.amount) || (old && !/^\d+$/.test(old.uiTokenAmount.amount))) return null;
    delta += BigInt(b.uiTokenAmount.amount) - BigInt(old?.uiTokenAmount.amount ?? "0");
  }
  return delta >= need ? delta : null;
}
