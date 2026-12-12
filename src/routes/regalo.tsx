import { createFileRoute } from "@tanstack/react-router";
import { GiftClaimPage } from "@/components/gift-claim";

export const Route = createFileRoute("/regalo")({
  staticData: { sitemap: false },
  head: () => ({ meta: [
    { title: "🎁 Tienes un regalo en Bóveda Market" },
    { name: "description", content: "Alguien te regaló una Bóveda. Ábrela y reclámala gratis en segundos." },
    { name: "robots", content: "noindex, nofollow" },
    { property: "og:title", content: "🎁 Tienes un regalo en Bóveda Market" },
    { property: "og:description", content: "Alguien te regaló una Bóveda. Ábrela y reclámala gratis en segundos." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: GiftClaimPage,
});
