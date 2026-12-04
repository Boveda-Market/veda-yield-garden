import { createFileRoute } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";
import { Page } from "../../blog/retirar-bitcoin-a-cash-app";

export const Route = createFileRoute("/en/blog/withdraw-bitcoin-to-cash-app")({ staticData: { sitemap: true }, head: () => postHead("en", "/blog/retirar-bitcoin-a-cash-app"), component: Page });
