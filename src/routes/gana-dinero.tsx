import { createFileRoute } from "@tanstack/react-router";
import { heroIndex } from "@/lib/hero-variants";
import { homeVariantHead } from "@/lib/home-variant-head";
import { Landing } from "./index";

export const Route = createFileRoute("/gana-dinero")({ staticData: { sitemap: true },
  head: () => homeVariantHead({ path: "/gana-dinero", title: "Intereses en dólares sin hacer trading | Bóveda Market", description: "Genera intereses variables con dólares digitales en bóvedas públicas del mercado cripto. Gestión automatizada desde tu celular, sin custodia. Puedes perder capital.", alternates: { es: "/gana-dinero", en: "/en/make-money" } }),
  component: () => <Landing variant={heroIndex("gana-dinero")} />,
});
