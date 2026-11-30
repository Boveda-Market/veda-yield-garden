import { createFileRoute } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";
import { Page } from "../../blog/cuanto-minimo-empezar-bitcoin";

export const Route = createFileRoute("/en/blog/minimum-to-start-bitcoin")({
  staticData: { sitemap: true }, head: () => postHead("en", "/blog/cuanto-minimo-empezar-bitcoin"), component: Page,
});
