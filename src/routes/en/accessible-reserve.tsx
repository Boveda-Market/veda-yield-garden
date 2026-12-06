import { createFileRoute } from "@tanstack/react-router";
import { heroIndex } from "@/lib/hero-variants";
import { homeVariantHead } from "@/lib/home-variant-head";
import { Landing } from "../index";

export const Route = createFileRoute("/en/accessible-reserve")({ staticData: { sitemap: true },
  head: () => homeVariantHead({ path: "/en/accessible-reserve", title: "Your Bitcoin reserve from $20 | Bóveda Market", description: "Create your private Bitcoin reserve from $20, sign in with Google and add digital dollars. Variable interest and risk of loss.", lang: "en", alternates: { es: "/reserva-accesible", en: "/en/accessible-reserve" } }),
  component: () => <Landing variant={heroIndex("reserva-accesible")} />,
});
