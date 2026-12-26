import { createFileRoute } from "@tanstack/react-router";
import { homeVariantHead } from "@/lib/home-variant-head";
import { DobleHome } from "@/components/home-doble";

export const Route = createFileRoute("/en/doble-o-nada")({ staticData: { sitemap: true },
  head: () => {
    const head = homeVariantHead({ path: "/en/doble-o-nada", title: "Bitcoin Up or Down in 5 min? Double or Nothing | Bóveda Market", description: "Will Bitcoin go up or down in 5 minutes? Explore Polymarket rounds on Bitcoin, Ethereum and Solana with Double or Nothing. Play from $5 without buying coins.", lang: "en", alternates: { es: "/doble-o-nada", en: "/en/doble-o-nada" }, shareImage: false });
    return { ...head, links: [...head.links, { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=optional" }], meta: [...head.meta, { name: "twitter:card", content: "summary_large_image" }] };
  },
  component: DobleHome,
});
