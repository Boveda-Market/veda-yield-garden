import { homeVariantHead } from "./home-variant-head";
import { SITE_URL } from "./seo-lang";

export const WEB_CONSULTING_PATHS = { es: "/consultoria-web", en: "/en/web-consulting" } as const;
const META = {
  es: { title: "Diseño de páginas web para atraer clientes | Bóveda Market", description: "Diseño y rediseño de páginas web para negocios: mensaje claro, SEO y más consultas. Consultoría de Bóveda Strategic Solutions. Solicita una evaluación.", service: "Diseño y rediseño de páginas web para negocios" },
  en: { title: "Website Redesign Services for Small Business | Bóveda Market", description: "Website redesign services for small businesses: a clear message, SEO and more inquiries. Consulting by Bóveda Strategic Solutions. Request an evaluation.", service: "Website redesign services for small businesses" },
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
