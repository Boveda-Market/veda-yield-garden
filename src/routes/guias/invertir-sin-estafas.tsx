import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { guideHead } from "@/components/guide-layout";

const D = "Lecciones de Celsius, FTX y apps que congelaron retiros: señales de alerta y cómo proteger tus dólares con autocustodia.";
const P = "/guias/invertir-sin-estafas";
const T = "Cómo hacer rendir tu dinero sin caer en estafas";
export const Route = createFileRoute("/guias/invertir-sin-estafas")({ staticData: { sitemap: true }, head: () => guideHead({ path: P, title: T, description: D }), component: lazyRouteComponent(() => import("@/content/guias/invertir-sin-estafas"), "Page") });
