import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { guideHead } from "@/components/guide-layout";

const D = "Qué es un mercado de predicción, cómo se calcula el premio y cómo jugar Sube o Baja de Bitcoin, Ethereum y Solana en rondas de 5 minutos, en dólares y en español.";
const P = "/guias/mercados-de-prediccion";
const T = "Mercados de predicción: qué son y cómo jugar Sube o Baja";
export const Route = createFileRoute("/guias/mercados-de-prediccion")({ staticData: { sitemap: true }, head: () => guideHead({ path: P, title: T, description: D }), component: lazyRouteComponent(() => import("@/content/guias/mercados-de-prediccion"), "Page") });
