import { createFileRoute } from "@tanstack/react-router";
import { heroIndex } from "@/lib/hero-variants";
import { homeVariantHead } from "@/lib/home-variant-head";
import { Landing } from "./index";

export const Route = createFileRoute("/reserva-privada")({ staticData: { sitemap: true },
  head: () => homeVariantHead({ path: "/reserva-privada", title: "Tu reserva privada de Bitcoin | Bóveda Market", description: "Crea una reserva de Bitcoin bajo tu control, con acceso mediante Google y protección con huella digital. Puedes perder capital.", alternates: { es: "/reserva-privada", en: "/en/private-reserve" } }),
  component: () => <Landing variant={heroIndex("reserva-privada")} />,
});
