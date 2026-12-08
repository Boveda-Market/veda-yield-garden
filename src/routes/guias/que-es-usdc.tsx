import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { guideHead } from "@/components/guide-layout";

const D = "Qué es USDC, por qué vale siempre 1 dólar y cómo comprarlo con tarjeta en minutos sin confundirlo con otras criptomonedas.";
const P = "/guias/que-es-usdc";
const T = "¿Qué es USDC y cómo comprarlo con tarjeta?";
export const Route = createFileRoute("/guias/que-es-usdc")({ staticData: { sitemap: true }, head: () => guideHead({ path: P, title: T, description: D }), component: lazyRouteComponent(() => import("@/content/guias/que-es-usdc"), "Page") });
