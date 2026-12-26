import { createFileRoute } from "@tanstack/react-router";
import { RapidGamePreview } from "@/components/rapid-game-preview";

const title = "Doble o Nada · Rediseño de ejemplo — Bóveda Market";
const description = "Vista interactiva de elección, seguimiento y resultado. Datos inventados, sin jugadas ni dinero real.";
export const Route = createFileRoute("/radar-preview")({
  staticData: { sitemap: false },
  head: () => ({ meta: [
    { title }, { name: "description", content: description },
    { name: "robots", content: "noindex, nofollow" },
    { property: "og:title", content: title }, { property: "og:description", content: description },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: RapidGamePreview,
});