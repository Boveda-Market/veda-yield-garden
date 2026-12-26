import { homeVariantHead } from "./home-variant-head";
import { SITE_URL } from "./seo-lang";

export function globalHomeHead(lang: "es" | "en") {
  const en = lang === "en";
  const title = en ? "Web3 Consulting & Strategic Liquidity | Bóveda Market" : "Consultoría Web3 y liquidez estratégica | Bóveda Market";
  const description = en ? "Explore smart vaults and prediction markets. Web3 consulting, digital payments and strategic liquidity for businesses with Bóveda Strategic Solutions." : "Explora bóvedas inteligentes y mercados de predicción. Consultoría Web3, pagos digitales y liquidez estratégica para negocios con Bóveda Strategic Solutions.";
  const head = homeVariantHead({ path: en ? "/en" : "/", title, description, lang, alternates: { es: "/", en: "/en" }, shareImage: false });
  return {
    ...head,
    meta: [...head.meta, { name: "twitter:card", content: "summary_large_image" }],
    scripts: [{ type: "application/ld+json", children: JSON.stringify({ "@context": "https://schema.org", "@type": "Organization", name: "Bóveda Market", url: SITE_URL, email: "solutions@bovedamarket.app", parentOrganization: { "@type": "Organization", name: "Bóveda Strategic Solutions" }, description }) }],
  };
}
