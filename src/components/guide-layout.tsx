import { BookOpen, ChevronDown, ChevronRight } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { SiteNavigation } from "@/components/site-navigation";
import { useI18n, type Lang } from "@/lib/i18n";
import { SITE_URL, langLinks } from "@/lib/seo-lang";
import { INCOMING_GUIDES } from "@/lib/incoming-deposit";
import { WITHDRAWAL_GUIDES } from "@/lib/withdrawal-destinations";
import { EditorialLinks } from "@/components/editorial-links";

/** English body of a guide; the Spanish body stays the route's children. */
export type GuideEn = { title: string; intro: string; body: ReactNode; quickAnswer?: ReactNode };

export const GUIDES = [
  { to: "/guias/coinbase-no-disponible", toEn: "/en/guides/coinbase-unavailable", title: "¿Coinbase no está disponible en tu país? Cómo traer USDC a Bóveda", titleEn: "Coinbase unavailable in your country? How to bring USDC to Bóveda", descEn: "Yes, with a compatible service available to you. Check USDC on Solana, test a small transfer and plan your withdrawal before depositing." },
  { to: "/guias/bitcoin-cash-app-boveda", toEn: "/en/guides/cash-app-bitcoin-to-vault", title: "Cómo pasar Bitcoin de Cash App a Bóveda Market en 3 etapas", titleEn: "How to move Bitcoin from Cash App to Bóveda Market in 3 stages", descEn: "Yes, but not directly: check eligible transfers, receive Bitcoin in Coinbase, convert to digital dollars and review a Bitcoin Vault deposit. Know your exit and risks." },
  { to: "/guias/como-traer-bitcoin", toEn: "/en/guides/how-to-bring-bitcoin", title: "Cómo traer Bitcoin a Bóveda Market en 3 pasos", titleEn: "How to bring Bitcoin to Bóveda Market in 3 steps", descEn: "Yes, but on the right network: copy your address, send from Coinbase or another app and put it to work in the Bitcoin Vault." },
  { to: "/guias/salir-y-recuperar-bitcoin", toEn: "/en/guides/get-bitcoin-back", title: "¿Bóveda Market te devuelve Bitcoin? Cómo salir y recuperarlo en 3 pasos", titleEn: "Does Bóveda Market give you Bitcoin back? How to exit and get it back in 3 steps", descEn: "No, it pays out in digital dollars to protect your investment. Close the vault, send the dollars to Coinbase and swap them back to Bitcoin." },
  ...INCOMING_GUIDES,
  ...WITHDRAWAL_GUIDES,
  { to: "/guias/recuperar-fondos-sin-la-app", toEn: "/en/guides/recover-funds-without-the-app", title: "Guía de emergencia: cómo recuperar tu dinero si la app no está disponible", titleEn: "Emergency guide: how to recover your money if the app is unavailable", descEn: "Step by step: back up your private key, open the same wallet in Phantom or Solflare and withdraw money working in a vault, without depending on Bóveda." },
  { to: "/guias/verificar-posicion-meteora", toEn: "/en/guides/verify-meteora-position", title: "Cómo verificar y gestionar tu posición en Meteora fuera de Bóveda", titleEn: "How to verify and manage your Meteora position outside Bóveda", descEn: "An advanced DeFi guide: verify your pool position on-chain without exposing keys, and understand private-key import, manual management and Autopilot limitations." },
  { to: "/guias/bitcoin-coinbase-cash-app", toEn: "/en/guides/bitcoin-coinbase-cash-app", titleEn: "How to hold Bitcoin, earn interest and withdraw with Coinbase and Cash App", title: "Cómo tener Bitcoin, ganar intereses y retirar con Coinbase y Cash App", descEn: "The full journey with Bóveda Market: add digital dollars with Coinbase, earn interest in the Bitcoin Vault and withdraw to Cash App or your bank." },
  { to: "/guias/ganar-intereses-bitcoin", toEn: "/en/guides/earn-interest-on-bitcoin", titleEn: "How to earn interest on Bitcoin without being an expert", title: "Cómo ganar intereses con Bitcoin sin ser experto", descEn: "What the Bitcoin Vault is, where its interest comes from, how much you can earn and how to start with just digital dollars. Explained simply." },
  { to: "/guias/mercados-de-prediccion", toEn: "/en/guides/prediction-markets", titleEn: "Prediction markets: what they are and how to play Up or Down", title: "Mercados de predicción: qué son y cómo jugar Sube o Baja", descEn: "How to play Double or Nothing in Bóveda Market, who decides the result and how payouts work. Polymarket rounds lasting 5 min, 15 min and 4 h." },
  { to: "/guias/bovedas-alto-rendimiento", toEn: "/en/guides/high-yield-vaults", titleEn: "Complete guide to high-yield vaults (like the GTA6 Vault)", title: "Guía completa de bóvedas de altos intereses (como la Bóveda GTA6)", descEn: "What high-yield vaults are, where their APR comes from, why they rebalance, how to turn on alerts and what the risks are. Explained simply." },
  { to: "/guias/recargar-con-coinbase", toEn: "/en/guides/add-dollars-with-coinbase", titleEn: "How to add dollars with Coinbase in Bóveda Market", title: "Cómo recargar dólares con Coinbase en Bóveda Market", descEn: "Sign in with Google and add dollars with your card, bank or Coinbase balance in minutes. Step by step, costs and security." },
  { to: "/guias/que-es-usdc", toEn: "/en/guides/what-is-usdc", titleEn: "What is USDC and how do you buy it with a card?", title: "¿Qué es USDC y cómo comprarlo con tarjeta?", descEn: "What USDC is, why it's always worth 1 dollar and how to buy it with a card in minutes without mixing it up with other cryptocurrencies." },
  { to: "/guias/retirar-cash-app-bitcoin", toEn: "/en/guides/withdraw-to-cash-app-bitcoin", titleEn: "How to withdraw Bitcoin from Cash App and send your digital dollars to Cash App", title: "Cómo retirar Bitcoin de Cash App y enviar tus dólares digitales a Cash App", descEn: "How to take money out of Bitcoin on Cash App (sell it or send it to another wallet) and how to receive your digital dollars from Bóveda Market in Cash App." },
  { to: "/guias/invertir-sin-estafas", toEn: "/en/guides/avoid-investment-scams", titleEn: "How to grow your money without falling for scams", title: "Cómo hacer rendir tu dinero sin caer en estafas", descEn: "Lessons from Celsius, FTX and apps that froze withdrawals: red flags and how to protect your dollars with self-custody." },
  { to: "/guias/trae-tus-monedas", toEn: "/en/guides/bring-your-own-coins", titleEn: "How to bring your own coins to Bóveda Market", title: "Cómo traer tus propias monedas a Bóveda Market", descEn: "Send your SOL, digital dollars or coins from another wallet or exchange and put them to work with Autopilot, with no beginner steps." },
] as const;

type Guide = (typeof GUIDES)[number];
export type GuidePath = Guide["to"];
const byPath = (p: GuidePath) => GUIDES.find((g) => g.to === p) as Guide;

/** Link target for a guide in the visitor's language (English twins live under /en/guides). */
export function guideHref(p: GuidePath, lang: Lang): GuidePath | Guide["toEn"] {
  return lang === "en" ? byPath(p).toEn : p;
}
export const guidesIndexHref = (lang: Lang) => (lang === "en" ? "/en/guides" : "/guias") as "/en/guides" | "/guias";

function articleHead(lang: Lang, o: { esPath: string; enPath: string; title: string; description: string }) {
  const en = lang === "en";
  const url = `${SITE_URL}${en ? o.enPath : o.esPath}`;
  return {
    meta: [
      { title: `${o.title} | Bóveda Market` },
      { name: "description", content: o.description },
      { property: "og:title", content: o.title },
      { property: "og:description", content: o.description },
      { property: "og:type", content: "article" },
      { property: "og:url", content: url },
      { property: "og:locale", content: en ? "en_US" : "es_ES" },
      { property: "og:locale:alternate", content: en ? "es_ES" : "en_US" },
      { name: "twitter:card", content: "summary" },
    ],
    links: langLinks(lang, o.esPath, o.enPath),
    scripts: [{ type: "application/ld+json", children: JSON.stringify([
      { "@context": "https://schema.org", "@type": "Article", headline: o.title, description: o.description, inLanguage: lang, mainEntityOfPage: url, author: { "@type": "Organization", name: "Bóveda Market" }, publisher: { "@type": "Organization", name: "Bóveda Strategic Solutions", logo: { "@type": "ImageObject", url: `${SITE_URL}/icon-512.png` } } },
      { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: en ? "Home" : "Inicio", item: `${SITE_URL}${en ? "/en" : "/"}` },
        { "@type": "ListItem", position: 2, name: en ? "Guides" : "Guías", item: `${SITE_URL}${en ? "/en/guides" : "/guias"}` },
        { "@type": "ListItem", position: 3, name: o.title, item: url },
      ] },
    ]) }],
  };
}

/** Head for the Spanish guide; lists its English twin as hreflang alternate. */
export function guideHead(o: { path: GuidePath; title: string; description: string }) {
  return articleHead("es", { esPath: o.path, enPath: byPath(o.path).toEn, title: o.title, description: o.description });
}

/** Head for the English twin under /en/guides, built from the shared GUIDES entry. */
export function guideHeadEn(path: GuidePath) {
  const g = byPath(path);
  return articleHead("en", { esPath: g.to, enPath: g.toEn, title: g.titleEn, description: g.descEn });
}

export function GuideLayout({ title, intro, minutes, current, children, en, quickAnswer }: { title: string; intro: string; minutes: number; current: GuidePath; children: ReactNode; en?: GuideEn; quickAnswer?: ReactNode }) {
  const { lang, t } = useI18n();
  const isEn = lang === "en" && !!en;
  if (isEn) { title = en.title; intro = en.intro; }
  const answer = isEn ? en.quickAnswer : quickAnswer;
  return <main className={`mx-auto min-h-screen max-w-3xl px-5 text-foreground ${answer ? "py-4 sm:py-8" : "py-8"}`}>
    <SiteNavigation lang={lang} section="guides" onArticle />
    {!answer && <nav aria-label={t("Migas de pan")} className="mt-6 flex items-center text-sm text-muted-foreground"><Link to={lang === "en" ? "/en" : "/"} className="inline-flex min-h-11 items-center px-2 -ml-2 hover:text-primary">{t("Página de inicio")}</Link><ChevronRight aria-hidden className="size-4 shrink-0" /><Link to={guidesIndexHref(lang)} className="inline-flex min-h-11 items-center px-2 hover:text-primary">{t("Guías")}</Link></nav>}
    <h1 className={`mt-3 font-display font-bold leading-tight ${answer ? "text-2xl sm:text-3xl" : "text-3xl"}`}>{title}</h1>
    <p className={`mt-2 text-xs text-muted-foreground ${answer ? "hidden sm:block" : ""}`}>{t("Lectura de {n} min · Guía de Bóveda Market", { n: minutes })}</p>
    {answer ?? <p className="mt-5 text-base leading-7 text-foreground/90">{intro}</p>}
    <article className="mt-8 space-y-8 text-sm leading-7 text-muted-foreground [&_h2]:mb-2 [&_h2]:font-display [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-foreground [&_li]:ml-5 [&_ol]:list-decimal [&_ul]:list-disc [&_strong]:text-foreground [&_a]:font-medium [&_a:not(.bg-primary)]:text-primary [&_a:not(.bg-primary)]:underline [&_a]:underline-offset-4">{isEn ? en.body : children}<EditorialLinks path={current} en={lang === "en"} /></article>
    <section className="mt-10 rounded-2xl border border-primary/30 bg-primary/10 p-6">
      <h2 className="font-display text-lg font-semibold">{t("Empieza a tu ritmo")}</h2>
      <p className="mt-1 text-sm text-muted-foreground">{t("Abre tu billetera en dólares en un minuto con Google y empieza con poco. Retiras cuando quieras.")}</p>
      <div className="mt-4 flex flex-wrap gap-3"><Link to={lang === "en" ? "/en" : "/"} className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">{t("Abrir mi billetera")}</Link></div>
    </section>
    <nav aria-label={t("Más guías")} className="mt-8">
      <details className="group rounded-2xl border border-border bg-card">
        <summary className="flex min-h-14 cursor-pointer list-none items-center gap-3 px-4 py-3 focus-visible:outline-2 focus-visible:outline-ring [&::-webkit-details-marker]:hidden">
          <BookOpen aria-hidden className="size-5 shrink-0 text-primary" />
          <span className="min-w-0 flex-1 text-sm font-semibold">{t("Más guías")}</span>
          <span className="text-xs tabular-nums text-muted-foreground">{GUIDES.length - 1}</span>
          <ChevronDown aria-hidden className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180 motion-reduce:transition-none" />
        </summary>
        <ul className="grid max-h-80 gap-2 overflow-y-auto border-t border-border p-3 text-sm sm:grid-cols-2">{GUIDES.filter((g) => g.to !== current).map((g) => <li key={g.to}><Link to={lang === "en" ? g.toEn : g.to} className="flex min-h-11 items-center justify-between gap-2 rounded-xl border border-border px-3 py-2 leading-5 text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"><span className="min-w-0">{lang === "en" ? g.titleEn : g.title}</span><ChevronRight aria-hidden className="size-4 shrink-0 text-muted-foreground" /></Link></li>)}</ul>
        <Link to={guidesIndexHref(lang)} className="flex min-h-11 items-center justify-center gap-1 border-t border-border px-3 py-2 text-sm font-semibold text-primary">{t("Guías")}<ChevronRight aria-hidden className="size-4" /></Link>
      </details>
    </nav>
    <p className="mt-6 text-xs text-muted-foreground">{t("Contenido educativo, no es asesoría financiera. Las bóvedas pueden perder capital y no hay ganancias garantizadas. ¿Dudas?")} <a href="mailto:admin@bovedamarket.app" className="text-primary underline">admin@bovedamarket.app</a></p>
  </main>;
}
