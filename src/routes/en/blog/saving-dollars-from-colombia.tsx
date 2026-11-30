import { createFileRoute } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";
import { Page } from "../../blog/ahorrar-en-dolares-desde-colombia";

export const Route = createFileRoute("/en/blog/saving-dollars-from-colombia")({
  staticData: { sitemap: true }, head: () => postHead("en", "/blog/ahorrar-en-dolares-desde-colombia"), component: Page,
});
