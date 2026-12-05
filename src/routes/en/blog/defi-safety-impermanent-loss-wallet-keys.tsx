import { createFileRoute } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";
import { Page } from "../../blog/seguridad-defi-perdida-impermanente-llaves";
export const Route = createFileRoute("/en/blog/defi-safety-impermanent-loss-wallet-keys")({ staticData: { sitemap: true }, head: () => postHead("en", "/blog/seguridad-defi-perdida-impermanente-llaves"), component: Page });
