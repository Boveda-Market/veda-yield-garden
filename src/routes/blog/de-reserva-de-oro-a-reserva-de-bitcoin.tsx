import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

const P = "/blog/de-reserva-de-oro-a-reserva-de-bitcoin";
export const Route = createFileRoute("/blog/de-reserva-de-oro-a-reserva-de-bitcoin")({ staticData: { sitemap: true }, head: () => postHead("es", P, { dateModified: "2026-12-24" }), component: lazyRouteComponent(() => import("@/content/blog/de-reserva-de-oro-a-reserva-de-bitcoin"), "Page") });
