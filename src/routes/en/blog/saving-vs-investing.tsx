import { createFileRoute } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";
import { Page } from "../../blog/ahorrar-vs-invertir";

export const Route = createFileRoute("/en/blog/saving-vs-investing")({
  staticData: { sitemap: true }, head: () => postHead("en", "/blog/ahorrar-vs-invertir"), component: Page,
});
