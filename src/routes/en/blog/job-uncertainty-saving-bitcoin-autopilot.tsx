import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

export const Route = createFileRoute("/en/blog/job-uncertainty-saving-bitcoin-autopilot")({ staticData: { sitemap: true }, head: () => postHead("en", "/blog/desempleo-ahorro-bitcoin-piloto-automatico"), component: lazyRouteComponent(() => import("@/content/blog/desempleo-ahorro-bitcoin-piloto-automatico"), "Page") });
