import { createFileRoute } from "@tanstack/react-router";
import { heroIndex } from "@/lib/hero-variants";
import { homeVariantHead } from "@/lib/home-variant-head";
import { Landing } from "./index";

export const Route = createFileRoute("/regala-bitcoin")({ staticData: { sitemap: true },
  head: () => homeVariantHead({ path: "/regala-bitcoin", title: "Tarjeta de regalo digital para Bitcoin | Bóveda Market", description: "Envía una tarjeta digital desde $10 (más costos de red). Tu ser querido recibe los dólares y después puede activar su reserva de Bitcoin. Intereses variables y riesgo de pérdida.", shareImage: false, alternates: { es: "/regala-bitcoin", en: "/en/gift-bitcoin" } }),
  component: () => <Landing variant={heroIndex("regala-bitcoin")} />,
});
