import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { guideHead } from "@/components/guide-layout";

const D = "Cómo sacar tu dinero de Bitcoin en Cash App (venderlo o enviarlo a otra billetera) y cómo recibir en Cash App tus dólares digitales desde Bóveda Market.";
const P = "/guias/retirar-cash-app-bitcoin";
const T = "Cómo retirar Bitcoin de Cash App y enviar tus dólares digitales a Cash App";
export const Route = createFileRoute("/guias/retirar-cash-app-bitcoin")({ staticData: { sitemap: true }, head: () => guideHead({ path: P, title: T, description: D }), component: lazyRouteComponent(() => import("@/content/guias/retirar-cash-app-bitcoin"), "Page") });
