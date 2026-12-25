import { CoinbaseBitcoinHome } from "@/components/home-coinbase-bitcoin";
import { homeVariantHead } from "@/lib/home-variant-head";
import { BrandLogo } from "@/components/brand-logo";
import { HomeFooter } from "@/components/home-footer";
import { HOME_FAQS, HOME_STEPS } from "@/lib/home-seo";
import dobleLogo from "@/assets/doble-o-nada-logo.png";
import { HERO_VARIANTS, HERO_SLUGS, DEFAULT_HERO, heroIndex, isHomeRotationSlug, selectHomeRotation, isHeroReview, legacyHeroRedirect } from "@/lib/hero-variants";
import { BitcoinSections } from "@/components/home-bitcoin";
import { WelcomeFold } from "@/components/home-onboarding";
import { Fingerprint, Landmark } from "lucide-react";
import { Target, DollarSign, Bot, Smartphone } from "lucide-react";
import { Lock, Gift, Search, Send, Activity } from "lucide-react";
import { useI18n, useT } from "@/lib/i18n";
import { guideHref } from "@/components/guide-layout";
import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { ArrowRight, ShieldCheck, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useEffect, useRef, useState } from "react";
import { isReturning } from "@/lib/preferences";
import { EntryAccess } from "@/components/entry-access";
import { PredictPromo } from "@/components/predict-promo";
import { BootSplash } from "@/components/boot-splash";
import { VerifySection } from "@/components/meteora-verify";
import { ThemeSections } from "@/components/home-sections";
import { BoldEarnings } from "@/components/home-bold";
import { SmartSections } from "@/components/home-smart";
import { CompoundSimulator, CompoundSections } from "@/components/home-compound";

/** Before hydration, returning visitors (flag set by a tiny head script) see the loading screen instead of the full page flashing. */
function ReturningCover() {
  return <div className="boveda-returning-cover"><BootSplash /></div>;
}

export const Route = createFileRoute("/")({ staticData: { sitemap: true },
  // Old campaign links (/?v=N) now live at their own address (/gta6, /bitcoin…).
  beforeLoad: ({ location }) => { const to = legacyHeroRedirect(location.searchStr); if (to) throw redirect({ href: to, statusCode: 301 }); },
  head: () => homeVariantHead({ path: "/", title: "Intereses con Bitcoin de Coinbase | Bóveda Market", description: "Pon a trabajar Bitcoin de Coinbase (cbBTC) desde $20. Acceso con email o Google, ajustes automáticos autorizados e intereses variables. Puedes perder capital.", alternates: { es: "/", en: "/en" } }), component: CoinbaseBitcoinHome,
});

const GUARANTEES = [
  { icon: ShieldCheck, title: "Control y firma propia", body: "Cada operación requiere autorización del titular. Bóveda Market nunca mueve fondos sin firma del titular." },
  { icon: Landmark, title: "Sin monedas digitales retenidas", body: "Sin plazos de permanencia. Salida libre de predicciones y bóvedas en cualquier momento." },
  { icon: Lock, title: "Seguridad moderna", body: "Acceso con huella, Face ID o email cifrado, sin frases secretas escritas en papel." },
];


const CALM_HOLD = [
  { icon: Target, title: "Bóvedas curadas por el equipo", body: "Cero estrés de adivinar. Solo seleccionamos activos con volumen real y alta demanda en el mercado, para que no tengas que investigar cientos de proyectos ni leer noticias financieras." },
  { icon: DollarSign, title: "Entras fácil solo con dólares", body: "Sin procesos técnicos ni compras confusas. Recargas con tarjeta, Apple Pay o transferencia y el sistema se encarga de todo el armado automáticamente." },
  { icon: Bot, title: "Piloto Automático: un bot con una sola misión", body: "Vigilar y optimizar 24/7 para que tú no tengas que mirar pantallas. Su única tarea es mantener tu bóveda activa y generando comisiones, tanto en las subidas como en las bajadas del mercado." },
  { icon: ShieldCheck, title: "100% bajo tu autocustodia", body: "Paz mental total con tus fondos. El dinero nunca se entrega a Bóveda ni a terceros; vive en tu propia cuenta digital protegida por Privy y nadie puede moverlo, tocarlo o congelarlo sin tu firma." },
  { icon: Smartphone, title: "Mira tu bóveda cuando quieras", body: "Desde Mi Portafolio ves cuánto depositaste, cuánto tienes hoy y cuánto has ganado. Te avisamos por Telegram y en la campanita cuando el Piloto Automático mueve algo." },
];


const TRUST = [
  { icon: Fingerprint, title: "Seguridad a cargo de Privy", body: "La creación, el cifrado y la protección de cada cuenta digital corren sobre la infraestructura de Privy, con Face ID o huella. Bóveda Market nunca custodia las monedas digitales." },
  { icon: Landmark, title: "1 USDC = $1 siempre", body: "Nada de monedas locas que hoy suben y mañana se desploman. El saldo en dólares digitales se mantiene estable mientras genera rendimiento." },
  { icon: Search, title: "Revisión antes de aprobar", body: "Cada operación se simula primero: entradas, salidas y cargo exactos a la vista." },
];

/** Home page. `variant` pins one version at its own address; without it, the main page rotates among four versions. */
export function Landing({ variant }: { variant?: number } = {}) {
  const { t, lang } = useI18n();
  const [compact, setCompact] = useState(false);
  const [decided, setDecided] = useState(false);
  const [heroIdx, setHeroIdx] = useState(variant ?? DEFAULT_HERO);
  const viewedHome = useRef<string | null>(null);
  useEffect(() => {
    setCompact(variant === undefined && isReturning() && !isHeroReview());
    if (variant === undefined) setHeroIdx(heroIndex(selectHomeRotation().slug));
    setDecided(true);
    // The session host loads access on demand; don't parse the wallet SDK during the first interaction.
  }, [variant]);
  const hero = HERO_VARIANTS[heroIdx] ?? HERO_VARIANTS[0]!;
  const slug = HERO_SLUGS[heroIdx];
  const homeSlug = isHomeRotationSlug(slug) ? slug : undefined;
  const homeSource = variant === undefined ? "rotation" : "direct";
  useEffect(() => {
    if (!decided || compact || !homeSlug) return;
    const viewKey = `${window.location.pathname}:${homeSlug}`;
    if (viewedHome.current === viewKey) return;
    viewedHome.current = viewKey;
    const properties = { variant: homeSlug, language: lang, source: homeSource } as const;
    window.__lovableEvents?.track?.("project.home_variant_viewed", properties);
    window.dataLayer = window.dataLayer || [];
    if (!window.gtag) window.gtag = function () { window.dataLayer!.push(arguments); };
    window.gtag("event", "home_variant_viewed", properties);
  }, [compact, decided, homeSlug, homeSource, lang]);
  const btcHero = hero.theme === "bitcoin" || hero.theme === "btcsave" || hero.theme === "reserve" || hero.theme === "private" || hero.theme === "accessible" || hero.theme === "gift";
  const smartHero = hero.theme === "smart" || hero.theme === "own";
  const compoundHero = hero.theme === "compound";
  if (decided && compact) return <div className="flex min-h-screen flex-col items-center justify-center bg-background px-6 pb-10 pt-20 text-foreground sm:py-10">
    <BrandLogo size="lg" />
    <h1 className="mt-4 text-center font-display text-3xl font-bold">{t("Bienvenido de nuevo")}</h1>
    <p className="mt-2 text-center text-sm text-muted-foreground">{t("Inicia sesión para ver la cuenta digital y las ganancias.")}</p>
    <div className="mt-2 flex w-full max-w-sm flex-col items-center rounded-3xl border border-border bg-card p-6 shadow-sm [&>div]:mt-0"><EntryAccess /></div>
    <button type="button" onClick={() => setCompact(false)} className="mt-6 text-sm text-primary underline underline-offset-4">{t("Ver portada completa")}</button>
  </div>;
  return <div className="min-h-screen bg-background text-foreground">
    {!decided && <ReturningCover />}
    <header className="mx-auto flex max-w-5xl items-center justify-between gap-2 px-4 pb-4 pt-14 sm:px-6 sm:py-6"><Link to="/" className="flex min-w-0 shrink-0 items-center gap-2 font-display text-lg font-bold sm:gap-3"><BrandLogo /></Link><div className="flex min-w-0 items-center gap-1.5 sm:gap-2"></div></header>
    <main className="mx-auto max-w-5xl px-6">
      <WelcomeFold hero={hero} homeSlug={homeSlug} source={homeSource} />
      {compoundHero && <div className="mx-auto max-w-xl py-8"><CompoundSimulator /></div>}
      {hero.theme === "bold" && <BoldEarnings />}

      {compoundHero ? <><CompoundSections /><VerifySection /></> : btcHero ? <BitcoinSections /> : <>{smartHero && <><SmartSections /><VerifySection /></>}<ThemeSections theme={hero.theme} /></>}

      <section aria-label={t("Cómo abrir tu bóveda en 4 pasos")} className="mb-4 py-8">
        <h2 className="font-display text-2xl font-bold">{t("Cómo abrir tu bóveda en 4 pasos")}</h2>
        <ol className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{HOME_STEPS.map(([h, d], i) => <li key={h} className="rounded-2xl border border-border bg-card p-5"><span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary font-display font-bold text-primary-foreground">{i + 1}</span><p className="mt-4 font-display font-semibold">{t(h)}</p><p className="mt-1 text-sm leading-6 text-muted-foreground">{t(d)}</p></li>)}</ol>
      </section>

      {!compoundHero && <section aria-label={t("Abre tu bóveda y olvídate de las gráficas")} className="mb-4 py-8">
        <h2 className="font-display text-2xl font-bold">{t("Abre tu bóveda y olvídate de las gráficas")}</h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">{t("En el cripto tradicional comprar y holdear da ansiedad. En Bóveda Market, la volatilidad te paga intereses en cada subida y cada bajada.")}</p>
        <ul className="mt-5 grid gap-3 sm:grid-cols-2">{CALM_HOLD.map(({ icon: Icon, title, body }) => <li key={title} className="rounded-2xl sm:last:odd:col-span-2 border border-border bg-card p-4"><span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-primary"><Icon size={18} aria-hidden="true" /></span><p className="mt-3 font-display font-semibold">{t(title)}</p><p className="mt-1 text-sm leading-6 text-muted-foreground">{t(body)}</p></li>)}</ul>
        <p className="mt-4 rounded-2xl border border-primary/30 bg-primary/5 p-4 text-center font-display text-sm font-semibold leading-6">{t("El hold tradicional es esperar y rezar para que el precio suba. Holdear en Bóveda es cobrar comisiones mientras duermes, pase lo que pase con el precio.")}</p>
      </section>}

      <section aria-label={t("Doble o Nada")} className="mb-4 grid items-center gap-6 py-8 md:grid-cols-2">
        <div className="text-center md:text-left"><img src={dobleLogo} alt={t("Doble o Nada")} width={900} height={286} loading="lazy" className="mx-auto h-16 w-auto md:mx-0 sm:h-20" /><p className="mt-1 text-xs font-bold uppercase tracking-widest text-primary">{t("Rondas relámpago")}</p><h2 className="mt-2 font-display text-3xl font-bold">{t("Mercados de predicción en tiempo real.")}</h2><p className="mt-3 text-muted-foreground">{t("Rondas de 5 min, 15 min y 4 h sobre Bitcoin, Ethereum y Solana. Se participa en dólares, sin comprar la moneda, y cada ronda se resuelve automáticamente.")}</p><Link to={guideHref("/guias/mercados-de-prediccion", lang)} className="mt-3 inline-block text-sm font-semibold text-primary underline underline-offset-4">{t("¿Cómo funciona? Lee la guía")} →</Link></div>
        <PredictPromo />
      </section>
      <section aria-label={t("Seguridad")} className="mb-12">
        <h2 className="flex items-center gap-2 font-display text-2xl font-bold"><ShieldCheck size={24} className="text-primary" aria-hidden="true" />{t("Tu seguridad, primero")}</h2>
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {TRUST.map(({ icon: Icon, title, body }) => <div key={title} className="rounded-2xl border border-border bg-card p-4"><span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary"><Icon size={16} /></span><p className="mt-3 font-display text-sm font-semibold">{t(title)}</p><p className="mt-1 text-xs leading-5 text-muted-foreground">{t(body)}</p></div>)}
        </div>
        <Link to={lang === "en" ? "/en/blog/defi-safety-impermanent-loss-wallet-keys" : "/blog/seguridad-defi-perdida-impermanente-llaves"} className="mt-4 inline-block text-sm font-semibold text-primary underline underline-offset-4">{lang === "en" ? "DeFi safety: impermanent loss and wallet keys" : "Seguridad en DeFi: pérdida impermanente y llaves"} →</Link>
      </section>

      <section id="transparencia" className="mb-12 scroll-mt-6 rounded-3xl border border-primary/30 bg-primary/5 p-6 sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div><p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-primary"><Send size={14} />{t("Canal oficial de Telegram")}</p>
            <h2 className="mt-2 font-display text-2xl font-bold">{t("Transparencia total, en vivo")}</h2>
            <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">{t("El canal @bovedamarket publica alertas automáticas del estado de la red y de la app, avisos de seguridad y cada mejora en cuanto sale.")}</p>
            <p className="mt-4 flex max-w-xl items-start gap-2 rounded-xl border border-border bg-background/60 p-3 text-xs leading-5 text-muted-foreground"><ShieldCheck size={16} className="mt-0.5 shrink-0 text-primary" /><span>{t("El equipo de Bóveda Market nunca escribe primero por privado ni pide claves, frases de recuperación, códigos ni monedas digitales para habilitar un retiro. Cualquier mensaje así es una estafa.")}</span></p></div>
          <div className="flex shrink-0 flex-col gap-2"><Button asChild className="h-12"><a href="https://t.me/bovedamarket" target="_blank" rel="noopener noreferrer">{t("Unirme a @bovedamarket")}<ArrowRight size={16} /></a></Button><Link to="/status" search={{ from: "transparencia" }} className="flex items-center justify-center gap-1.5 text-sm text-primary underline"><Activity size={14} />{t("Ver estado del sistema")}</Link></div>
        </div>
      </section>

      <section className="border-t border-border py-12">
        <h2 className="font-display text-2xl font-bold">{t("Garantías de Bóveda Market")}</h2>
        <ul className="mt-6 grid gap-4 sm:grid-cols-3">{GUARANTEES.map(({ icon: Icon, title, body }) => <li key={title} className="rounded-2xl border border-border bg-card p-5">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-primary"><Icon size={18} /></span>
          <p className="mt-4 font-display font-semibold">{t(title)}</p><p className="mt-1 text-sm leading-6 text-muted-foreground">{t(body)}</p></li>)}</ul>
      </section>

      <section className="py-12">
        <div className="rounded-3xl border border-primary/40 bg-gradient-to-br from-primary/15 via-card to-card p-6 sm:p-8">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground"><Gift size={20} /></span>
          <h2 className="mt-4 font-display text-2xl font-bold">{t("Regala una reserva y recibe hasta el 60% en comisiones")}</h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">{t("Comparte el hábito del ahorro inteligente. Obsequia a un amigo una reserva personal estratégica en Bóveda Market y recibe una parte de las comisiones de las operaciones de tus invitados, sin costo extra para ellos.")}</p>
          <ul className="mt-5 grid gap-3 sm:grid-cols-2">
            <li className="rounded-2xl border border-border bg-card p-4"><p className="font-display text-lg font-bold text-primary">{t("Un regalo con propósito")}</p><p className="text-sm text-muted-foreground">{t("Tu amigo recibe una tarjeta digital y puede activar su reserva para generar intereses variables.")}</p></li>
            <li className="rounded-2xl border border-border bg-card p-4"><p className="font-display text-lg font-bold text-primary">{t("Ganancias en dólares")}</p><p className="text-sm text-muted-foreground">{t("Acumulas ganancias por las operaciones con comisión de tus invitados, según las condiciones del programa.")}</p></li>
          </ul>
          <Button asChild className="mt-5"><Link to="/invita">{t("Regalar una reserva")}<ArrowRight size={16} /></Link></Button>
        </div>
      </section>


      <section className="py-12">
        <div className="mb-3 flex items-center justify-between"><h2 className="font-display text-2xl font-bold">{t("Preguntas frecuentes")}</h2><Link to={lang === "en" ? "/en/faq" : "/faq"} className="text-sm text-primary underline">{t("Ver todas")}</Link></div>
        {HOME_FAQS.map(({ q, a }) => <details key={q} className="group border-b border-border">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-display text-sm font-medium [&::-webkit-details-marker]:hidden"><span>{t(q)}</span><ChevronDown aria-hidden="true" className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" /></summary>
          <p className="max-w-2xl pb-4 text-sm leading-7 text-muted-foreground">{t(a)}</p>
        </details>)}
      </section>
    </main>
    <HomeFooter />
  </div>;
}
