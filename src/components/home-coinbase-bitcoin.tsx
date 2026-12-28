import { OriginHomeLink } from "@/components/origin-home-link";
import { Link, useSearch } from "@tanstack/react-router";
import { ArrowRight, ArrowDown, Clock3, Repeat2, ShieldCheck, Check, Coins, Headset } from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";
import { Button } from "@/components/ui/button";
import { HomeFooter } from "@/components/home-footer";
import { MarketPulse } from "@/components/market-pulse";
import { useI18n } from "@/lib/i18n";
import { isReturning } from "@/lib/preferences";
import { clearWalletJourney } from "@/lib/wallet-journey";
import { clearPendingDeposit } from "@/lib/resume-deposit";
import { useEffect, useState } from "react";
import { EntryAccess } from "@/components/entry-access";
import { BootSplash } from "@/components/boot-splash";
import { isHeroReview } from "@/lib/hero-variants";
import homeTime from "@/assets/bitcoin/bitcoin-home-time.webp.asset.json";

const LOVABLE_AFFILIATE_URL = "https://lovable.dev/invite/H2LS4BK";

/** Main homepage only: a device that has already signed in gets quick access. Campaign pages remain public. */
export function MainBitcoinHome() {
  const { t } = useI18n();
  const [returning, setReturning] = useState<boolean | null>(null);
  useEffect(() => { setReturning(isReturning() && !isHeroReview()); }, []);
  if (returning) return <div className="flex min-h-screen flex-col items-center justify-center bg-background px-5 pb-8 pt-16 text-foreground sm:py-10">
    <BrandLogo size="lg" />
    <h1 className="mt-4 text-center font-display text-3xl font-bold">{t("Bienvenido de nuevo")}</h1>
    <p className="mt-2 max-w-sm text-center text-sm text-muted-foreground">{t("Inicia sesión para ver la cuenta digital y las ganancias.")}</p>
    <div className="mt-5 w-full max-w-sm rounded-3xl border border-border bg-card p-4 shadow-sm [&>div]:mt-0 sm:p-6"><EntryAccess /></div>
    <button type="button" onClick={() => setReturning(false)} className="mt-3 min-h-11 text-sm text-primary underline underline-offset-4">{t("Ver portada completa")}</button>
  </div>;
  return <>{returning === null && <div className="boveda-returning-cover"><BootSplash /></div>}<CoinbaseBitcoinHome /></>;
}

const COPY = {
  es: {
    label: "PARA QUIENES ELIGEN cbBTC", title: "Tu Bitcoin de Coinbase puede hacer más.", emphasis: "Ponlo a ganar intereses.",
    intro: "Activa una bóveda inteligente con cbBTC. Tus intereses se reinvierten y el piloto automático hace los ajustes por ti, sin vigilar gráficas.",
    start: "Desde $20 · Acceso con email o Google", cta: "Abrir Bóveda Market", learn: "Descubre cómo funciona",
    illustration: "Todo en una sola app · No es una cotización", reserve: "Abres tu reserva desde la app", earnings: "Genera intereses en automático", reinvest: "Se reinvierten solos, sin salir de aquí", cycle: "Interés compuesto automático", cycleBody: "Sin varias plataformas ni pasos manuales: lo sigues todo en Bóveda Market.",
    problemLabel: "TU TIEMPO TAMBIÉN VALE", problem: "Tener Bitcoin es una cosa. Gestionarlo todo el día es otra.",
    quiet: "Dejarlo quieto", quietBody: "Puedes beneficiarte si cambia su precio, pero mantener cbBTC por sí solo no genera intereses.", manual: "Hacerlo a mano", manualBody: "Vigilar el mercado, hacer ajustes y reinvertir tus intereses requiere tiempo.", solution: "Con Bóveda Market", solutionBody: "Tú abres tu bóveda. El piloto automático se ocupa de los ajustes que autorizas.",
    benefitLabel: "MENOS PANTALLAS. MÁS TIEMPO PARA TI.", benefit: "Tu reserva trabaja. Tú sigues con tu día.",
    benefits: [
      ["Interés compuesto automático", "Tus intereses se reinvierten para buscar más intereses con el tiempo. Así puedes multiplicar el rendimiento, sin hacerlo a mano."],
      ["Ajustes automáticos", "Cuando hace falta, el piloto automático ajusta tu bóveda para mantenerla activa. No tienes que estar pendiente de las gráficas."],
      ["Tú mantienes el control", "Decides cuánto aportar y cuándo solicitar el retiro. El piloto automático solo realiza los movimientos que autorizas."],
    ],
    source: "¿De dónde salen los intereses?", sourceIntro: "cbBTC representa Bitcoin respaldado 1:1 por BTC que custodia Coinbase; mientras BTC funciona en la red Bitcoin, cbBTC permite usar ese valor en aplicaciones como esta bóveda para aportar liquidez y buscar intereses.", sourceBody: "Tu bóveda aporta Bitcoin de Coinbase y dólares digitales a un mercado público en Meteora. Cuando otras personas intercambian esas monedas, pagan una comisión. Una parte se reparte entre quienes aportan liquidez, incluida tu posición.", sourceNote: "",
    stepsLabel: "TU PRÓXIMO PASO", stepsTitle: "Empieza sin complicarte.", steps: [
      ["Entra con email o Google", "Crea tu cuenta en Bóveda Market y una billetera enlazada a ella."],
      ["Añade USDC", "Puedes comprarlos con Coinbase (recomendado) y traerlos a tu Billetera."],
      ["Abre tu Bóveda Bitcoin", "El sistema prepara la posición con cbBTC y USDC."],
    ], faqTitle: "Lo importante, sin letra pequeña.",
    faqs: [
      ["¿Es lo mismo que tener solo Bitcoin?", "No. La bóveda trabaja con cbBTC (Bitcoin de Coinbase) y USDC. La cantidad de cada moneda puede cambiar con los ajustes. Aportar liquidez tiene riesgos distintos a mantener Bitcoin sin moverlo."],
      ["¿Cuánto voy a ganar?", "No hay una cantidad fija. Los intereses dependen de la actividad del mercado. Reinvertir puede aumentar lo que trabaja en tu bóveda, pero no garantiza ganancias ni evita pérdidas."],
      ["¿Puedo retirar?", "Puedes solicitar el cierre desde Mi Portafolio. Revisas el importe antes de confirmar y recibes dólares en tu Billetera. La ejecución depende de la liquidez y de las condiciones del mercado."],
      ["¿Bóveda Market pertenece a Coinbase?", "No. Bóveda Market es una herramienta independiente. Usamos el nombre Bitcoin de Coinbase para identificar cbBTC, no para indicar patrocinio o una garantía de Coinbase sobre tu inversión."],
    ], closeTitle: "Dale una nueva función a tu cbBTC.", closeBody: "Intereses que se reinvierten. Ajustes automáticos. Una cuenta que tú controlas.",
  },
  en: {
    label: "FOR PEOPLE WHO CHOOSE cbBTC", title: "Your Coinbase Bitcoin can do more.", emphasis: "Put it to work earning interest.",
    intro: "Open a smart vault with cbBTC. Your interest is reinvested and Autopilot handles adjustments for you, without watching charts.",
    start: "From $20 · Sign in with email or Google", cta: "Open Boveda Market", learn: "Discover how it works",
    illustration: "All in one app · Not a quote", reserve: "Open your reserve from the app", earnings: "Earns interest automatically", reinvest: "Reinvests on its own, right here", cycle: "Automatic compound interest", cycleBody: "No multiple platforms or manual steps: track everything in Bóveda Market.",
    problemLabel: "YOUR TIME MATTERS TOO", problem: "Holding Bitcoin is one thing. Managing it all day is another.",
    quiet: "Leaving it idle", quietBody: "You may benefit from price changes, but holding cbBTC alone does not earn interest.", manual: "Doing it manually", manualBody: "Watching the market, making adjustments and reinvesting interest takes time.", solution: "With Bóveda Market", solutionBody: "You open your vault. Autopilot takes care of the adjustments you authorize.",
    benefitLabel: "LESS SCREEN TIME. MORE TIME FOR YOU.", benefit: "Your reserve works. You get on with your day.",
    benefits: [
      ["Automatic compound interest", "Your interest is reinvested to seek more interest over time. This can multiply returns, without doing it manually."],
      ["Automatic adjustments", "When needed, Autopilot adjusts your vault to keep it active. You do not need to keep watching charts."],
      ["You stay in control", "You decide how much to add and when to request a withdrawal. Autopilot only performs the actions you authorize."],
    ],
    source: "Where does the interest come from?", sourceIntro: "cbBTC represents Bitcoin backed 1:1 by BTC held in custody by Coinbase; while BTC operates on the Bitcoin network, cbBTC lets you use that value in applications like this vault to provide liquidity and seek interest.", sourceBody: "Your vault provides Coinbase Bitcoin and digital dollars to a public market on Meteora. When other people swap those coins, they pay a fee. Part of it is shared among liquidity providers, including your position.", sourceNote: "Bóveda Market simplifies access and automates management. It does not pay or guarantee that interest.",
    stepsLabel: "YOUR NEXT STEP", stepsTitle: "Get started without the hassle.", steps: [
      ["Sign in with email or Google", "Create your Bóveda Market account and a wallet linked to it."],
      ["Add USDC", "You can buy it with Coinbase (recommended) and bring it to your Wallet."],
      ["Open your Bitcoin Vault", "The system prepares a position with cbBTC and USDC. Review it and authorize Autopilot."],
    ], faqTitle: "What matters, without the fine print.",
    faqs: [
      ["Is this the same as holding only Bitcoin?", "No. The vault uses cbBTC (Coinbase Bitcoin) and USDC. The amount of each coin can change with adjustments. Providing liquidity has different risks from simply holding Bitcoin."],
      ["How much will I earn?", "There is no fixed amount. Interest depends on market activity. Reinvestment can increase the amount working in your vault, but it does not guarantee earnings or prevent losses."],
      ["Can I withdraw?", "You can request to close your vault from My Portfolio. Review the amount before confirming and receive dollars in your Wallet. Execution depends on liquidity and market conditions."],
      ["Is Bóveda Market part of Coinbase?", "No. Bóveda Market is an independent tool. We use Coinbase Bitcoin to identify cbBTC, not to imply sponsorship or a Coinbase guarantee on your investment."],
    ], closeTitle: "Give your cbBTC a new purpose.", closeBody: "Interest that is reinvested. Automatic adjustments. An account you control.",
  },
} as const;

/** Independent cbBTC sales page; shared public access, no account or trading logic. */
export function CoinbaseBitcoinHome() {
  const { lang } = useI18n();
  const firstVault = useSearch({ strict: false, select: (s) => s.firstVault === true });
  const c = COPY[lang];
  const openApp = () => {
    if (!isReturning()) { clearWalletJourney(); clearPendingDeposit(); }
  };
  const action = <Button asChild className={firstVault ? "sofia-fab min-h-12 h-auto w-full whitespace-normal py-3 text-sofia-foreground sm:w-auto sm:max-w-md" : "h-12 w-full bg-hot text-hot-surface hover:bg-hot-2 sm:w-auto sm:min-w-64"}><Link to="/wallet" onClick={openApp}>{firstVault && <Headset size={20} className="shrink-0" aria-hidden />}<span>{firstVault ? (lang === "en" ? "Tap to open your first vault from $20" : "Oprime para abrir tu primera bóveda desde $20") : c.cta}</span><ArrowRight size={18} className="shrink-0" aria-hidden /></Link></Button>;
  const icons = [Repeat2, Clock3, ShieldCheck];
  return <div className="vault-btc min-h-screen bg-background text-foreground">
    <header className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 pb-3 pt-14 sm:px-8 sm:pb-6 sm:pt-16">
      <OriginHomeLink aria-label="Bóveda Market"><BrandLogo size="sm" /></OriginHomeLink>
    </header>
    <main className="mx-auto max-w-6xl px-5 sm:px-8">
      <section className="grid items-center gap-7 pb-10 pt-3 sm:gap-10 sm:py-14 lg:grid-cols-[1.15fr_1fr]" aria-labelledby="cb-title">
        <div>
          <p className="mb-4 flex items-center gap-2 text-[11px] font-bold tracking-[0.14em] text-muted-foreground"><img src="/tokens/btc.svg" alt="" width={24} height={24} />{c.label}</p>
          <h1 id="cb-title" className="max-w-2xl font-display text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-6xl">{c.title}<span className="cb-sales-accent mt-2 block">{c.emphasis}</span></h1>
          <p className="mt-5 max-w-lg text-base leading-7 text-muted-foreground">{c.intro}</p>
          <p className="mt-5 text-xs font-semibold">{c.start}</p>
          <div className="mt-3">{action}</div>
          <a href="#como-funciona" className="mt-4 inline-flex min-h-11 items-center gap-2 text-xs font-semibold text-muted-foreground underline underline-offset-4">{c.learn}<ArrowDown size={14} aria-hidden /></a>
          <a href={LOVABLE_AFFILIATE_URL} target="_blank" rel="noopener noreferrer" className="mt-1 inline-flex min-h-9 w-fit items-center gap-1.5 whitespace-nowrap rounded-full border border-border bg-card px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:border-hot/50 hover:text-foreground">
            <span>Built with:</span>
            <img src="/brands/lovable.svg" alt="" width={16} height={16} className="h-4 w-4 shrink-0" />
            <span className="font-semibold text-foreground">Lovable</span>
          </a>
        </div>
        <div className="rounded-[2rem] border border-hot/25 bg-[image:var(--gradient-hot-surface)] p-5 text-hot-foreground sm:p-7">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-hot-muted">{c.illustration}</p>
          <div className="my-6 flex items-center gap-4"><img src="/tokens/btc.svg" alt="Bitcoin" width={64} height={64} className="h-16 w-16" /><div><p className="font-display text-2xl font-bold">{lang === "en" ? "Coinbase Bitcoin" : "Bitcoin de Coinbase"}</p><p className="text-sm text-hot-muted">cbBTC + USDC</p></div></div>
          <ol className="space-y-2">{[c.reserve, c.earnings, c.reinvest].map((label, i) => <li key={label} className="flex items-center gap-3 rounded-2xl border border-hot/20 bg-hot-surface/60 px-4 py-3"><span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-hot/15 text-xs font-bold text-hot">{i + 1}</span><span className="text-sm font-semibold">{label}</span>{i === 2 && <Repeat2 size={18} className="ml-auto text-hot" aria-hidden />}</li>)}</ol>
          <div className="mt-5 border-t border-hot/20 pt-4">
            <p className="flex items-center gap-2 text-sm font-bold text-hot"><Repeat2 size={18} aria-hidden />{c.cycle}</p>
            <p className="mt-1 text-xs leading-5 text-hot-muted">{c.cycleBody}</p>
            <p className="mt-3 border-t border-hot/15 pt-3 text-[11px] leading-[1.45] text-hot-muted">
              {lang === "en" ? <>
                Bóveda Market is a decentralized app that automates creating and tracking a liquidity pool on Meteora. The safest way to use Bóveda Market is through Google, though if you already have a wallet you can use it in advanced mode by securely linking your keys via Privy. All data and receipts are public on the Solana network and can be viewed and analyzed on Solscan. Opening vaults may take a few moments depending on network conditions. For security, we recommend using Coinbase to add or withdraw funds. The $20 amount is suggested: you can open with less, though we do not recommend it. Access to your account stays protected as long as you do not share your private keys. Bóveda Market does not custody or take responsibility for your funds. You may see less value due to <Link to="/en/blog/defi-safety-impermanent-loss-wallet-keys" className="text-hot-foreground/90 underline underline-offset-2 hover:text-hot">impermanent loss</Link>. By entering, you accept the <Link to="/en/terms" className="text-hot-foreground/90 underline underline-offset-2 hover:text-hot">terms and conditions</Link>. Not financial advice.
              </> : <>
                Bóveda Market es una aplicación descentralizada que automatiza la creación y el seguimiento de una piscina de liquidez en Meteora. La forma más segura de utilizar Bóveda Market es a través de Google, pero si ya tienes billetera, puedes usarla en modo avanzado añadiendo tus llaves de forma segura a través de Privy. Todos los datos y recibos son públicos en la red Solana y se pueden ver y analizar en Solscan. La apertura de bóvedas puede tardar unos momentos según la red. Por seguridad, recomendamos usar Coinbase para añadir o retirar fondos. El monto de $20 es sugerido: puedes abrir con menos, aunque no lo recomendamos. El acceso a tu cuenta permanece protegido mientras no compartas tus llaves privadas. Bóveda Market no custodia ni es responsable de tus fondos. Puede haber menos valor por <Link to="/blog/seguridad-defi-perdida-impermanente-llaves" className="text-hot-foreground/90 underline underline-offset-2 hover:text-hot">pérdida impermanente (<em>impermanent loss</em>)</Link>. Al entrar aceptas los <Link to="/terminos" className="text-hot-foreground/90 underline underline-offset-2 hover:text-hot">términos y condiciones</Link>. No es consejo financiero.
              </>}
            </p>
          </div>
        </div>
      </section>
      <section id="como-funciona" className="scroll-mt-16 border-t border-border py-10 sm:py-16" aria-labelledby="cb-problem">
        <p className="text-[10px] font-bold tracking-[0.16em] text-muted-foreground">{c.problemLabel}</p><h2 id="cb-problem" className="mt-3 max-w-2xl font-display text-2xl font-bold leading-tight sm:text-4xl">{c.problem}</h2>
        <div className="mt-6 grid gap-3 sm:grid-cols-3">{[[c.quiet,c.quietBody],[c.manual,c.manualBody],[c.solution,c.solutionBody]].map(([title, body], i) => <article key={title} className={`rounded-2xl border p-5 ${i === 2 ? "border-hot/40 bg-hot/10" : "border-border bg-card"}`}><div className="mb-3 flex items-center gap-2">{i === 2 ? <Check size={18} aria-hidden /> : <span aria-hidden className="text-xs text-muted-foreground">0{i + 1}</span>}<h3 className="font-bold">{title}</h3></div><p className="text-sm leading-6 text-muted-foreground">{body}</p></article>)}</div>
      </section>
      <section className="border-t border-border py-10 sm:py-16" aria-labelledby="cb-benefits">
        <p className="text-[10px] font-bold tracking-[0.16em] text-muted-foreground">{c.benefitLabel}</p><h2 id="cb-benefits" className="mt-3 max-w-2xl font-display text-2xl font-bold sm:text-4xl">{c.benefit}</h2>
        <div className="mt-7 grid gap-6 sm:grid-cols-3">{c.benefits.map(([title, body], i) => { const Icon = icons[i] ?? ShieldCheck; return <article key={title}><span className="mb-3 grid h-11 w-11 place-items-center rounded-2xl bg-hot/15 text-foreground"><Icon size={22} aria-hidden /></span><h3 className="font-display text-lg font-bold">{title}</h3><p className="mt-2 text-sm leading-6 text-muted-foreground">{body}</p></article>; })}</div>
        <figure className="mt-8 overflow-hidden rounded-3xl border border-border bg-card">
          <img src={homeTime.url} alt={lang === "en" ? "A person drinks coffee on a sunlit terrace with a phone face down and a closed notebook on the table." : "Una persona toma café en una terraza soleada, con el celular boca abajo y una libreta cerrada sobre la mesa."} width={1536} height={1024} loading="lazy" decoding="async" className="aspect-[3/2] w-full object-cover" />
          <figcaption className="px-4 py-3 text-xs leading-5 text-muted-foreground">{lang === "en" ? "Your time is not for watching screens. While your reserve works, you decide when to check it." : "Tu tiempo no es para mirar pantallas. Mientras tu reserva trabaja, tú decides cuándo revisarla."}</figcaption>
        </figure>
        <div className="mt-8 grid items-start gap-6 rounded-3xl border border-border bg-card p-5 sm:p-7 lg:grid-cols-[1.2fr_1fr]"><div><Coins size={24} className="mb-3" aria-hidden /><h3 className="font-display text-xl font-bold">{c.source}</h3><p className="mt-3 text-sm leading-6 text-muted-foreground">{c.sourceIntro}</p><p className="mt-3 text-sm leading-6 text-muted-foreground">{c.sourceBody}</p><p className="mt-3 text-xs leading-5 text-muted-foreground">{c.sourceNote}</p></div><div className="min-h-56"><MarketPulse vaults={["btc"]} /></div></div>
      </section>
      <section className="border-t border-border py-10 sm:py-16" aria-labelledby="cb-steps"><p className="text-[10px] font-bold tracking-[0.16em] text-muted-foreground">{c.stepsLabel}</p><h2 id="cb-steps" className="mt-3 font-display text-2xl font-bold sm:text-4xl">{c.stepsTitle}</h2><ol className="mt-6 grid gap-5 sm:grid-cols-3">{c.steps.map(([title, body], i) => <li key={title} className="flex gap-3"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-hot text-sm font-bold text-hot-surface">{i + 1}</span><div><h3 className="font-bold">{title}</h3><p className="mt-2 text-sm leading-6 text-muted-foreground">{body}</p></div></li>)}</ol></section>
      <section className="border-t border-border py-10 sm:py-16" aria-labelledby="cb-faq"><h2 id="cb-faq" className="font-display text-2xl font-bold sm:text-4xl">{c.faqTitle}</h2><div className="mt-5 divide-y divide-border">{c.faqs.map(([q,a]) => <details key={q} className="py-4"><summary className="min-h-11 cursor-pointer content-center text-sm font-bold">{q}</summary><p className="max-w-3xl pb-2 pt-2 text-sm leading-6 text-muted-foreground">{a}</p></details>)}</div></section>
      <section className="mb-10 rounded-[2rem] border border-hot/25 bg-[image:var(--gradient-hot-surface)] px-5 py-8 text-center text-hot-foreground sm:py-12"><h2 className="font-display text-2xl font-bold sm:text-4xl">{c.closeTitle}</h2><p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-hot-muted">{c.closeBody}</p><div className="mt-5">{action}</div></section>
    </main>
    <HomeFooter />
  </div>;
}
