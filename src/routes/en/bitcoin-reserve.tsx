import { createFileRoute } from "@tanstack/react-router";
import { heroIndex } from "@/lib/hero-variants";
import { homeVariantHead } from "@/lib/home-variant-head";
import { Landing } from "../index";

export const Route = createFileRoute("/en/bitcoin-reserve")({ staticData: { sitemap: true },
  head: () => homeVariantHead({ path: "/en/bitcoin-reserve", title: "Create your own Bitcoin reserve | Bóveda Market", description: "Start your personal reserve from $20 with Coinbase Bitcoin and digital dollars. Variable interest, self-custody and risk of loss.", lang: "en", alternates: { es: "/reserva-bitcoin", en: "/en/bitcoin-reserve" } }),
  component: () => <Landing variant={heroIndex("reserva-bitcoin")} />,
});
