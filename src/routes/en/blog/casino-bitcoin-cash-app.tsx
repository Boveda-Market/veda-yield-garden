import { createFileRoute } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";
import { Page } from "../../blog/bitcoin-casino-cash-app";
export const Route = createFileRoute("/en/blog/casino-bitcoin-cash-app")({ staticData: { sitemap: true }, head: () => postHead("en", "/blog/bitcoin-casino-cash-app"), component: Page });
