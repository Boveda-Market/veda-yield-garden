import { createFileRoute } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";
import { Page } from "../../blog/reserva-estrategica-bitcoin-desde-20-dolares";

export const Route = createFileRoute("/en/blog/strategic-bitcoin-reserve-start-from-20")({ staticData: { sitemap: true }, head: () => postHead("en", "/blog/reserva-estrategica-bitcoin-desde-20-dolares"), component: Page });