import { createFileRoute } from "@tanstack/react-router";
import { homeVariantHead } from "@/lib/home-variant-head";
import { SavingsHome } from "@/components/home-savings";

export const Route = createFileRoute("/en/bitcoin-savings")({ staticData: { sitemap: true },
  head: () => homeVariantHead({ path: "/en/bitcoin-savings", title: "Save in Bitcoin from $20 | Bóveda Market", description: "Like a savings account, but in Bitcoin. Start with $20, add from $0.50 and let Sofía take care of your account.", lang: "en", alternates: { es: "/ahorro-bitcoin", en: "/en/bitcoin-savings" } }),
  component: SavingsHome,
});
