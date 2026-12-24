import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

export const Route = createFileRoute("/blog/que-es-un-exchange-cripto-como-elegir-seguro")({
  staticData: { sitemap: true },
  head: () => postHead("es", "/blog/que-es-un-exchange-cripto-como-elegir-seguro", { dateModified: "2026-12-24" }),
  component: lazyRouteComponent(() => import("@/content/blog/que-es-un-exchange-cripto-como-elegir-seguro"), "Page"),
});
