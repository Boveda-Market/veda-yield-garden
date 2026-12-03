import { createFileRoute } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";
import { Page } from "../../blog/bitcoin-vs-cbbtc-seguridad-cuantica";

export const Route = createFileRoute("/en/blog/bitcoin-vs-cbbtc-quantum-security")({ staticData: { sitemap: true }, head: () => postHead("en", "/blog/bitcoin-vs-cbbtc-seguridad-cuantica"), component: Page });
