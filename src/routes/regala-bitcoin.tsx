import giftPreview from "@/assets/share/gift_preview_bitcoin.jpg.asset.json";
import { SITE_URL } from "@/lib/seo-lang";
import { createFileRoute } from "@tanstack/react-router";
import { GiftHome } from "@/components/home-gift";
import { homeVariantHead } from "@/lib/home-variant-head";


export const Route = createFileRoute("/regala-bitcoin")({ staticData: { sitemap: true },
  head: () => { const head = homeVariantHead({ path: "/regala-bitcoin", title: "Regalar Bitcoin: tarjeta digital con cbBTC | Bóveda Market", description: "Conoce una tarjeta digital desde $10 para iniciar una reserva con cbBTC. Dedicatoria, reclamo sin vencimiento y cancelación previa. En prueba privada.", shareImage: false, alternates: { es: "/regala-bitcoin", en: "/en/gift-bitcoin" } }); return { ...head, meta: [...head.meta, { name: "twitter:card", content: "summary_large_image" }, { property: "og:image", content: SITE_URL + giftPreview.url }, { name: "twitter:image", content: SITE_URL + giftPreview.url }] }; },
  component: GiftHome,
});
