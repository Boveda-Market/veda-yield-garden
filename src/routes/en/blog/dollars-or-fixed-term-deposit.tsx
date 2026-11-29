import { createFileRoute } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";
import { Page } from "../../blog/dolares-o-plazo-fijo";

export const Route = createFileRoute("/en/blog/dollars-or-fixed-term-deposit")({
  staticData: { sitemap: true }, head: () => postHead("en", "/blog/dolares-o-plazo-fijo"), component: Page,
});
