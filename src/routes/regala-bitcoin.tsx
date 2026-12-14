import { createFileRoute } from "@tanstack/react-router";
import { heroIndex } from "@/lib/hero-variants";
import { homeVariantHead } from "@/lib/home-variant-head";
import { Landing } from "./index";

export const Route = createFileRoute("/regala-bitcoin")({ staticData: { sitemap: true },
  head: () => homeVariantHead({ path: "/regala-bitcoin", title: "Regala una reserva de Bitcoin desde $10 | Bóveda Market", description: "Regala una reserva de Bitcoin desde $10 (más costos de red). Tu familiar o amigo la reclama gratis con Google, sin descargar aplicaciones. Intereses variables y riesgo de pérdida.", shareImage: false, alternates: { es: "/regala-bitcoin", en: "/en/gift-bitcoin" } }),
  component: () => <Landing variant={heroIndex("regala-bitcoin")} />,
});
