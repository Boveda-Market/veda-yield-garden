import { createFileRoute } from "@tanstack/react-router";
import { RadarPreview } from "@/components/radar-preview";

const title = "Radar 5M · Vista de diseño — Bóveda Market";
const description = "Tarjetas ilustrativas de pista, espera y racha. Sin jugadas ni dinero real.";
export const Route = createFileRoute("/radar-preview")({
  staticData: { sitemap: false },
  head: () => ({ meta: [
    { title }, { name: "description", content: description },
    { name: "robots", content: "noindex, nofollow" },
    { property: "og:title", content: title }, { property: "og:description", content: description },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: RadarPreview,
});