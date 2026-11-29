/**
 * Direct "open the other app" links for deposits (send) and withdrawals (receive).
 * Only links verified against each service's published app links are listed:
 * PayPal /myaccount/crypto/PYUSD, Coinbase /send and Robinhood /crypto/* are
 * universal links (open the app when installed, the website otherwise); Venmo
 * only exposes its app scheme; external wallets use the standard solana: link.
 * Kraken, Bitso and Binance publish no route to their crypto screens, so they get none.
 * A link never fills an amount or confirms anything: the person still reviews and sends.
 */
import type { IncomingSource } from "./incoming-deposit";

export const USDC_MINT = "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v";
type Steps = { es: string[]; en: string[] };
export type AppLink = { href: string; mobileOnly: boolean; steps: Steps };

const SEND: Partial<Record<IncomingSource, Omit<AppLink, "href"> & { href: string | ((address: string) => string) }>> = {
  paypal: { href: "https://www.paypal.com/myaccount/crypto/PYUSD", mobileOnly: false, steps: {
    es: ["Copia la dirección y toca «Abrir PayPal»: entras directo a PayPal USD (PYUSD).", "Si no tienes PYUSD, toca Comprar primero.", "Toca las flechas de Transferir (⇄) → Enviar. En el buscador pega la dirección (o toca el icono QR y escanea); no elijas un contacto.", "Toca Entendido en el aviso de red, elige Solana, escribe la cantidad que quieras enviar y confirma."],
    en: ["Copy the address and tap “Open PayPal”: you land right on PayPal USD (PYUSD).", "If you have no PYUSD, tap Buy first.", "Tap the Transfer arrows (⇄) → Send. Paste the address in the search box (or tap the QR icon and scan); do not pick a contact.", "Tap Got it on the network notice, choose Solana, enter the amount you want to send and confirm."] } },
  venmo: { href: "venmo://", mobileOnly: true, steps: {
    es: ["Copia la dirección y toca «Abrir Venmo».", "Entra en Cripto → PayPal USD (PYUSD). Si no tienes PYUSD, cómpralo primero.", "Toca las flechas (⇄) → Enviar y pega la dirección; no elijas un contacto de Venmo.", "Elige la red Solana, escribe la cantidad que quieras enviar y confirma."],
    en: ["Copy the address and tap “Open Venmo”.", "Go to Crypto → PayPal USD (PYUSD). If you have no PYUSD, buy it first.", "Tap the arrows (⇄) → Send and paste the address; do not pick a Venmo contact.", "Choose Solana, enter the amount you want to send and confirm."] } },
  coinbase: { href: "https://www.coinbase.com/send", mobileOnly: false, steps: {
    es: ["Copia la dirección y toca «Abrir Coinbase»: entras directo a Enviar.", "Elige USDC, pega la dirección y selecciona la red Solana.", "Revisa la cantidad y confirma."],
    en: ["Copy the address and tap “Open Coinbase”: you land right on Send.", "Choose USDC, paste the address and select Solana.", "Review the amount and confirm."] } },
  robinhood: { href: "https://robinhood.com/crypto/USDC", mobileOnly: false, steps: {
    es: ["Copia la dirección y toca «Abrir Robinhood»: entras a la ficha de USDC.", "Toca Enviar, pega la dirección y elige Solana. Si Solana no aparece, no envíes.", "Revisa la cantidad y confirma."],
    en: ["Copy the address and tap “Open Robinhood”: you land on the USDC page.", "Tap Send, paste the address and choose Solana. If Solana is not offered, do not send.", "Review the amount and confirm."] } },
  billetera: { href: (a) => `solana:${a}?spl-token=${USDC_MINT}`, mobileOnly: true, steps: {
    es: ["Toca «Abrir mi billetera»: tu billetera (Phantom, Solflare…) abre el envío con esta dirección ya puesta.", "Comprueba que la moneda sea USDC, escribe la cantidad y confirma."],
    en: ["Tap “Open my wallet”: your wallet (Phantom, Solflare…) opens the send screen with this address filled in.", "Check that the currency is USDC, enter the amount and confirm."] } },
};

const RECEIVE: Partial<Record<IncomingSource, AppLink>> = {
  paypal: { href: "https://www.paypal.com/myaccount/crypto/PYUSD", mobileOnly: false, steps: {
    es: ["Toca «Abrir PayPal»: entras directo a PayPal USD (PYUSD).", "Toca las flechas de Transferir (⇄) → Recibir y elige la red Solana, no Ethereum.", "Copia la dirección, vuelve aquí y pégala abajo."],
    en: ["Tap “Open PayPal”: you land right on PayPal USD (PYUSD).", "Tap the Transfer arrows (⇄) → Receive and choose Solana, not Ethereum.", "Copy the address, come back and paste it below."] } },
  venmo: { href: "venmo://", mobileOnly: true, steps: {
    es: ["Toca «Abrir Venmo» y entra en Cripto → PayPal USD (PYUSD).", "Toca las flechas (⇄) → Recibir y elige la red Solana, no Ethereum.", "Copia la dirección, vuelve aquí y pégala abajo."],
    en: ["Tap “Open Venmo” and go to Crypto → PayPal USD (PYUSD).", "Tap the arrows (⇄) → Receive and choose Solana, not Ethereum.", "Copy the address, come back and paste it below."] } },
  robinhood: { href: "https://robinhood.com/crypto/USDC", mobileOnly: false, steps: {
    es: ["Toca «Abrir Robinhood»: entras a la ficha de USDC.", "Toca Recibir y elige la red Solana. Si no aparece, no continúes.", "Copia la dirección, vuelve aquí y pégala abajo."],
    en: ["Tap “Open Robinhood”: you land on the USDC page.", "Tap Receive and choose Solana. If it is not offered, stop.", "Copy the address, come back and paste it below."] } },
};

export function sendAppLink(source: IncomingSource, address: string): AppLink | null {
  const l = SEND[source];
  if (!l) return null;
  return { href: typeof l.href === "function" ? l.href(address) : l.href, mobileOnly: l.mobileOnly, steps: l.steps };
}
export function receiveAppLink(source: string): AppLink | null { return RECEIVE[source as IncomingSource] ?? null; }
export const isPhone = (ua: string) => /Android|iPhone|iPad|iPod/i.test(ua);
