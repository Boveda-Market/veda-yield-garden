import { createFileRoute } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";
import { Page } from "../../blog/ahorrar-en-bitcoin-o-dolares-digitales";

export const Route = createFileRoute("/en/blog/save-in-bitcoin-or-digital-dollars")({
  staticData: { sitemap: true }, head: () => postHead("en", "/blog/ahorrar-en-bitcoin-o-dolares-digitales"), component: Page,
});
