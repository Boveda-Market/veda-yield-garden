import { createFileRoute } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";
import { Page } from "../../blog/piscina-de-liquidez-explicada";

export const Route = createFileRoute("/en/blog/crypto-liquidity-pool-explained")({
  staticData: { sitemap: true }, head: () => postHead("en", "/blog/piscina-de-liquidez-explicada"), component: Page,
});
