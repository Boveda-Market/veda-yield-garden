import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { guideHead } from "@/components/guide-layout";

const D = "La ruta completa con Bóveda Market: recarga dólares digitales con Coinbase, ponlos a ganar intereses en la Bóveda Bitcoin y retíralos a Cash App o a tu banco.";
const P = "/guias/bitcoin-coinbase-cash-app";
const T = "Cómo tener Bitcoin, ganar intereses y retirar con Coinbase y Cash App";
export const Route = createFileRoute("/guias/bitcoin-coinbase-cash-app")({ staticData: { sitemap: true }, head: () => guideHead({ path: P, title: T, description: D }), component: lazyRouteComponent(() => import("@/content/guias/bitcoin-coinbase-cash-app"), "Page") });
