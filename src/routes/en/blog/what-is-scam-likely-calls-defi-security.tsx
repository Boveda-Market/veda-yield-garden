import { createFileRoute } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";
import { Page } from "../../blog/que-significa-scam-likely-estafas-defi";

export const Route = createFileRoute("/en/blog/what-is-scam-likely-calls-defi-security")({ staticData: { sitemap: true }, head: () => postHead("en", "/blog/que-significa-scam-likely-estafas-defi"), component: Page });
