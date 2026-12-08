import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

export const Route = createFileRoute("/en/blog/high-yield-savings-puerto-rico")({ staticData: { sitemap: true }, head: () => postHead("en", "/blog/cuentas-alto-rendimiento-puerto-rico"), component: lazyRouteComponent(() => import("@/content/blog/cuentas-alto-rendimiento-puerto-rico"), "Page") });
