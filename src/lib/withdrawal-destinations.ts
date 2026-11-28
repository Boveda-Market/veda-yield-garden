/** Receiving-service instructions are shared by the selector and bilingual public guides. */
export const WITHDRAWAL_DESTINATIONS = [
  { id: "venmo", name: "Venmo", mode: "pyusd", source: "https://help.venmo.com/cs/articles/crypto-transfers-vhel232" },
  { id: "paypal", name: "PayPal", mode: "pyusd", source: "https://developer.paypal.com/community/blog/pyusd-ethereum-solana-venmo/" },
  { id: "robinhood", name: "Robinhood", mode: "direct", source: "https://robinhood.com/us/en/support/articles/crypto-transfers/" },
  { id: "bitso", name: "Bitso", mode: "direct", source: "https://support.bitso.com/hc/en-us/articles/4419901801748-Which-network-to-use-to-deposit-or-withdraw-crypto-on-Bitso" },
  { id: "coinbase", name: "Coinbase", mode: "direct", source: "https://help.coinbase.com/en/coinbase/trading-and-funding/sending-or-receiving-cryptocurrency/how-do-i-send-and-receive-cryptocurrency" },
  { id: "kraken", name: "Kraken", mode: "direct", source: "https://support.kraken.com/articles/360000678446-cryptocurrencies-available-on-kraken" },
  { id: "binance", name: "Binance", mode: "direct", source: "https://www.binance.com/en/support/faq" },
  { id: "billetera", name: "Billetera externa", mode: "direct", source: "https://www.circle.com/usdc" },
  { id: "revolut", name: "Revolut", mode: "guide", source: "https://help.revolut.com/help/wealth/cryptocurrencies/transferring-cryptocurrencies/receiving-cryptocurrencies/" },
  { id: "strike", name: "Strike", mode: "guide", source: "https://strike.me/faq/" },
] as const;
export type WithdrawalDestination = (typeof WITHDRAWAL_DESTINATIONS)[number];
export type WithdrawalDestinationId = WithdrawalDestination["id"];
export function withdrawalDestination(id: string) { return WITHDRAWAL_DESTINATIONS.find((x) => x.id === id); }
export const WITHDRAWAL_GUIDES = WITHDRAWAL_DESTINATIONS.map((d) => ({
  to: `/guias/retirar-${d.id}` as const,
  toEn: `/en/guides/withdraw-to-${d.id}` as const,
  title: `Cómo retirar tus dólares a ${d.name}`,
  titleEn: `How to withdraw your digital dollars to ${d.id === "billetera" ? "an external wallet" : d.name}`,
  descEn: `A step-by-step Bóveda Market guide to ${d.id === "billetera" ? "external wallets" : d.name}: receiving currency, compatible network, identity verification and safe withdrawals.`,
}));