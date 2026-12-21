import type { WithdrawalDestinationId } from "@/lib/withdrawal-destinations";

export type WithdrawOption = "bank" | "cashapp" | "moneygram" | WithdrawalDestinationId;
/** Brand look per withdrawal option: official color, logo file, what arrives, on which network and roughly when. */
export const WITHDRAW_BRANDS: Record<WithdrawOption, { name: string; logo: string; color: string; coin: string; network: string; eta: string }> = {
  bank: { name: "Coinbase", logo: "/brands/coinbase.svg", color: "#0052FF", coin: "USD", network: "Banco o tarjeta", eta: "A tu saldo de Coinbase" },
  moneygram: { name: "MoneyGram", logo: "/brands/moneygram.svg", color: "#DA291C", coin: "Efectivo", network: "Tienda MoneyGram", eta: "Recoges en tienda" },
  cashapp: { name: "Cash App", logo: "/brands/cashapp.svg", color: "#00D632", coin: "BTC", network: "Bitcoin", eta: "15 a 30 min" },
  venmo: { name: "Venmo", logo: "/brands/venmo.svg", color: "#008CFF", coin: "PYUSD", network: "Solana", eta: "Unos minutos" },
  paypal: { name: "PayPal", logo: "/brands/paypal.svg", color: "#0079C1", coin: "PYUSD", network: "Solana", eta: "Unos minutos" },
  robinhood: { name: "Robinhood", logo: "/brands/robinhood.svg", color: "#00C805", coin: "USDC", network: "Solana", eta: "Segundos" },
  bitso: { name: "Bitso", logo: "/brands/bitso.svg", color: "#00C896", coin: "USDC", network: "Solana", eta: "Segundos" },
  coinbase: { name: "Coinbase", logo: "/brands/coinbase.svg", color: "#0052FF", coin: "USDC", network: "Solana", eta: "Segundos" },
  kraken: { name: "Kraken", logo: "/brands/kraken.svg", color: "#5741D9", coin: "USDC", network: "Solana", eta: "Segundos" },
  binance: { name: "Binance", logo: "/brands/binance.svg", color: "#F0B90B", coin: "USDC", network: "Solana", eta: "Segundos" },
  billetera: { name: "Billetera externa", logo: "/brands/wallet.svg", color: "#6B7280", coin: "USDC", network: "Solana", eta: "Segundos" },
};
/** Picker order: the Coinbase bank offramp leads (featured as recommended), then the most-used US apps, then exchanges. */
export const WITHDRAW_ORDER: WithdrawOption[] = ["bank", "cashapp", "venmo", "paypal", "robinhood", "bitso", "kraken", "binance", "billetera"];
/** Cash pickup is listed only for accounts the server says may use it (see useMoneygramAccess). */
export const withdrawOrder = (cash: boolean): WithdrawOption[] => cash ? [...WITHDRAW_ORDER.slice(0, 1), "moneygram", ...WITHDRAW_ORDER.slice(1)] : WITHDRAW_ORDER;
