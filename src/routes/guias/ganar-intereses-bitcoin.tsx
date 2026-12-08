import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { guideHead } from "@/components/guide-layout";

const D = "Qué es la Bóveda Bitcoin, de dónde salen sus intereses, cuánto se puede ganar y cómo empezar solo con dólares digitales. Explicado fácil.";
const P = "/guias/ganar-intereses-bitcoin";
const T = "Cómo ganar intereses con Bitcoin sin ser experto";
export const Route = createFileRoute("/guias/ganar-intereses-bitcoin")({ staticData: { sitemap: true }, head: () => guideHead({ path: P, title: T, description: D }), component: lazyRouteComponent(() => import("@/content/guias/ganar-intereses-bitcoin"), "Page") });
