import { createFileRoute } from "@tanstack/react-router";
import { heroIndex } from "@/lib/hero-variants";
import { homeVariantHead } from "@/lib/home-variant-head";
import { Landing } from "./index";

export const Route = createFileRoute("/reserva-bitcoin")({ staticData: { sitemap: true },
  head: () => homeVariantHead({ path: "/reserva-bitcoin", title: "Crea tu propia reserva de Bitcoin | Bóveda Market", description: "Activa tu reserva personal desde $20 con Bitcoin de Coinbase y dólares digitales. Intereses variables, autocustodia y riesgo de pérdida.", alternates: { es: "/reserva-bitcoin", en: "/en/bitcoin-reserve" } }),
  component: () => <Landing variant={heroIndex("reserva-bitcoin")} />,
});
