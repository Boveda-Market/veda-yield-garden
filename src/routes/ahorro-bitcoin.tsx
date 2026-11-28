import { createFileRoute } from "@tanstack/react-router";
import { homeVariantHead } from "@/lib/home-variant-head";
import { SavingsHome } from "@/components/home-savings";

export const Route = createFileRoute("/ahorro-bitcoin")({ staticData: { sitemap: true },
  head: () => homeVariantHead({ path: "/ahorro-bitcoin", title: "Ahorra en Bitcoin desde $20 | Bóveda Market", description: "Como una cuenta de ahorros, pero en Bitcoin. Empieza con $20, aporta desde $0.50 y deja que Sofía se encargue de tu cuenta.", alternates: { es: "/ahorro-bitcoin", en: "/en/bitcoin-savings" } }),
  component: SavingsHome,
});
