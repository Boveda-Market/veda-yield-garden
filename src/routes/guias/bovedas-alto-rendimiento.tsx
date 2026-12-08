import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { guideHead } from "@/components/guide-layout";

const D = "Qué son las bóvedas de alto rendimiento, de dónde sale su APR, por qué hay que rebalancear, cómo activar alertas y qué riesgos tienen. Explicado simple.";
const P = "/guias/bovedas-alto-rendimiento";
const T = "Guía completa de bóvedas de alto rendimiento (como la Bóveda GTA6)";
export const Route = createFileRoute("/guias/bovedas-alto-rendimiento")({ staticData: { sitemap: true }, head: () => guideHead({ path: P, title: T, description: D }), component: lazyRouteComponent(() => import("@/content/guias/bovedas-alto-rendimiento"), "Page") });
