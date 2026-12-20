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
    const trump = match.search.v === "trump", nvda = match.search.v === "nvda";
    const title = nvda ? "🎁 Una tarjeta de regalo para tu Bóveda NVIDIA" : trump ? "🎁 Una tarjeta de regalo para tu Bóveda TRUMP" : "🎁 Una tarjeta de regalo para tu reserva de Bitcoin";
    const description = "Recibe tu tarjeta de regalo digital y después activa tu Bóveda. El dinero no genera intereses mientras espera.";
    const image = SITE_URL + (trump ? trumpPreview : btcPreview).url;
    return { meta: [
      { title },
      { name: "description", content: description },
      { name: "robots", content: "noindex, nofollow" },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      // The NVIDIA card has no artwork of its own yet: no image rather than a Bitcoin one.
      ...(nvda ? [{ name: "twitter:card", content: "summary" }] : [
        { property: "og:image", content: image },
        { property: "og:image:width", content: "1200" },
        { property: "og:image:height", content: "630" },
        { property: "og:image:alt", content: title },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:image", content: image },
      ]),
    ] };
  },
  component: GiftClaimPage,
});
