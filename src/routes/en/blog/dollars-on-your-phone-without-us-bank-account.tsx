import { createFileRoute } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";
import { Page } from "../../blog/dolares-en-el-celular-sin-cuenta-en-estados-unidos";

export const Route = createFileRoute("/en/blog/dollars-on-your-phone-without-us-bank-account")({
  staticData: { sitemap: true }, head: () => postHead("en", "/blog/dolares-en-el-celular-sin-cuenta-en-estados-unidos"), component: Page,
});
