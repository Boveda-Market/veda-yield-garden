import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";
export const Route = createFileRoute("/en/blog/crypto-dollar-argentina-what-it-is-rate-interest")({ staticData: { sitemap: true }, head: () => postHead("en", "/blog/dolar-cripto-argentina-que-es-cotizacion-intereses", { dateModified: "2026-12-24" }), component: lazyRouteComponent(() => import("@/content/blog/dolar-cripto-argentina-que-es-cotizacion-intereses"), "Page") });
