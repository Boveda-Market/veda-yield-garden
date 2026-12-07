import { createFileRoute } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";
import { Page } from "../../blog/bitcoin-sin-saber-de-cripto-reserva-desde-20";

export const Route = createFileRoute("/en/blog/bitcoin-without-crypto-know-how-reserve-from-20")({
  staticData: { sitemap: true }, head: () => postHead("en", "/blog/bitcoin-sin-saber-de-cripto-reserva-desde-20"), component: Page,
});
