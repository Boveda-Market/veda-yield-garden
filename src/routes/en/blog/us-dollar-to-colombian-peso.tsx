import { createFileRoute } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";
import { Page } from "../../blog/dolar-a-peso-colombiano";

export const Route = createFileRoute("/en/blog/us-dollar-to-colombian-peso")({ staticData: { sitemap: true }, head: () => postHead("en", "/blog/dolar-a-peso-colombiano"), component: Page });
