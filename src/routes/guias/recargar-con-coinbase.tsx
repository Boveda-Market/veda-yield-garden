import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { guideHead } from "@/components/guide-layout";

const D = "Entra con Google y recarga dólares con tu tarjeta, banco o saldo de Coinbase en minutos. Paso a paso, costos y seguridad.";
const P = "/guias/recargar-con-coinbase";
const T = "Cómo recargar dólares con Coinbase en Bóveda Market";
export const Route = createFileRoute("/guias/recargar-con-coinbase")({ staticData: { sitemap: true }, head: () => guideHead({ path: P, title: T, description: D }), component: lazyRouteComponent(() => import("@/content/guias/recargar-con-coinbase"), "Page") });
