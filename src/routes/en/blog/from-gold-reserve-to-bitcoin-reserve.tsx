import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

export const Route = createFileRoute("/en/blog/from-gold-reserve-to-bitcoin-reserve")({ staticData: { sitemap: true }, head: () => postHead("en", "/blog/de-reserva-de-oro-a-reserva-de-bitcoin", { dateModified: "2026-12-24" }), component: lazyRouteComponent(() => import("@/content/blog/de-reserva-de-oro-a-reserva-de-bitcoin"), "Page") });
