import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

const P = "/blog/cuentas-alto-rendimiento-puerto-rico";
export const Route = createFileRoute("/blog/cuentas-alto-rendimiento-puerto-rico")({ staticData: { sitemap: true }, head: () => postHead("es", P), component: lazyRouteComponent(() => import("@/content/blog/cuentas-alto-rendimiento-puerto-rico"), "Page") });
