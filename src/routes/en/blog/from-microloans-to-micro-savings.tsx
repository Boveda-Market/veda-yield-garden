import { createFileRoute } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";
import { Page } from "../../blog/de-microprestamos-a-microahorro";

export const Route = createFileRoute("/en/blog/from-microloans-to-micro-savings")({ staticData: { sitemap: true }, head: () => postHead("en", "/blog/de-microprestamos-a-microahorro"), component: Page });
