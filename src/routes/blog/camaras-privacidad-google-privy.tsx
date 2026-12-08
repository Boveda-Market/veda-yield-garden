import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

const P = "/blog/camaras-privacidad-google-privy";
export const Route = createFileRoute("/blog/camaras-privacidad-google-privy")({ staticData: { sitemap: true }, head: () => postHead("es", P), component: lazyRouteComponent(() => import("@/content/blog/camaras-privacidad-google-privy"), "Page") });
