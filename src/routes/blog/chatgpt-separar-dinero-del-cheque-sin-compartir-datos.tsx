import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

const P = "/blog/chatgpt-separar-dinero-del-cheque-sin-compartir-datos";
export const Route = createFileRoute("/blog/chatgpt-separar-dinero-del-cheque-sin-compartir-datos")({
  staticData: { sitemap: true }, head: () => postHead("es", P), component: lazyRouteComponent(() => import("@/content/blog/chatgpt-separar-dinero-del-cheque-sin-compartir-datos"), "Page"),
});
