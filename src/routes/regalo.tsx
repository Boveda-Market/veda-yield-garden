import { createFileRoute } from "@tanstack/react-router";
import { GiftClaimPage } from "@/components/gift-claim";
import { SITE_URL } from "@/lib/seo-lang";
import btcPreview from "@/assets/share/gift_preview_bitcoin.jpg.asset.json";
import trumpPreview from "@/assets/share/gift_preview_trump.jpg.asset.json";

// ?v= only picks the link-preview card; the secret claim code stays in the #hash.
export const Route = createFileRoute("/regalo")({
  staticData: { sitemap: false },
  validateSearch: (search: Record<string, unknown>): { v?: string } => (typeof search["v"] === "string" ? { v: search["v"] } : {}),
  head: ({ match }) => {
    const trump = match.search.v === "trump";
    const title = trump ? "🎁 Te regalaron una Bóveda TRUMP" : "🎁 Te regalaron una Bóveda Bitcoin";
    const description = "Alguien te regaló una Bóveda. Ábrela y reclámala gratis en segundos.";
    const image = SITE_URL + (trump ? trumpPreview : btcPreview).url;
    return { meta: [
      { title },
      { name: "description", content: description },
      { name: "robots", content: "noindex, nofollow" },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { property: "og:image", content: image },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { property: "og:image:alt", content: title },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: image },
    ] };
  },
  component: GiftClaimPage,
});
