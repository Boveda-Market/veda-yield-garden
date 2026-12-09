import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

const P = "/blog/cuenta-ahorro-dolares-vs-cooperativas-puerto-rico";
export const Route = createFileRoute("/blog/cuenta-ahorro-dolares-vs-cooperativas-puerto-rico")({ staticData: { sitemap: true }, head: () => postHead("es", P), component: lazyRouteComponent(() => import("@/content/blog/cuenta-ahorro-dolares-vs-cooperativas-puerto-rico"), "Page") });
