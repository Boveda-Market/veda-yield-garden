import { createFileRoute } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";
import { Page } from "../../blog/ath-movil-o-dolares-digitales";

export const Route = createFileRoute("/en/blog/ath-movil-or-digital-dollars")({
  staticData: { sitemap: true }, head: () => postHead("en", "/blog/ath-movil-o-dolares-digitales"), component: Page,
});
