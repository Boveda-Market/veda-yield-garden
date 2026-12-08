import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { guideHead } from "@/components/guide-layout";

const D = "Envía tu SOL, dólares digitales o monedas desde otra billetera o exchange y ponlos a trabajar con el Piloto Automático, sin pasos de principiante.";
const P = "/guias/trae-tus-monedas";
const T = "Cómo traer tus propias monedas a Bóveda Market";
export const Route = createFileRoute("/guias/trae-tus-monedas")({ staticData: { sitemap: true }, head: () => guideHead({ path: P, title: T, description: D }), component: lazyRouteComponent(() => import("@/content/guias/trae-tus-monedas"), "Page") });
