import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

export const Route = createFileRoute("/en/blog/loan-scam-warning-signs-puerto-rico")({
  staticData: { sitemap: true }, head: () => postHead("en", "/blog/senales-estafa-prestamo-puerto-rico"), component: lazyRouteComponent(() => import("@/content/blog/senales-estafa-prestamo-puerto-rico"), "Page"),
});
