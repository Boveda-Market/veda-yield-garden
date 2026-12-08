import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { guideHead } from "@/components/guide-layout";

const D = "Sí, pero no directamente: primero revisa el envío permitido, recibe Bitcoin en Coinbase, cambia a dólares digitales y revisa el depósito en la Bóveda Bitcoin. Conoce la salida y los riesgos.";
const P = "/guias/bitcoin-cash-app-boveda";
const T = "Cómo pasar Bitcoin de Cash App a Bóveda Market en 3 etapas";
export const Route = createFileRoute("/guias/bitcoin-cash-app-boveda")({ staticData: { sitemap: true }, head: () => guideHead({ path: P, title: T, description: D }), component: lazyRouteComponent(() => import("@/content/guias/bitcoin-cash-app-boveda"), "Page") });
