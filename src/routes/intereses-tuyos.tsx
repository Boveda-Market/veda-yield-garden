import { createFileRoute } from "@tanstack/react-router";
import { heroIndex } from "@/lib/hero-variants";
import { homeVariantHead } from "@/lib/home-variant-head";
import { Landing } from "./index";

export const Route = createFileRoute("/intereses-tuyos")({ staticData: { sitemap: true },
  head: () => homeVariantHead({ path: "/intereses-tuyos", title: "Ahorra Bitcoin y los intereses son tuyos | Bóveda Market", description: "Tu Bóveda Bitcoin cobra comisiones del mercado y los intereses van a tu propia billetera. Empieza con dólares digitales y retira cuando quieras.", alternates: { es: "/intereses-tuyos", en: "/en/your-interest" } }),
  component: () => <Landing variant={heroIndex("intereses-tuyos")} />,
});
