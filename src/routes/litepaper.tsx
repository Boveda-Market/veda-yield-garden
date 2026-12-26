import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { langLinks } from "@/lib/seo-lang";

const title = "Litepaper: liquidez y hoja de ruta | Bóveda Market";
const description = "Conoce el funcionamiento de Bóveda Market: bóvedas inteligentes, automatización autorizada, comisiones, riesgos y hoja de ruta propuesta.";
export const Route = createFileRoute("/litepaper")({
  staticData: { sitemap: true },
  head: () => ({ meta: [
    { title }, { name: "description", content: description },
    { property: "og:title", content: title }, { property: "og:description", content: description },
    { property: "og:type", content: "article" }, { property: "og:locale", content: "es_ES" },
    { name: "twitter:card", content: "summary" },
  ], links: langLinks("es", "/litepaper", "/en/litepaper") }),
  component: lazyRouteComponent(() => import("@/content/litepaper"), "LitepaperPage"),
});
