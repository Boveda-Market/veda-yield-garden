import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

export const Route = createFileRoute("/en/blog/saving-dollars-from-colombia")({
  staticData: { sitemap: true }, head: () => postHead("en", "/blog/ahorrar-en-dolares-desde-colombia"), component: lazyRouteComponent(() => import("@/content/blog/ahorrar-en-dolares-desde-colombia"), "Page"),
});
