import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";
const P = "/blog/subida-tasas-fed-deudas-vs-ahorros-dolares-digitales";
export const Route = createFileRoute("/blog/subida-tasas-fed-deudas-vs-ahorros-dolares-digitales")({ staticData: { sitemap: true }, head: () => postHead("es", P), component: lazyRouteComponent(() => import("@/content/blog/subida-tasas-fed-deudas-vs-ahorros-dolares-digitales"), "Page") });