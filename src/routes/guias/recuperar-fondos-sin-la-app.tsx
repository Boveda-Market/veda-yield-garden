import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { guideHead } from "@/components/guide-layout";

const D = "Paso a paso: respalda tu llave privada, abre la misma billetera en Phantom o Solflare y retira el dinero que trabaja en una bóveda, sin depender de Bóveda.";
const P = "/guias/recuperar-fondos-sin-la-app";
const T = "Guía de emergencia: cómo recuperar tu dinero si la app no está disponible";
export const Route = createFileRoute("/guias/recuperar-fondos-sin-la-app")({ staticData: { sitemap: true }, head: () => guideHead({ path: P, title: T, description: D }), component: lazyRouteComponent(() => import("@/content/guias/recuperar-fondos-sin-la-app"), "Page") });
