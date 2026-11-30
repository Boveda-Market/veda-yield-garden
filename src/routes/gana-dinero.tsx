import { createFileRoute } from "@tanstack/react-router";
import { heroIndex } from "@/lib/hero-variants";
import { homeVariantHead } from "@/lib/home-variant-head";
import { Landing } from "./index";

export const Route = createFileRoute("/gana-dinero")({ staticData: { sitemap: true },
  head: () => homeVariantHead({ path: "/gana-dinero", title: "Gana dinero todos los días con el mercado cripto | Bóveda Market", description: "Deposita desde tu celular, cobra comisiones de cada compra y venta del mercado y recibe tus ganancias en dólares. Retira cuando quieras.", alternates: { es: "/gana-dinero", en: "/en/make-money" } }),
  component: () => <Landing variant={heroIndex("gana-dinero")} />,
});
