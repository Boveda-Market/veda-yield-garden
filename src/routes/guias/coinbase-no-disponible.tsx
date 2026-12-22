import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { guideHead } from "@/components/guide-layout";

export const Route = createFileRoute("/guias/coinbase-no-disponible")({
  staticData: { sitemap: true },
  head: () => guideHead({ path: "/guias/coinbase-no-disponible", title: "¿Coinbase no está disponible en tu país? Cómo traer tus dólares digitales a Bóveda", description: "Sí, con un servicio compatible y disponible para ti. Comprueba USDC en Solana, prueba un envío pequeño y planifica tu retiro antes de depositar." }),
  component: lazyRouteComponent(() => import("@/content/guias/coinbase-no-disponible"), "Page"),
});
