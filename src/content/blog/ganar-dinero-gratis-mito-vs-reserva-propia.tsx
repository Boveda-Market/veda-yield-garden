import { Suspense } from "react";
import { Link } from "@tanstack/react-router";
import { PostLayout } from "@/components/blog-layout";
import { Checklist, CompareTable } from "@/components/blog-visuals";
import { lazyWithReload } from "@/lib/lazy-reload";
import dobleLogo from "@/assets/doble-o-nada-logo.png";

const LiveCard = lazyWithReload(() => import("@/components/doble-guide-banner").then((m) => ({ default: m.DobleGuideBanner })));

const P = "/blog/ganar-dinero-gratis-mito-vs-reserva-propia";
export function Page() { return <PostLayout path={P} es={<Body en={false} />} enBody={<Body en />} />; }

/** Marked promo for Doble o Nada: the same live BTC 5 min card as its article and landing, kept out of the audio reading. */
function DoblePromo({ en }: { en: boolean }) {
  const t = (es: string, english: string) => en ? english : es;
  return <aside data-audio-skip aria-label={t("Promoción de Doble o Nada", "Double or Nothing promotion")} className="border-y border-border py-5 leading-normal">
    <div className="flex items-center justify-between gap-3">
      <Link to={en ? "/en/doble-o-nada" : "/doble-o-nada"} className="inline-flex min-h-11 items-center" aria-label={t("Conocer Doble o Nada", "Learn about Double or Nothing")}>
        <img src={dobleLogo} alt={t("Doble o Nada", "Double or Nothing")} width={900} height={286} loading="lazy" decoding="async" className="h-9 w-28 object-contain" />
      </Link>
      <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground">{t("Explora Bóveda", "Explore Bóveda")}</span>
    </div>
    <p className="mt-1 font-display text-lg font-bold leading-snug text-foreground">{t("¿Bitcoin sube o baja en 5 minutos?", "Will Bitcoin go up or down in 5 minutes?")}</p>
    <p className="mt-1 text-sm leading-6 text-muted-foreground">{t("No es dinero gratis: juegas con tu propio dinero. Mira la ronda en vivo sin registrarte y decide con el precio, el reloj y el premio estimado a la vista.", "It isn’t free money: you play with your own money. Watch the live round without signing up and decide with the price, the clock and the estimated payout in view.")}</p>
    <Suspense fallback={<div className="mt-4 min-h-[543px] animate-pulse sm:min-h-[563px] rounded-3xl border border-border bg-card motion-reduce:animate-none" aria-busy="true" />}>
      <LiveCard context="article" />
    </Suspense>
  </aside>;
}

function Body({ en }: { en: boolean }) {
  const t = (es: string, english: string) => en ? english : es;
  return <>
    <p><strong>{t("¿Buscas formas de ganar dinero gratis en internet?", "Searching for ways to earn free money online?")}</strong>{t(" Casi siempre aparecen tres caminos: apps de tareas o encuestas, bonos con letra pequeña o adelantos de sueldo. Antes de pulsar «Reclamar», conviene ver qué entregas a cambio.", " Three things usually show up: micro-task or survey apps, welcome bonuses with fine print, or paycheck advance apps. Before you tap “Claim,” look closely at what you give up.")}</p>

    <DoblePromo en={en} />

    <h2>{t("El verdadero precio de «ganar dinero gratis»", "The real cost behind “earn free money”")}</h2>
    <p>{t("Ninguna de esas ofertas crea capital real para ti. Dedicar 3 horas a encuestas o microtareas para recibir unos pocos dólares valora tu tiempo por debajo de una hora de trabajo regular, y adelantar $100 con propinas sugeridas o cargos por envío inmediato puede convertirse en un ciclo que se repite cada quincena.", "None of them create new wealth for you. Spending 3 hours on surveys or micro-tasks for a few dollars values your time below regular wages, and advancing $100 with fast-transfer fees or suggested tips can easily turn into a cycle that repeats every payday.")}</p>

    <Checklist title={t("3 trampas frecuentes antes de aceptar una oferta «gratis»", "3 common traps behind “free” cash offers")} items={[
      t("Pagar con tus datos: muchas aplicaciones reparten centavos a cambio de rastrear tus compras, hábitos o información personal.", "Paying with your data: many reward apps pay pennies in exchange for tracking your purchases, habits, and personal details."),
      t("Adelantar tu propio dinero: recibir parte de tu sueldo antes de tiempo no es dinero extra; reduce tu próximo depósito y añade fricción cuando lo necesitas rápido.", "Borrowing from your next paycheck: getting paid early is not extra income—it shrinks your next deposit and adds friction when you need it fast."),
      t("Confundir bonos temporales con un plan: un crédito de bienvenida sirve una sola vez; no construye un colchón ni te protege ante un imprevisto.", "Confusing one-time bonuses with a plan: a sign-up credit happens once; it does not build a safety net for unexpected expenses."),
    ]} />

    <h2>{t("La alternativa honesta: construir una reserva propia", "A more honest alternative: build a reserve you control")}</h2>
    <p>{t("En lugar de perseguir centavos en plataformas que cambian sus reglas cuando quieren, separar pequeñas cantidades de lo que ya generas te permite formar un colchón bajo tus propias llaves.", "Instead of chasing small payouts inside apps that set and change the rules, separating small amounts from money you already earn lets you build a buffer under your own keys.")}</p>
    <p>{t("No es dinero gratis ni promete ganancias aseguradas. Es un hábito simple donde sabes cuánto entra, qué puede variar y que solo tú autorizas cada salida desde tu billetera.", "It is not free money and it never guarantees a profit. It is a straightforward habit where you know what goes in, what can change, and that only you authorize each withdrawal from your wallet.")}</p>

    <CompareTable cols={[t("Ofertas de «dinero gratis»", "“Free money” offers"), t("Reserva propia no custodial", "Self-custody reserve")]} rows={[
      { label: t("Qué entregas", "What you give up"), cells: [t("Tiempo, datos o parte del próximo cheque", "Time, data, or part of your next paycheck"), t("Aportes propios que decides tú", "Funds you intentionally set aside")] },
      { label: t("Quién pone las reglas", "Who sets the rules"), cells: [t("La app define pagos, límites y bloqueos", "The app controls limits and payouts"), t("Firmas tú desde tu propia billetera", "You sign directly from your wallet")] },
      { label: t("Riesgo principal", "Main risk"), cells: [t("Perder tiempo, privacidad o caer en adelantos", "Lost time, privacy, or repeat advances"), t("Variación de mercado en bóvedas de liquidez", "Market volatility in liquidity vaults")] },
      { label: t("Resultado real", "Long-term outcome"), cells: [t("Pagos pequeños y temporales", "Small, one-off payouts"), t("Disciplina y colchón bajo tu control", "A disciplined buffer you control")] },
    ]} />

    <h2>{t("Sigue aprendiendo en Bóveda Market", "Keep reading on Bóveda Market")}</h2>
    <p>{t("Si quieres profundizar, compara si conviene ", "To explore further, compare whether to ")}<Link to={en ? "/en/blog/save-in-bitcoin-or-digital-dollars" : "/blog/ahorrar-en-bitcoin-o-dolares-digitales"}>{t("ahorrar en Bitcoin o en dólares digitales", "save in Bitcoin or digital dollars")}</Link>{t(", revisa ", ", learn ")}<Link to={en ? "/en/blog/how-boveda-generates-usdc-yield" : "/blog/como-boveda-genera-rendimiento-usdc"}>{t("cómo se generan los ingresos en bóvedas con USDC", "how Bóveda generates USDC yield")}</Link>{t(" y repasa por qué es clave ", ", and see why you should ")}<Link to={en ? "/en/blog/write-private-key-on-paper" : "/blog/guardar-llave-privada-en-papel"}>{t("guardar tu respaldo en papel fuera de internet", "write down your backup key on paper")}</Link>.</p>
    <p>{t("Cuando quieras explorar cómo funciona una reserva enfocada en Bitcoin respaldado 1:1 junto con dólares digitales, visita ", "To see how a Bitcoin reserve works alongside digital dollars, visit the ")}<Link to={en ? "/en/coinbase-bitcoin" : "/bitcoin-coinbase"}>{t("Bóveda Bitcoin con cbBTC", "cbBTC Bitcoin vault overview")}</Link>.</p>

    <h2>{t("Preguntas frecuentes", "FAQ")}</h2>
    <h3 className="font-semibold">{t("¿Existe una forma real de ganar dinero gratis en internet sin riesgo?", "Is there a legitimate way to earn free money online with zero catch?")}</h3>
    <p>{t("No. Cuando una oferta no pide dinero por adelantado, suele cobrarse con tu tiempo, tus datos personales, requisitos de compra o costos de retiro.", "No. If an offer does not charge money up front, it usually charges in time, personal data, spending requirements, or withdrawal fees.")}</p>
    <h3 className="font-semibold">{t("¿Los adelantos de nómina cuentan como dinero gratis?", "Are paycheck advance apps free money?")}</h3>
    <p>{t("No. Es dinero que ya trabajaste y que se descuenta de tu siguiente pago, a menudo con cargos por acceso inmediato o propinas sugeridas.", "No. They advance wages you already earned and deduct them from your next paycheck, often with instant-delivery fees or suggested tips.")}</p>
    <h3 className="font-semibold">{t("¿Bóveda Market regala dinero o garantiza ganancias?", "Does Bóveda Market give away free money or guarantee returns?")}</h3>
    <p>{t("No. Bóveda Market no ofrece dinero gratis ni promete rendimientos fijos; es una herramienta no custodial donde tú decides tus movimientos y asumes los riesgos del mercado.", "No. Bóveda Market does not offer free money or fixed returns. It is a non-custodial tool where you control your wallet actions and take on market risk.")}</p>
  </>;
}