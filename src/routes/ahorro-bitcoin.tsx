import { createFileRoute } from "@tanstack/react-router";
import { homeVariantHead } from "@/lib/home-variant-head";
import { SavingsHome } from "@/components/home-savings";

export const Route = createFileRoute("/ahorro-bitcoin")({ staticData: { sitemap: true },
  head: () => homeVariantHead({ path: "/ahorro-bitcoin", title: "Ahorra en cbBTC desde $20 | Bóveda Market", description: "Crea tu reserva con cbBTC desde $20, aporta desde $0.50 y deja que Sofía gestione los ajustes autorizados y la reinversión de intereses variables.", alternates: { es: "/ahorro-bitcoin", en: "/en/bitcoin-savings" } }),
  component: SavingsHome,
});
