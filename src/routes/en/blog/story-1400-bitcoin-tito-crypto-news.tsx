import { createFileRoute } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";
import { Page } from "../../blog/historia-1400-bitcoin-tito-cripto-noticias";
export const Route = createFileRoute("/en/blog/story-1400-bitcoin-tito-crypto-news")({ staticData: { sitemap: true }, head: () => postHead("en", "/blog/historia-1400-bitcoin-tito-cripto-noticias"), component: Page });