import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

const P = "/blog/como-reparar-credito-usando-chatgpt-puerto-rico";
export const Route = createFileRoute("/blog/como-reparar-credito-usando-chatgpt-puerto-rico")({
  staticData: { sitemap: true }, head: () => postHead("es", P), component: lazyRouteComponent(() => import("@/content/blog/como-reparar-credito-usando-chatgpt-puerto-rico"), "Page"),
});
