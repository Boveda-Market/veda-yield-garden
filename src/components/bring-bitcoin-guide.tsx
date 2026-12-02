import { useState, type CSSProperties } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Check, Copy, Headset, QrCode, Send } from "lucide-react";
import { SiteNavigation } from "@/components/site-navigation";
import { useI18n } from "@/lib/i18n";
import { EditorialLinks } from "@/components/editorial-links";

const COPY = {
  es: {
    kicker: "Guía rápida con Sofía", title: "Trae tu Bitcoin en 3 pasos", step: (n: number) => `Paso ${n} de 3`,
    answer: <><strong>Sí, pero</strong> por la red correcta: envía cbBTC o dólares digitales (USDC) por la red Solana. Bitcoin enviado por la red Bitcoin no llega aquí y se perdería.</>,
    exit: "¿Y cómo sales? Al cerrar la bóveda recibes dólares y en Coinbase vuelves a cambiarlos por Bitcoin. Mira cómo",
    next: "Siguiente", back: "Atrás", done: "Ir a mi Billetera", other: "¿No tienes Bitcoin? Recarga dólares y la Bóveda Bitcoin lo compra por ti",
    steps: [
      { title: "Copia tu dirección", text: <>En <strong>Billetera</strong>, toca <strong>Recibir</strong> y copia tu dirección con un toque.</>, tip: "Cópiala completa. Nunca la escribas a mano." },
      { title: "Envía desde tu app", text: <>En Coinbase u otra app, toca <strong>Enviar</strong>, pega tu dirección y elige la red <strong>Solana</strong>.</>, tip: "Envía cbBTC o USDC por la red Solana. Bitcoin por la red Bitcoin no llega aquí y se perdería. Prueba primero con poco." },
      { title: "Ponlo a trabajar", text: <>Cuando llegue, ve a <strong>Bóvedas</strong>, abre la <strong>Bóveda Bitcoin</strong> y toca <strong>Depositar</strong>. Una sola confirmación.</>, tip: "Puedes salir cuando quieras: al cerrar, todo vuelve a tu Billetera en dólares." },
    ],
    phone: { wallet: "Billetera", receive: "Recibir", copied: "Copiada", send: "Enviar", network: "Red: Solana", paste: "Pegar dirección", arrived: "Llegó a tu Billetera", vault: "Bóveda Bitcoin", deposit: "Depositar", working: "Trabajando" },
  },
  en: {
    kicker: "Quick guide with Sofía", title: "Bring your Bitcoin in 3 steps", step: (n: number) => `Step ${n} of 3`,
    answer: <><strong>Yes, but</strong> on the right network: send cbBTC or digital dollars (USDC) on the Solana network. Bitcoin sent on the Bitcoin network does not arrive here and would be lost.</>,
    exit: "How do you get out? Closing the vault gives you dollars, and in Coinbase you swap them back to Bitcoin. See how",
    next: "Next", back: "Back", done: "Go to my Wallet", other: "No Bitcoin yet? Add dollars and the Bitcoin Vault buys it for you",
    steps: [
      { title: "Copy your address", text: <>In <strong>Wallet</strong>, tap <strong>Receive</strong> and copy your address in one tap.</>, tip: "Copy it whole. Never type it by hand." },
      { title: "Send from your app", text: <>In Coinbase or another app, tap <strong>Send</strong>, paste your address and choose the <strong>Solana</strong> network.</>, tip: "Send cbBTC or USDC on the Solana network. Bitcoin on the Bitcoin network doesn't arrive here and would be lost. Try a small amount first." },
      { title: "Put it to work", text: <>Once it arrives, go to <strong>Vaults</strong>, open the <strong>Bitcoin Vault</strong> and tap <strong>Deposit</strong>. One confirmation.</>, tip: "You can leave anytime: when you close it, everything returns to your Wallet in dollars." },
    ],
    phone: { wallet: "Wallet", receive: "Receive", copied: "Copied", send: "Send", network: "Network: Solana", paste: "Paste address", arrived: "Arrived in your Wallet", vault: "Bitcoin Vault", deposit: "Deposit", working: "Working" },
  },
} as const;

/** Sofía orb: the lavender headset, never a face. */
function Orb({ className = "", style }: { className?: string; style?: CSSProperties }) {
  return <span aria-hidden style={style} className={`grid h-10 w-10 shrink-0 place-items-center rounded-full bg-sofia-disc text-sofia shadow-sofia ring-2 ring-sofia/40 ${className}`}><Headset className="h-5 w-5" /></span>;
}

/** Stylized phone where Sofía glides to the button and taps it. Pure CSS, loops, stops with reduced motion. */
function Scene({ step, p }: { step: 0 | 1 | 2; p: Record<keyof (typeof COPY)["es"]["phone"], string> }) {
  const motion = "motion-reduce:animate-none";
  return <div aria-hidden className="relative mx-auto h-44 w-40 rounded-[1.5rem] border-4 border-foreground/80 bg-card p-3 shadow-lg">
    <div className="mx-auto mb-2 h-1 w-10 rounded-full bg-foreground/30" />
    {step === 0 ? <>
      <p className="text-[10px] font-semibold text-muted-foreground">{p.wallet}</p>
      <div className="mt-1 flex items-center gap-1 text-sm font-bold"><img src="/tokens/btc.svg" alt="" className="h-4 w-4" />cbBTC</div>
      <div className="relative mt-2 flex items-center justify-center gap-1 rounded-xl bg-primary py-1.5 text-[11px] font-semibold text-primary-foreground">
        <QrCode className="h-3.5 w-3.5" />{p.receive}
        <span className={`absolute inset-0 rounded-xl ring-4 ring-sofia animate-sofia-tap ${motion} motion-reduce:opacity-0`} />
      </div>
      <div className="mt-3 rounded-lg border border-dashed border-border px-2 py-1.5 font-mono text-[9px] text-muted-foreground">Bwkz…qB3o <Copy className="inline h-3 w-3" /></div>
      <div className={`mt-2 flex items-center justify-center gap-1 rounded-full bg-sofia/15 py-1 text-[10px] font-semibold text-sofia-text animate-guide-reveal ${motion}`}><Check className="h-3 w-3" />{p.copied}</div>
    </> : step === 2 ? <>
      <p className="text-[10px] font-semibold text-muted-foreground">{p.vault}</p>
      <div className="mt-2 flex items-center gap-1 text-sm font-bold"><img src="/tokens/btc.svg" alt="" className="h-5 w-5" />{p.vault}</div>
      <div className="relative mt-3 flex items-center justify-center gap-1 rounded-xl bg-primary py-2 text-[11px] font-semibold text-primary-foreground">
        {p.deposit}
        <span className={`absolute inset-0 rounded-xl ring-4 ring-sofia animate-sofia-tap ${motion} motion-reduce:opacity-0`} />
      </div>
      <div className={`mt-3 flex items-center justify-center gap-1 rounded-full bg-sofia/15 py-1 text-[10px] font-semibold text-sofia-text animate-guide-reveal ${motion}`}><Check className="h-3 w-3" />{p.working}</div>
    </> : <>
      <p className="text-[10px] font-semibold text-muted-foreground">Coinbase</p>
      <div className="mt-2 overflow-hidden rounded-lg border border-border px-2 py-1.5 text-[9px]"><span className={`block whitespace-nowrap font-mono animate-guide-type ${motion}`}>Bwkz…qB3o ✓</span></div>
      <div className="mt-2 rounded-lg bg-sofia/15 px-2 py-1 text-center text-[10px] font-semibold text-sofia-text">{p.network}</div>
      <div className="relative mt-3 flex items-center justify-center gap-1 rounded-xl bg-primary py-2 text-[11px] font-semibold text-primary-foreground">
        <Send className="h-3.5 w-3.5" />{p.send}
        <span className={`absolute inset-0 rounded-xl ring-4 ring-sofia animate-sofia-tap ${motion} motion-reduce:opacity-0`} />
        <img src="/tokens/btc.svg" alt="" className={`absolute -top-2 left-1/2 h-5 w-5 -translate-x-1/2 animate-guide-coin ${motion} motion-reduce:opacity-0`} />
      </div>
      <div className={`mt-3 flex items-center justify-center gap-1 text-[10px] font-semibold text-sofia-text animate-guide-reveal ${motion}`}><Check className="h-3 w-3" />{p.arrived}</div>
    </>}
    <Orb className={`absolute -right-5 top-3 animate-sofia-glide ${motion}`} style={{ "--gx": "-46px", "--gy": step === 1 ? "70px" : "44px" } as CSSProperties} />
  </div>;
}

export function BringBitcoinGuide() {
  const { lang } = useI18n();
  const c = lang === "en" ? COPY.en : COPY.es;
  const [step, setStep] = useState<0 | 1 | 2>(0);
  const s = c.steps[step];
  return <main className="mx-auto min-h-screen max-w-md px-4 pb-24 pt-4 text-foreground">
    <SiteNavigation lang={lang} section="guides" onArticle />
    <section className="mt-4 rounded-3xl border border-sofia/30 bg-card p-4 shadow-sm" aria-live="polite">
      <div className="flex items-center gap-2">
        <Orb className="h-8 w-8" />
        <div className="min-w-0"><p className="text-[11px] font-semibold uppercase tracking-wide text-sofia-text">{c.kicker}</p><h1 className="truncate font-display text-xl font-bold leading-tight">{c.title}</h1></div>
      </div>
      <p className="mt-3 text-sm leading-6 text-foreground [&_strong]:text-sofia-text">{c.answer}</p>
      <div className="mt-3 flex items-center gap-2"><span className="text-xs font-semibold text-muted-foreground">{c.step(step + 1)}</span>
        <div className="flex flex-1 gap-1">{[0, 1, 2].map((n) => <span key={n} className={`h-1.5 flex-1 rounded-full ${n <= step ? "bg-sofia" : "bg-muted"}`} />)}</div></div>
      <div className="mt-3"><Scene key={step} step={step} p={c.phone} /></div>
      <h2 className="mt-3 font-display text-lg font-semibold">{s.title}</h2>
      <p className="mt-1 text-sm leading-6 text-muted-foreground [&_strong]:text-foreground">{s.text}</p>
      <div className="mt-3 flex gap-2 rounded-2xl bg-sofia/10 p-3"><Orb className="h-7 w-7" /><p className="min-w-0 text-xs leading-5 text-foreground"><strong className="text-sofia-text">Sofía:</strong> {s.tip}</p></div>
      <div className="mt-3 grid grid-cols-[auto_minmax(0,1fr)] gap-2">
        <button type="button" onClick={() => setStep((step - 1) as 0 | 1)} disabled={step === 0} className="flex items-center gap-1 rounded-xl border border-border px-3 py-2.5 text-sm font-semibold disabled:opacity-40"><ArrowLeft className="h-4 w-4" />{c.back}</button>
        {step < 2
          ? <button type="button" onClick={() => setStep((step + 1) as 1 | 2)} className="flex items-center justify-center gap-1 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground">{c.next}<ArrowRight className="h-4 w-4" /></button>
          : <Link to="/wallet" className="flex items-center justify-center gap-1 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground">{c.done}<ArrowRight className="h-4 w-4" /></Link>}
      </div>
      <Link to={lang === "en" ? "/en/guides/get-bitcoin-back" : "/guias/salir-y-recuperar-bitcoin"} className="mt-3 block rounded-xl bg-sofia/10 px-3 py-2 text-center text-xs font-semibold text-sofia-text underline">{c.exit} →</Link>
      <Link to={lang === "en" ? "/en/guides/add-dollars-with-coinbase" : "/guias/recargar-con-coinbase"} className="mt-3 block text-center text-xs text-primary underline">{c.other}</Link>
    </section>
    <EditorialLinks path="/guias/como-traer-bitcoin" en={lang === "en"} />
  </main>;
}
