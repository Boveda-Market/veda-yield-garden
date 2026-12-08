import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

export const Route = createFileRoute("/en/blog/app-deposit-insurance-puerto-rico")({
  staticData: { sitemap: true }, head: () => postHead("en", "/blog/app-seguro-depositos-puerto-rico"), component: lazyRouteComponent(() => import("@/content/blog/app-seguro-depositos-puerto-rico"), "Page"),
});
