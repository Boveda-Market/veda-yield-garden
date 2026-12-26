import { homeVariantHead } from "./home-variant-head";
import { SITE_URL } from "./seo-lang";

export const WEB_CONSULTING_PATHS = { es: "/consultoria-web", en: "/en/web-consulting" } as const;
const META = {
  es: { title: "Diseño de páginas web con pagos cripto | Bóveda Market", description: "Diseño de páginas web para negocios: atrae clientes, fomenta su regreso con cashback y premios y crea una tesorería inteligente. Solicita una evaluación.", service: "Diseño de páginas web con pagos cripto para negocios" },
  en: { title: "Website Redesign & Crypto Payments | Bóveda Market", description: "Website redesign services for small businesses: attract customers, encourage repeat visits with cashback and rewards, and build a smart treasury.", service: "Website redesign services with crypto payments for small businesses" },
} as const;

export function webConsultingHead(lang: "es" | "en") {
  const m = META[lang];
  const head = homeVariantHead({ path: WEB_CONSULTING_PATHS[lang], title: m.title, description: m.description, lang, alternates: WEB_CONSULTING_PATHS, shareImage: false });
  return {
    ...head,
    meta: [...head.meta, { name: "twitter:card", content: "summary_large_image" }],
    scripts: [{ type: "application/ld+json", children: JSON.stringify({ "@context": "https://schema.org", "@type": "Service", name: m.service, serviceType: m.service, description: m.description, url: SITE_URL + WEB_CONSULTING_PATHS[lang], inLanguage: lang, provider: { "@type": "Organization", name: "Bóveda Strategic Solutions", url: SITE_URL, email: "solutions@bovedamarket.app" } }) }],
  };
}
