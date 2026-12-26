import { Link } from "@tanstack/react-router";
import { ArrowDown, ArrowDownRight, ArrowRight, ArrowUpRight, Check, Clock3, Eye, ShieldCheck, Zap } from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";
import { Button } from "@/components/ui/button";
import { HomeFooter } from "@/components/home-footer";
import { PoweredBy } from "@/components/powered-by";
import { useI18n } from "@/lib/i18n";
import dobleLogo from "@/assets/doble-o-nada-logo.png";

const COPY = {
  es: {
    label: "EL MERCADO SE MUEVE. TÚ ELIGES.", title: "¿Sube o baja Bitcoin en 5 minutos?", emphasis: "Elige tu jugada con Doble o Nada.",
    intro: "Predice el movimiento de Bitcoin, Ethereum o Solana en rondas cortas. Participas en dólares, sin comprar la moneda.",
    start: "Jugadas desde $5 · Acceso con email o Google", cta: "Abrir Bóveda Market", learn: "Ver cómo funciona", preview: "Cómo funciona · No es una cotización", round: "UNA RONDA. DOS DIRECCIONES.", up: "Sube", down: "Baja", steps: ["Elige moneda y duración", "Decide: Sube o Baja", "Consulta el resultado de la ronda"],
    contrastLabel: "MENOS COMPLICACIONES", contrast: "Seguir el mercado no tiene que ser complicado.", comparisons: [
      ["Comprar y esperar", "Comprar una moneda significa mantenerla y seguir sus cambios de precio. Aquí predices una dirección en una ronda concreta."],
      ["Demasiadas pantallas", "No necesitas perderte entre paneles para entender la ronda: precio a batir, reloj y probabilidades, juntos."],
      ["Con Doble o Nada", "Ves lo importante, eliges Sube o Baja y revisas tu jugada antes de confirmarla."],
    ], benefitsLabel: "TU RITMO. TU DECISIÓN.", benefitsTitle: "Rondas rápidas. Reglas claras.", benefits: [
      ["5 minutos, 15 minutos o 4 horas", "Elige la duración y sigue Bitcoin, Ethereum o Solana. Cada ronda tiene su propio inicio y cierre."],
      ["Sin comprar la moneda", "Participa en dólares desde $5. Tú decides el monto y el lado; la cantidad necesaria para empezar se muestra antes de confirmar."],
      ["Resultados verificables", "Consulta las reglas del mercado y el resultado. Las probabilidades cambian; no son una garantía de ganar."],
    ], resultTitle: "¿Quién decide el resultado?", resultBody: "No lo decide Bóveda Market. Cada ronda tiene reglas de resolución en Polymarket. El resultado depende de esas reglas y del precio de referencia, no de una votación de los jugadores.", resultLink: "Descubre quién decide el resultado", resultNote: "El nombre Doble o Nada no significa un premio fijo de 2×. El importe depende de las probabilidades al entrar y del resultado.",
    howLabel: "TU PRÓXIMO PASO", howTitle: "Así empiezas con Doble o Nada.", howSteps: [
      ["Entra con email o Google", "Crea tu cuenta en Bóveda Market y una billetera enlazada a ella."],
      ["Añade USDC", "Puedes comprarlos con Coinbase (recomendado) y traerlos a tu Billetera."],
      ["Elige Sube o Baja", "Escoge moneda, duración y monto. Revisa las probabilidades actuales y confirma tu jugada."],
    ], guide: "Guía de mercados de predicción", faqTitle: "Antes de tu primera ronda.", faqs: [
      ["¿Qué es Doble o Nada?", "Es la sección de Bóveda Market para participar en mercados de predicción de Polymarket sobre Bitcoin, Ethereum y Solana. Predices si el precio sube o baja según las reglas de la ronda, no un precio exacto."],
      ["¿Necesito comprar Bitcoin para participar?", "No. Participas en dólares desde $5. Antes de confirmar ves lo necesario para realizar la jugada, incluida la reserva de operaciones si hace falta."],
      ["¿Quién decide si gané o perdí?", "La resolución del mercado en Polymarket, según las reglas de cada ronda. Bóveda Market facilita el acceso, pero no decide el resultado ni es tu contraparte."],
      ["¿Las ganancias son fijas?", "No. El posible premio depende de las probabilidades al entrar y del resultado. El nombre Doble o Nada no garantiza duplicar tu dinero."],
      ["¿Bóveda Market es Polymarket?", "No. Bóveda Market es una interfaz independiente que facilita el acceso a estos mercados mediante Jupiter. No implica patrocinio ni afiliación con Polymarket."],
    ], close: "¿Sube o baja? La próxima decisión es tuya.", closeBody: "Explora las rondas de 5 minutos, mira las probabilidades y elige cuándo participar.",
  },
  en: {
    label: "THE MARKET MOVES. YOU CHOOSE.", title: "Will Bitcoin go up or down in 5 minutes?", emphasis: "Choose your play with Double or Nothing.",
    intro: "Predict the direction of Bitcoin, Ethereum or Solana in short rounds. Play in dollars without buying the coin.",
    start: "Plays from $5 · Sign in with email or Google", cta: "Open Boveda Market", learn: "See how it works", preview: "How it works · Not a quote", round: "ONE ROUND. TWO DIRECTIONS.", up: "Up", down: "Down", steps: ["Choose a coin and duration", "Decide: Up or Down", "Check the round’s result"],
    contrastLabel: "LESS COMPLICATION", contrast: "Following the market does not have to be complicated.", comparisons: [
      ["Buying and waiting", "Buying a coin means holding it and following its price changes. Here, you predict a direction in a specific round."],
      ["Too many screens", "You do not need to get lost in panels: the price to beat, clock and odds are together."],
      ["With Double or Nothing", "See what matters, choose Up or Down and review your play before confirming."],
    ], benefitsLabel: "YOUR PACE. YOUR DECISION.", benefitsTitle: "Quick rounds. Clear rules.", benefits: [
      ["5 minutes, 15 minutes or 4 hours", "Choose a duration and follow Bitcoin, Ethereum or Solana. Every round has its own start and close."],
      ["No coin to buy", "Play in dollars from $5. You choose the amount and side; the funds needed to start are shown before confirmation."],
      ["Verifiable results", "Check the market rules and outcome. Odds change; they are not a guarantee of winning."],
    ], resultTitle: "Who decides the result?", resultBody: "Bóveda Market does not. Each round has resolution rules on Polymarket. The result depends on those rules and the reference price, not on a player vote.", resultLink: "Discover who decides the result", resultNote: "The name Double or Nothing does not mean a fixed 2× payout. The amount depends on the odds when you enter and the outcome.",
    howLabel: "YOUR NEXT STEP", howTitle: "Getting started with Double or Nothing.", howSteps: [
      ["Sign in with email or Google", "Create your Bóveda Market account and a wallet linked to it."],
      ["Add USDC", "You can buy it with Coinbase (recommended) and bring it to your Wallet."],
      ["Choose Up or Down", "Pick a coin, duration and amount. Review the current odds and confirm your play."],
    ], guide: "Prediction markets guide", faqTitle: "Before your first round.", faqs: [
      ["What is Double or Nothing?", "It is the Bóveda Market section for participating in Polymarket prediction markets on Bitcoin, Ethereum and Solana. Predict whether the price goes up or down under the round’s rules, not an exact price."],
      ["Do I need to buy Bitcoin to participate?", "No. Play in dollars from $5. Before confirming, you see what is needed for the play, including an operations reserve when required."],
      ["Who decides whether I won or lost?", "Polymarket’s market resolution, according to each round’s rules. Bóveda Market facilitates access, but does not decide the outcome or act as your counterparty."],
      ["Are winnings fixed?", "No. The possible payout depends on the odds when you enter and the result. The name Double or Nothing does not guarantee doubling your money."],
      ["Is Bóveda Market Polymarket?", "No. Bóveda Market is an independent interface that provides access to these markets through Jupiter. This does not imply sponsorship or affiliation with Polymarket."],
    ], close: "Up or down? The next decision is yours.", closeBody: "Explore 5-minute rounds, check the odds and choose when to participate.",
  },
} as const;

/** Dedicated public sales page: an educational diagram, never a live quote or a money action. */
export function DobleHome() {
  const { lang } = useI18n();
  const c = COPY[lang];
  const article = lang === "en" ? "/en/blog/double-or-nothing-who-decides-result" : "/blog/doble-o-nada-quien-decide-resultado";
  const guide = lang === "en" ? "/en/guides/prediction-markets" : "/guias/mercados-de-prediccion";
  const action = <Button asChild className="h-12 w-full text-sm font-bold sm:w-auto sm:min-w-64"><Link to="/mercados">{c.cta}<ArrowRight size={18} aria-hidden /></Link></Button>;
  const icons = [Clock3, ShieldCheck, Eye];
  return <div className="min-h-screen bg-background text-foreground">
    <header className="mx-auto max-w-6xl px-5 pb-2 pt-14 sm:px-8 sm:pb-5 sm:pt-16"><Link to={lang === "en" ? "/en" : "/"} aria-label="Bóveda Market"><BrandLogo size="sm" /></Link></header>
    <main className="mx-auto max-w-6xl px-5 sm:px-8">
      <section className="grid items-center gap-6 pb-9 pt-3 sm:gap-10 sm:py-12 lg:grid-cols-[1.15fr_1fr]" aria-labelledby="doble-title">
        <div>
          <p className="mb-3 flex items-center gap-2 text-[10px] font-bold tracking-[0.12em] text-muted-foreground"><Zap size={15} className="text-primary" aria-hidden />{c.label}</p>
          <h1 id="doble-title" className="max-w-2xl font-display text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-6xl">{c.title}</h1>
          <p className="mt-3 max-w-xl font-display text-xl font-bold leading-tight text-primary sm:text-2xl">{c.emphasis}</p>
          <p className="mt-4 max-w-lg text-sm leading-6 text-muted-foreground sm:text-base sm:leading-7">{c.intro}</p>
          <p className="mt-4 text-xs font-semibold">{c.start}</p>
          <div className="mt-3">{action}</div>
          <a href="#como-funciona" className="mt-2 inline-flex min-h-11 items-center gap-2 text-xs font-semibold text-muted-foreground underline underline-offset-4">{c.learn}<ArrowDown size={14} aria-hidden /></a>
        </div>
        <div className="rounded-[2rem] border border-primary/30 bg-linear-to-br from-primary/10 via-card to-card p-5 shadow-sm sm:p-7">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">{c.preview}</p>
          <img src={dobleLogo} alt={lang === "en" ? "Double or Nothing" : "Doble o Nada"} width={900} height={286} fetchPriority="high" className="mx-auto my-4 h-20 w-full object-contain sm:h-24" />
          <p className="text-center text-[10px] font-bold tracking-[0.1em] text-muted-foreground">{c.round}</p>
          <div className="my-4 grid grid-cols-2 gap-3" aria-hidden><div className="flex items-center justify-center gap-2 rounded-2xl border border-primary/30 bg-primary/10 py-4 text-lg font-bold text-primary"><ArrowUpRight size={24} />{c.up}</div><div className="flex items-center justify-center gap-2 rounded-2xl border border-destructive/30 bg-destructive/10 py-4 text-lg font-bold text-destructive"><ArrowDownRight size={24} />{c.down}</div></div>
          <div className="flex justify-center gap-2">{["5 min", "15 min", "4 h"].map(label => <span key={label} className="rounded-full border border-border bg-background/70 px-3 py-1 text-[11px] font-semibold">{label}</span>)}</div>
          <ol className="mt-5 space-y-2">{c.steps.map((step, i) => <li key={step} className="flex items-center gap-3 rounded-xl bg-background/60 px-3 py-2.5"><span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-primary/15 text-xs font-bold text-primary">{i + 1}</span><span className="text-xs font-semibold">{step}</span></li>)}</ol>
          <PoweredBy brand="polymarket" className="mt-5" />
        </div>
      </section>
      <section id="como-funciona" className="scroll-mt-16 border-t border-border py-10 sm:py-14" aria-labelledby="doble-contrast">
        <p className="text-[10px] font-bold tracking-[0.14em] text-muted-foreground">{c.contrastLabel}</p><h2 id="doble-contrast" className="mt-3 max-w-2xl font-display text-2xl font-bold sm:text-4xl">{c.contrast}</h2>
        <div className="mt-6 grid gap-3 sm:grid-cols-3">{c.comparisons.map(([title, body], i) => <article key={title} className={`rounded-2xl border p-5 ${i === 2 ? "border-primary/40 bg-primary/10" : "border-border bg-card"}`}><div className="mb-3 flex items-center gap-2">{i === 2 ? <Check size={18} className="text-primary" aria-hidden /> : <span className="text-xs text-muted-foreground" aria-hidden>0{i + 1}</span>}<h3 className="font-bold">{title}</h3></div><p className="text-sm leading-6 text-muted-foreground">{body}</p></article>)}</div>
      </section>
      <section className="border-t border-border py-10 sm:py-14" aria-labelledby="doble-benefits">
        <p className="text-[10px] font-bold tracking-[0.14em] text-muted-foreground">{c.benefitsLabel}</p><h2 id="doble-benefits" className="mt-3 font-display text-2xl font-bold sm:text-4xl">{c.benefitsTitle}</h2>
        <div className="mt-7 grid gap-6 sm:grid-cols-3">{c.benefits.map(([title, body], i) => { const Icon = icons[i] ?? Eye; return <article key={title}><span className="mb-3 grid h-11 w-11 place-items-center rounded-2xl bg-primary/15"><Icon size={22} aria-hidden /></span><h3 className="font-display text-lg font-bold">{title}</h3><p className="mt-2 text-sm leading-6 text-muted-foreground">{body}</p></article>; })}</div>
        <div className="mt-8 rounded-3xl border border-primary/25 bg-card p-5 sm:p-7"><h3 className="font-display text-xl font-bold">{c.resultTitle}</h3><p className="mt-3 max-w-3xl text-sm leading-6 text-muted-foreground">{c.resultBody}</p><Link to={article} className="mt-2 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary underline underline-offset-4">{c.resultLink}<ArrowRight size={16} aria-hidden /></Link><p className="mt-2 max-w-3xl text-xs leading-5 text-muted-foreground">{c.resultNote}</p></div>
      </section>
      <section className="border-t border-border py-10 sm:py-14" aria-labelledby="doble-start"><p className="text-[10px] font-bold tracking-[0.14em] text-muted-foreground">{c.howLabel}</p><h2 id="doble-start" className="mt-3 font-display text-2xl font-bold sm:text-4xl">{c.howTitle}</h2><ol className="mt-6 grid gap-5 sm:grid-cols-3">{c.howSteps.map(([title, body], i) => <li key={title} className="flex gap-3"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary text-sm font-bold text-primary-foreground">{i + 1}</span><div><h3 className="font-bold">{title}</h3><p className="mt-2 text-sm leading-6 text-muted-foreground">{body}</p></div></li>)}</ol><Link to={guide} className="mt-5 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary underline underline-offset-4">{c.guide}<ArrowRight size={16} aria-hidden /></Link></section>
      <section className="border-t border-border py-10 sm:py-14" aria-labelledby="doble-faq"><h2 id="doble-faq" className="font-display text-2xl font-bold sm:text-4xl">{c.faqTitle}</h2><div className="mt-5 divide-y divide-border">{c.faqs.map(([q, a]) => <details key={q} className="py-3"><summary className="min-h-11 cursor-pointer content-center text-sm font-bold">{q}</summary><p className="max-w-3xl pb-2 pt-2 text-sm leading-6 text-muted-foreground">{a}</p></details>)}</div></section>
      <section className="mb-10 rounded-[2rem] border border-primary/30 bg-linear-to-br from-primary/10 to-card px-5 py-8 text-center sm:py-12"><Zap size={26} className="mx-auto mb-3 text-primary" aria-hidden /><h2 className="font-display text-2xl font-bold sm:text-4xl">{c.close}</h2><p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-muted-foreground">{c.closeBody}</p><div className="mt-5">{action}</div></section>
    </main>
    <HomeFooter />
  </div>;
}