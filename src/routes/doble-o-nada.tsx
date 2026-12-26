import { createFileRoute } from "@tanstack/react-router";
import { homeVariantHead } from "@/lib/home-variant-head";
import { DobleHome } from "@/components/home-doble";

export const Route = createFileRoute("/doble-o-nada")({ staticData: { sitemap: true },
  head: () => {
    const head = homeVariantHead({ path: "/doble-o-nada", title: "Doble o Nada: predicciones Bitcoin en 5 min | Bóveda Market", description: "¿Sube o baja Bitcoin en 5 minutos? Descubre Doble o Nada: rondas de Polymarket sobre Bitcoin, Ethereum y Solana. Participa desde $5 sin comprar la moneda.", alternates: { es: "/doble-o-nada", en: "/en/doble-o-nada" }, shareImage: false });
    return { ...head, links: [...head.links, { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=optional" }], meta: [...head.meta, { name: "twitter:card", content: "summary_large_image" }] };
  },
  component: DobleHome,
});
