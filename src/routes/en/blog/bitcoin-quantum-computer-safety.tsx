import { createFileRoute } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";
import { Page } from "../../blog/bitcoin-seguro-computadoras-cuanticas";
export const Route = createFileRoute("/en/blog/bitcoin-quantum-computer-safety")({ staticData: { sitemap: true }, head: () => postHead("en", "/blog/bitcoin-seguro-computadoras-cuanticas"), component: Page });