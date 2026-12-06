import { createFileRoute } from "@tanstack/react-router";
import { heroIndex } from "@/lib/hero-variants";
import { homeVariantHead } from "@/lib/home-variant-head";
import { Landing } from "../index";

export const Route = createFileRoute("/en/private-reserve")({ staticData: { sitemap: true },
  head: () => homeVariantHead({ path: "/en/private-reserve", title: "Your private Bitcoin reserve | Bóveda Market", description: "Create a Bitcoin reserve under your control, with Google access and fingerprint protection. You can lose capital.", lang: "en", alternates: { es: "/reserva-privada", en: "/en/private-reserve" } }),
  component: () => <Landing variant={heroIndex("reserva-privada")} />,
});
