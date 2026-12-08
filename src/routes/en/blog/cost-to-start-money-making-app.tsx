import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

export const Route = createFileRoute("/en/blog/cost-to-start-money-making-app")({
  staticData: { sitemap: true }, head: () => postHead("en", "/blog/cuanto-cuesta-empezar-app-para-ganar-dinero"), component: lazyRouteComponent(() => import("@/content/blog/cuanto-cuesta-empezar-app-para-ganar-dinero"), "Page"),
});
