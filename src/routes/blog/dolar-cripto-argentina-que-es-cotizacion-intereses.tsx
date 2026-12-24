import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

const P = "/blog/dolar-cripto-argentina-que-es-cotizacion-intereses";
export const Route = createFileRoute("/blog/dolar-cripto-argentina-que-es-cotizacion-intereses")({ staticData: { sitemap: true }, head: () => postHead("es", P, { dateModified: "2026-12-24" }), component: lazyRouteComponent(() => import("@/content/blog/dolar-cripto-argentina-que-es-cotizacion-intereses"), "Page") });
