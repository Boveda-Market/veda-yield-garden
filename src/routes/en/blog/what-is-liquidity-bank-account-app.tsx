import { createFileRoute } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";
import { Page } from "../../blog/que-es-liquidez-dolares-cuenta-app";
export const Route = createFileRoute("/en/blog/what-is-liquidity-bank-account-app")({
  staticData: { sitemap: true }, head: () => postHead("en", "/blog/que-es-liquidez-dolares-cuenta-app"), component: Page,
});
