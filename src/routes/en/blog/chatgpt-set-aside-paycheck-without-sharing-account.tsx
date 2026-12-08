import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

export const Route = createFileRoute("/en/blog/chatgpt-set-aside-paycheck-without-sharing-account")({
  staticData: { sitemap: true }, head: () => postHead("en", "/blog/chatgpt-separar-dinero-del-cheque-sin-compartir-datos"), component: lazyRouteComponent(() => import("@/content/blog/chatgpt-separar-dinero-del-cheque-sin-compartir-datos"), "Page"),
});
