import { createFileRoute } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";
import { Page } from "../../blog/cambio-de-bitcoin-a-dolar";

export const Route = createFileRoute("/en/blog/bitcoin-to-us-dollar-exchange")({ staticData: { sitemap: true }, head: () => postHead("en", "/blog/cambio-de-bitcoin-a-dolar"), component: Page });
