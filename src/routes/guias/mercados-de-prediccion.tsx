import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { guideHead } from "@/components/guide-layout";

const D = "Cómo jugar Doble o Nada en Bóveda Market, quién decide el resultado y cómo se calculan los premios. Rondas de Polymarket de 5 min, 15 min y 4 h.";
const P = "/guias/mercados-de-prediccion";
const T = "Mercados de predicción: qué son y cómo jugar Sube o Baja";
export const Route = createFileRoute("/guias/mercados-de-prediccion")({ staticData: { sitemap: true }, head: () => guideHead({ path: P, title: T, description: D }), component: lazyRouteComponent(() => import("@/content/guias/mercados-de-prediccion"), "Page") });
