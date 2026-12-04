import { createFileRoute } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";
import { Page } from "../../blog/de-reserva-de-oro-a-reserva-de-bitcoin";

export const Route = createFileRoute("/en/blog/from-gold-reserve-to-bitcoin-reserve")({ staticData: { sitemap: true }, head: () => postHead("en", "/blog/de-reserva-de-oro-a-reserva-de-bitcoin"), component: Page });
