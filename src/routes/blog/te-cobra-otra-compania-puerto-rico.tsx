import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

const P = "/blog/te-cobra-otra-compania-puerto-rico";
export const Route = createFileRoute("/blog/te-cobra-otra-compania-puerto-rico")({
  staticData: { sitemap: true }, head: () => postHead("es", P), component: lazyRouteComponent(() => import("@/content/blog/te-cobra-otra-compania-puerto-rico"), "Page"),
});
