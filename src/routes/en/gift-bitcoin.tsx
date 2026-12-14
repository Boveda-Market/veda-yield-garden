import { createFileRoute } from "@tanstack/react-router";
import { heroIndex } from "@/lib/hero-variants";
import { homeVariantHead } from "@/lib/home-variant-head";
import { Landing } from "../index";

export const Route = createFileRoute("/en/gift-bitcoin")({ staticData: { sitemap: true },
  head: () => homeVariantHead({ path: "/en/gift-bitcoin", title: "Gift a Bitcoin reserve from $10 | Bóveda Market", description: "Gift a Bitcoin reserve from $10 (plus network costs). Your family member or friend can claim it for free with Google, without downloading an app. Interest varies and capital is at risk.", lang: "en", shareImage: false, alternates: { es: "/regala-bitcoin", en: "/en/gift-bitcoin" } }),
  component: () => <Landing variant={heroIndex("regala-bitcoin")} />,
});
