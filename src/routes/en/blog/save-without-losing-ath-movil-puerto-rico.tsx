import { createFileRoute } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";
import { Page } from "../../blog/ahorrar-sin-perder-ath-movil-puerto-rico";

export const Route = createFileRoute("/en/blog/save-without-losing-ath-movil-puerto-rico")({
  staticData: { sitemap: true }, head: () => postHead("en", "/blog/ahorrar-sin-perder-ath-movil-puerto-rico"), component: Page,
});
