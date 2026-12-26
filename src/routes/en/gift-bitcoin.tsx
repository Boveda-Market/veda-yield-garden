import giftPreview from "@/assets/share/gift_preview_bitcoin.jpg.asset.json";
import { SITE_URL } from "@/lib/seo-lang";
import { createFileRoute } from "@tanstack/react-router";
import { GiftHome } from "@/components/home-gift";
import { homeVariantHead } from "@/lib/home-variant-head";


export const Route = createFileRoute("/en/gift-bitcoin")({ staticData: { sitemap: true },
  head: () => { const head = homeVariantHead({ path: "/en/gift-bitcoin", title: "Bitcoin Gift Card: A cbBTC Reserve | Bóveda Market", description: "Explore a digital gift card from $10 for a cbBTC reserve. Personal message, no expiry and cancellation before claiming. Sending is in private testing.", lang: "en", shareImage: false, alternates: { es: "/regala-bitcoin", en: "/en/gift-bitcoin" } }); return { ...head, meta: [...head.meta, { name: "twitter:card", content: "summary_large_image" }, { property: "og:image", content: SITE_URL + giftPreview.url }, { name: "twitter:image", content: SITE_URL + giftPreview.url }] }; },
  component: GiftHome,
});
