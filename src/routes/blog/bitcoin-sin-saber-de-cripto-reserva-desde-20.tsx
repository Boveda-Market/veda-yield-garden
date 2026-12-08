import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

const P = "/blog/bitcoin-sin-saber-de-cripto-reserva-desde-20";
export const Route = createFileRoute("/blog/bitcoin-sin-saber-de-cripto-reserva-desde-20")({
  staticData: { sitemap: true }, head: () => postHead("es", P), component: lazyRouteComponent(() => import("@/content/blog/bitcoin-sin-saber-de-cripto-reserva-desde-20"), "Page"),
});
