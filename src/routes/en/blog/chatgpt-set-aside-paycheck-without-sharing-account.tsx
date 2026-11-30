import { createFileRoute } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";
import { Page } from "../../blog/chatgpt-separar-dinero-del-cheque-sin-compartir-datos";

export const Route = createFileRoute("/en/blog/chatgpt-set-aside-paycheck-without-sharing-account")({
  staticData: { sitemap: true }, head: () => postHead("en", "/blog/chatgpt-separar-dinero-del-cheque-sin-compartir-datos"), component: Page,
});
