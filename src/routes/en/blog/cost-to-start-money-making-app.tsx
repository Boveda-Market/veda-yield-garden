import { createFileRoute } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";
import { Page } from "../../blog/cuanto-cuesta-empezar-app-para-ganar-dinero";

export const Route = createFileRoute("/en/blog/cost-to-start-money-making-app")({
  staticData: { sitemap: true }, head: () => postHead("en", "/blog/cuanto-cuesta-empezar-app-para-ganar-dinero"), component: Page,
});
