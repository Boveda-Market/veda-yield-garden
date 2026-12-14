import { createFileRoute } from "@tanstack/react-router";
import { heroIndex } from "@/lib/hero-variants";
import { homeVariantHead } from "@/lib/home-variant-head";
import { Landing } from "../index";

export const Route = createFileRoute("/en/gift-bitcoin")({ staticData: { sitemap: true },
  head: () => homeVariantHead({ path: "/en/gift-bitcoin", title: "Digital gift card for Bitcoin | Bóveda Market", description: "Send a digital gift card from $10 (plus network costs). Your loved one receives the dollars and can then activate their Bitcoin reserve. Interest varies and capital is at risk.", lang: "en", shareImage: false, alternates: { es: "/regala-bitcoin", en: "/en/gift-bitcoin" } }),
  component: () => <Landing variant={heroIndex("regala-bitcoin")} />,
});
