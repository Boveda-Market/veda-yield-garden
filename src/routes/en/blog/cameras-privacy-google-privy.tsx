import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

export const Route = createFileRoute("/en/blog/cameras-privacy-google-privy")({ staticData: { sitemap: true }, head: () => postHead("en", "/blog/camaras-privacidad-google-privy"), component: lazyRouteComponent(() => import("@/content/blog/camaras-privacidad-google-privy"), "Page") });
