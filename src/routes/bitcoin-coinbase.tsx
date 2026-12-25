import { createFileRoute } from "@tanstack/react-router";
import { heroIndex } from "@/lib/hero-variants";
import { homeVariantHead } from "@/lib/home-variant-head";
import { Landing } from "./index";

export const Route = createFileRoute("/bitcoin-coinbase")({
  staticData: { sitemap: true },
  head: () => homeVariantHead({ path: "/bitcoin-coinbase", title: "Bitcoin de Coinbase desde $20 | Bóveda Market", description: "Pon a trabajar Bitcoin de Coinbase (cbBTC) desde $20. Acceso con email o Google, ajustes automáticos autorizados e intereses variables. Puedes perder capital.", alternates: { es: "/bitcoin-coinbase", en: "/en/coinbase-bitcoin" } }),
  component: () => <Landing variant={heroIndex("bitcoin-coinbase")} />,
});