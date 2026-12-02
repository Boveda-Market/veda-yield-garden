import { createFileRoute } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";
import { Page } from "../../blog/que-hacer-despues-de-ganar-en-un-casino";

export const Route = createFileRoute("/en/blog/what-to-do-after-winning-at-a-casino")({
  staticData: { sitemap: true }, head: () => postHead("en", "/blog/que-hacer-despues-de-ganar-en-un-casino"), component: Page,
});
