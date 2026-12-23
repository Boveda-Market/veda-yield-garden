import { DigitalGiftCard } from "@/components/digital-gift-card";
import { AdvancedAccess } from "@/components/entry-access";
import type { ReactNode } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { BrandLogo } from "@/components/brand-logo";
import { guidesIndexHref } from "@/components/guide-layout";
import { EntryAccess } from "@/components/entry-access";
import { PoweredBy } from "@/components/powered-by";
import { VerifyPoolsLink } from "@/components/meteora-verify";
import { translate, useI18n } from "@/lib/i18n";
import { clearWalletJourney } from "@/lib/wallet-journey";
import { clearPendingDeposit } from "@/lib/resume-deposit";
import { isReturning } from "@/lib/preferences";
import { engageHomeVariant, HERO_VARIANTS, ROTATING_HOME_SLUGS, heroIndex, type HomeRotationSlug, type HomeRotationSource } from "@/lib/hero-variants";
import trumpLogo from "@/assets/trump-logo.png";
import gtaTitle from "@/assets/gta6-vault-title.png";
import gtaTitleEn from "@/assets/gta6-vault-title-en.png";
import dobleLogo from "@/assets/doble-o-nada-logo.png";

function TrustLine() {
  // The homepage keeps only Privy attribution, linked to its official site.
  return <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-center"><PoweredBy brand="privy" asLink label="Non-custodial by" /></div>;
}

/** Reserve the largest ES/EN headline and description before browser preferences settle.
 * Invisible sizing text is excluded from accessibility; only the chosen copy is announced. */
function StableWelcomeCopy({ title, sub, stable }: { title: string; sub: string; stable: boolean }) {
  const { t } = useI18n();
  const candidates = stable ? ROTATING_HOME_SLUGS.flatMap((slug) => {
    const hero = HERO_VARIANTS[heroIndex(slug)]!;
    return (["es", "en"] as const).map((lang) => ({ title: translate(lang, hero.title), sub: translate(lang, hero.sub) }));
  }) : [];
  return <div className="w-full min-w-0">
    <div className="grid">
      {candidates.map((copy, i) => <span key={i} aria-hidden="true" className="invisible col-start-1 row-start-1 font-display text-2xl font-bold leading-tight sm:text-4xl">{copy.title}</span>)}
      <h1 className="col-start-1 row-start-1 font-display text-2xl font-bold leading-tight sm:text-4xl">{t(title)}</h1>
    </div>
    <div className="mx-auto mt-2 grid max-w-md text-sm leading-5 text-muted-foreground">
      {candidates.map((copy, i) => <span key={i} aria-hidden="true" className="invisible col-start-1 row-start-1">{copy.sub}</span>)}
      <p className="col-start-1 row-start-1">{t(sub)}</p>
    </div>
  </div>;
}

/** Campaign identity stays on the first screen; explanations and authentication are separate steps. */
export function WelcomeFold({ hero, homeSlug, source = "direct" }: { hero: (typeof HERO_VARIANTS)[number]; homeSlug?: HomeRotationSlug | undefined; source?: HomeRotationSource }) {
  const { t, lang } = useI18n();
  // The public home has no session (signed-in users are redirected away), so the main action always starts a fresh tour.
  const openApp = () => {
    // A device that already signed in keeps its unfinished first deposit, so «Bienvenido» returns to the same step.
    if (!isReturning()) { clearWalletJourney(); clearPendingDeposit(); }
    if (!homeSlug) return;
    engageHomeVariant(homeSlug, source);
    const properties = { variant: homeSlug, language: lang, action: "open_app", source } as const;
    window.__lovableEvents?.track?.("project.home_variant_engaged", properties);
    window.dataLayer = window.dataLayer || [];
    if (!window.gtag) window.gtag = function () { window.dataLayer!.push(arguments); };
    window.gtag("event", "home_variant_engaged", properties);
  };
  const giftHero = hero.theme === "gift";
  const customReserve = hero.theme === "reserve" || hero.theme === "private" || hero.theme === "accessible" || giftHero;
  const bitcoinImage = customReserve || hero.theme === "bitcoin" || hero.theme === "btcsave" || hero.theme === "bold";
  const image = hero.theme === "trump" ? trumpLogo : hero.theme === "gta6" ? (lang === "en" ? gtaTitleEn : gtaTitle) : hero.theme === "doble" ? dobleLogo : bitcoinImage ? "/tokens/btc.svg" : "/vault-classic.png";
  const alt = hero.theme === "trump" ? "Trump Coin" : hero.theme === "gta6" ? "GTA6 Coin" : hero.theme === "doble" ? t("Doble o Nada") : bitcoinImage ? "Bitcoin" : "Bóveda Market";
  const title = hero.theme === "trump" ? "Hold $Trump Coin, gana intereses" : hero.theme === "gta6" ? "Hold GTA6 Coin, gana intereses" : hero.theme === "bitcoin" ? "Hold Bitcoin, gana intereses" : hero.theme === "doble" ? "Doble o Nada" : customReserve || hero.theme === "compound" || hero.theme === "btcsave" || hero.theme === "bold" ? hero.title : hero.theme === "own" ? "Dale una nueva función a tus monedas" : hero.theme === "calm" ? "Deja la gestión al Piloto Automático" : "Bóvedas inteligentes";
  const sub = customReserve || hero.theme === "bold" ? hero.sub : hero.theme === "btcsave" ? "Ahorras en Bitcoin y lo que generan las comisiones queda en tu billetera, no en la nuestra." : hero.theme === "doble" ? "Predicciones en dólares. Conoce cómo funcionan antes de participar." : hero.theme === "compound" ? "Reinvertir puede aumentar los intereses futuros con el tiempo." : hero.theme === "own" ? "Conecta tus monedas con la liquidez de pools públicos." : hero.theme === "bitcoin" || hero.theme === "trump" || hero.theme === "gta6" ? "Abrimos una posición de liquidez concentrada. El Piloto Automático la mantiene en rango, rebalancea y hace auto-compound por ti." : "Bóvedas inteligentes y reinversión automática, sin vigilar gráficas.";
  return <section className="welcome-palette mx-auto flex min-h-[calc(100svh-248px)] max-w-xl flex-col items-center justify-center gap-3 pb-5 pt-2 text-center sm:gap-5" aria-label={t("Descubre Bóveda Market")}>
    {giftHero ? <div className="w-full max-w-xs"><DigitalGiftCard compact illustration amount="$10.00" vaultId="btc" /></div> : <img src={image} alt={alt} width={hero.theme === "gta6" ? (lang === "en" ? 935 : 1074) : hero.theme === "doble" ? 900 : 80} height={hero.theme === "gta6" ? (lang === "en" ? 233 : 228) : hero.theme === "doble" ? 286 : 80} fetchPriority="high" className={hero.theme === "gta6" || hero.theme === "doble" ? "h-12 w-auto max-w-[220px] object-contain sm:h-20" : "h-12 w-12 object-contain sm:h-20 sm:w-20"} />}
    <StableWelcomeCopy title={title} sub={sub} stable={!!homeSlug} />
    <div className="w-full max-w-sm"><Button asChild className="welcome-sofia h-13 w-full text-base font-bold"><Link to={giftHero ? "/invita" : "/wallet"} onClick={openApp}>{t(giftHero ? "Regalar una tarjeta" : "Bienvenido")}<ArrowRight size={18} /></Link></Button>{!giftHero && hero.theme !== "doble" && <p className="mt-3 text-xs leading-5 text-muted-foreground">{t("Prueba 90 días con")}{" "}<a href="https://www.coinbase.com/" target="_blank" rel="noopener noreferrer" className="rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"><img src="/brands/coinbase-wordmark.svg" alt="Coinbase" width={67} height={12} className="inline-block h-3 w-auto align-[-1px] dark:brightness-0 dark:invert" /></a>{" "}{t("y te devolvemos el 100% del cargo de activación.")}</p>}{giftHero && <div className="mt-3 min-h-16 space-y-1"><p className="text-sm leading-5 text-foreground">{t("El dinero espera en dólares digitales y la Bóveda se abre al reclamarlo. Puedes cancelar el regalo antes del reclamo.")}</p><p className="text-xs leading-4 text-muted-foreground">{t("Intereses variables. Puedes perder capital.")}</p></div>}<div className="mt-3"><TrustLine /></div><nav aria-label={t("Información legal")} className="flex min-h-22 flex-wrap items-center justify-center gap-x-1 sm:min-h-11"><Button asChild variant="link" className="h-11 px-1 text-xs text-muted-foreground"><Link to={guidesIndexHref(lang)}>{t("Guías")}</Link></Button><span aria-hidden className="text-muted-foreground">·</span><Button asChild variant="link" className="h-11 px-1 text-xs text-muted-foreground"><Link to="/terminos">{t("Términos y condiciones")}</Link></Button><span aria-hidden className="text-muted-foreground">·</span><Button asChild variant="link" className="h-11 px-1 text-xs text-muted-foreground"><Link to="/privacidad">{t("Privacidad")}</Link></Button><span aria-hidden className="hidden text-muted-foreground sm:inline">·</span><span className="inline-flex h-11 basis-full items-center justify-center px-1 text-xs text-muted-foreground sm:basis-auto"><AdvancedAccess /></span></nav><p data-welcome-disclaimer className="text-[11px] leading-4 text-muted-foreground">{"\n"}</p></div>
  </section>;
}

function IntroShell({ step, children }: { step: number; children: ReactNode }) {
  const { t, lang } = useI18n();
  return <div className="min-h-svh bg-background text-foreground"><header className="mx-auto flex max-w-xl items-center justify-between px-5 pb-4 pt-14 sm:pt-16"><Button asChild variant="ghost" size="icon" className="h-11 w-11" aria-label={t("Atrás")}><Link to={step === 3 ? (lang === "en" ? "/en/get-started" : "/empezar") : (lang === "en" ? "/en" : "/")}><ArrowLeft size={20} /></Link></Button><BrandLogo /><span className="w-11" aria-hidden /></header><main className="mx-auto flex min-h-[calc(100svh-116px)] max-w-xl flex-col px-5">{children}</main></div>;
}

export function GettingStarted() {
  const { t, lang } = useI18n();
  // The screen before sign-in: show exactly what the registration does, in order.
  const signupSteps = [
    { title: "Creas tu cuenta", body: "Con Google (recomendado) o con email, en un toque." },
    { title: "Se crea tu billetera digital", body: "El sistema abre una billetera digital única enlazada a tu cuenta." },
    { title: "Abres tu bóveda o exploras", body: "Una vez que creas tu cuenta, puedes seguir los pasos para abrir tu nueva bóveda, o explorar la app para conocer un poco más." },
  ];
  return <IntroShell step={2}><div className="pb-28 pt-4"><h1 className="text-center font-display text-2xl font-bold">{"\n"}</h1><ol className="mt-4 divide-y divide-border">{signupSteps.map((s, i) => <li key={s.title} className="flex gap-3 py-2.5 first:pt-0"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-base font-bold text-primary-foreground">{i + 1}</span><div className="min-w-0"><h2 className="font-display text-base font-semibold">{t(s.title)}</h2><p className="mt-1 text-sm leading-5 text-muted-foreground">{t(s.body)}</p></div></li>)}</ol><div className="mt-1 flex justify-center"><VerifyPoolsLink /></div><p className="mt-2 text-center text-xs leading-5 text-muted-foreground">{t("Los intercambios del pool generan intereses variables. Reinvertir no garantiza ganancias; puedes perder capital.")}</p><details className="mt-3 border-t border-border pt-3 text-sm"><summary className="cursor-pointer font-semibold text-primary">{t("Antes de depositar")}</summary><p className="pt-2 text-sm leading-6 text-muted-foreground">{t("Tu depósito aporta liquidez a un pool público. El Piloto Automático no actúa en cada fluctuación. Revisas los importes y condiciones antes de autorizar. El cierre depende de la liquidez y del mercado. Los dólares digitales no son un depósito bancario asegurado.")}</p><div className="mt-2 flex gap-4"><Link to="/terminos" className="text-primary underline">{t("Términos")}</Link><Link to="/privacidad" className="text-primary underline">{t("Privacidad")}</Link></div></details></div><div className="sticky bottom-0 mt-auto border-t border-border bg-background pb-5 pt-3"><Button asChild className="h-14 w-full text-base font-bold"><Link
  to={lang === "en" ? "/en/sign-in" : "/acceso"}
 >{t("Continuar")}<ArrowRight size={18} /></Link></Button></div></IntroShell>;
}

export function AccountAccess() {
  const { t } = useI18n();
  return <IntroShell step={3}><div className="mx-auto w-full max-w-sm pb-8 pt-6"><h1 className="text-center font-display text-2xl font-bold">{t("Bienvenido a Bóveda Market")}</h1><div className="mt-5 [&>div]:mt-0"><EntryAccess /></div></div></IntroShell>;
}