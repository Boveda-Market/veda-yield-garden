import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

const P = "/blog/cuanto-cuesta-empezar-app-para-ganar-dinero";
export const Route = createFileRoute("/blog/cuanto-cuesta-empezar-app-para-ganar-dinero")({
  staticData: { sitemap: true }, head: () => postHead("es", P), component: lazyRouteComponent(() => import("@/content/blog/cuanto-cuesta-empezar-app-para-ganar-dinero"), "Page"),
});
