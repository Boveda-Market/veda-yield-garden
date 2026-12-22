import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

export const Route = createFileRoute("/en/blog/what-is-a-crypto-exchange-how-to-choose-safe")({
  staticData: { sitemap: true },
  head: () => postHead("en", "/blog/que-es-un-exchange-cripto-como-elegir-seguro"),
  component: lazyRouteComponent(() => import("@/content/blog/que-es-un-exchange-cripto-como-elegir-seguro"), "Page"),
});
