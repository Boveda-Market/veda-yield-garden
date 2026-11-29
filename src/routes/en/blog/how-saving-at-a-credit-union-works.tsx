import { createFileRoute } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";
import { Page } from "../../blog/ahorrar-en-cooperativa";

export const Route = createFileRoute("/en/blog/how-saving-at-a-credit-union-works")({
  staticData: { sitemap: true }, head: () => postHead("en", "/blog/ahorrar-en-cooperativa"), component: Page,
});
