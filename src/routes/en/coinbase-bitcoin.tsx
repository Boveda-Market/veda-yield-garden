import { createFileRoute } from "@tanstack/react-router";
import { heroIndex } from "@/lib/hero-variants";
import { homeVariantHead } from "@/lib/home-variant-head";
import { Landing } from "../index";

export const Route = createFileRoute("/en/coinbase-bitcoin")({
  staticData: { sitemap: true },
  head: () => homeVariantHead({ path: "/en/coinbase-bitcoin", title: "Coinbase Bitcoin from $20 | Bóveda Market", description: "Put Coinbase Bitcoin (cbBTC) to work from $20. Sign in with email or Google, authorize automatic adjustments and earn variable interest. You can lose capital.", lang: "en", alternates: { es: "/bitcoin-coinbase", en: "/en/coinbase-bitcoin" } }),
  component: () => <Landing variant={heroIndex("bitcoin-coinbase")} />,
});