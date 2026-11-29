import { createFileRoute } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";
import { Page } from "../../blog/autocustodia-llave-inteligente";

export const Route = createFileRoute("/en/blog/what-is-self-custody-crypto")({
  staticData: { sitemap: true }, head: () => postHead("en", "/blog/autocustodia-llave-inteligente"), component: Page,
});
