import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { langLinks } from "@/lib/seo-lang";

const title = "Litepaper: liquidity and roadmap | Bóveda Market";
const description = "Understand Bóveda Market: smart vaults, authorized automation, fees, risks and a proposed roadmap for the product and business solutions.";
export const Route = createFileRoute("/en/litepaper")({
  staticData: { sitemap: true },
  head: () => ({ meta: [
    { title }, { name: "description", content: description },
    { property: "og:title", content: title }, { property: "og:description", content: description },
    { property: "og:type", content: "article" }, { property: "og:locale", content: "en_US" },
    { name: "twitter:card", content: "summary" },
  ], links: langLinks("en", "/litepaper", "/en/litepaper") }),
  component: lazyRouteComponent(() => import("@/content/litepaper"), "LitepaperPage"),
});
