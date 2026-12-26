import { createFileRoute } from "@tanstack/react-router";
import { homeVariantHead } from "@/lib/home-variant-head";
import { SavingsHome } from "@/components/home-savings";

export const Route = createFileRoute("/en/bitcoin-savings")({ staticData: { sitemap: true },
  head: () => homeVariantHead({ path: "/en/bitcoin-savings", title: "Save in cbBTC from $20 | Bóveda Market", description: "Build your cbBTC reserve from $20, add from $0.50 and let Sofía manage authorized adjustments and reinvestment of variable interest.", lang: "en", alternates: { es: "/ahorro-bitcoin", en: "/en/bitcoin-savings" } }),
  component: SavingsHome,
});
