import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

const P = "/blog/que-pasa-con-mi-dinero-si-boveda-desaparece";
export const Route = createFileRoute("/blog/que-pasa-con-mi-dinero-si-boveda-desaparece")({
  staticData: { sitemap: true }, head: () => postHead("es", P), component: lazyRouteComponent(() => import("@/content/blog/que-pasa-con-mi-dinero-si-boveda-desaparece"), "Page"),
});
