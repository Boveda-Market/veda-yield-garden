import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

const P = "/blog/trump-ofrece-5000-dolares";
export const Route = createFileRoute("/blog/trump-ofrece-5000-dolares")({
  staticData: { sitemap: true }, head: () => postHead("es", P), component: lazyRouteComponent(() => import("@/content/blog/trump-ofrece-5000-dolares"), "Page"),
});
