import { createFileRoute } from "@tanstack/react-router";
import { heroIndex } from "@/lib/hero-variants";
import { homeVariantHead } from "@/lib/home-variant-head";
import { Landing } from "./index";

export const Route = createFileRoute("/reserva-accesible")({ staticData: { sitemap: true },
  head: () => homeVariantHead({ path: "/reserva-accesible", title: "Tu reserva de Bitcoin desde $20 | Bóveda Market", description: "Crea tu reserva privada de Bitcoin desde $20, entra con Google y añade dólares digitales. Intereses variables y riesgo de pérdida.", alternates: { es: "/reserva-accesible", en: "/en/accessible-reserve" } }),
  component: () => <Landing variant={heroIndex("reserva-accesible")} />,
});
