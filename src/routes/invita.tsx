import { createFileRoute } from "@tanstack/react-router";
import { AppExperience } from "@/components/app-experience";
import { SITE_URL } from "@/lib/seo-lang";
import giftPreview from "@/assets/share/gift_preview_bitcoin.jpg.asset.json";

const IMG = SITE_URL + giftPreview.url;
export const Route = createFileRoute("/invita")({ staticData: { sitemap: false }, head: () => ({ meta: [{ title: "Invita y gana — Bóveda Market" }, { name: "description", content: "Comparte tu enlace de Bóveda Market, invita a tus amigos y consulta tus ganancias de afiliado." }, { property: "og:title", content: "🎁 Regala una Bóveda — Bóveda Market" }, { property: "og:description", content: "Envía una Bóveda en un solo enlace. Tu amigo la reclama gratis." }, { property: "og:type", content: "website" }, { property: "og:url", content: "https://bovedamarket.app/invita" }, { property: "og:image", content: IMG }, { property: "og:image:width", content: "1200" }, { property: "og:image:height", content: "630" }, { property: "og:image:alt", content: "Regala una Bóveda Bitcoin" }, { name: "twitter:card", content: "summary_large_image" }, { name: "twitter:image", content: IMG } ] }), component: () => <AppExperience view="invite" /> });
