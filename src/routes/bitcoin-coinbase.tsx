import { createFileRoute } from "@tanstack/react-router";
import { homeVariantHead } from "@/lib/home-variant-head";
import { CoinbaseBitcoinHome } from "@/components/home-coinbase-bitcoin";

export const Route = createFileRoute("/bitcoin-coinbase")({
  validateSearch: (s: Record<string, unknown>): { firstVault?: boolean } => s["firstVault"] === true ? { firstVault: true } : {},
  staticData: { sitemap: true },
  head: () => homeVariantHead({ path: "/bitcoin-coinbase", title: "Intereses con Bitcoin de Coinbase | Bóveda Market", description: "Pon a trabajar Bitcoin de Coinbase (cbBTC) desde $20. Acceso con email o Google, ajustes automáticos autorizados e intereses variables. Puedes perder capital.", alternates: { es: "/bitcoin-coinbase", en: "/en/coinbase-bitcoin" } }),
  component: CoinbaseBitcoinHome,
});