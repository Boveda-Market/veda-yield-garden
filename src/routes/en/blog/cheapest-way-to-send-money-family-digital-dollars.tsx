import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

export const Route = createFileRoute("/en/blog/cheapest-way-to-send-money-family-digital-dollars")({
  staticData: { sitemap: true }, head: () => postHead("en", "/blog/forma-mas-barata-enviar-dinero-familia-dolares-digitales"), component: lazyRouteComponent(() => import("@/content/blog/forma-mas-barata-enviar-dinero-familia-dolares-digitales"), "Page"),
});
