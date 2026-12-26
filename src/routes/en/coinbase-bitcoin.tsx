import { createFileRoute } from "@tanstack/react-router";
import { homeVariantHead } from "@/lib/home-variant-head";
import { CoinbaseBitcoinHome } from "@/components/home-coinbase-bitcoin";

export const Route = createFileRoute("/en/coinbase-bitcoin")({
  validateSearch: (s: Record<string, unknown>): { firstVault?: boolean } => s["firstVault"] === true ? { firstVault: true } : {},
  staticData: { sitemap: true },
  head: () => homeVariantHead({ path: "/en/coinbase-bitcoin", title: "Earn interest with Coinbase Bitcoin | Bóveda Market", description: "Put Coinbase Bitcoin (cbBTC) to work from $20. Sign in with email or Google, authorize automatic adjustments and earn variable interest. You can lose capital.", lang: "en", alternates: { es: "/bitcoin-coinbase", en: "/en/coinbase-bitcoin" } }),
  component: CoinbaseBitcoinHome,
});