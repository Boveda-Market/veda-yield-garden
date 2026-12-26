import { Link } from "@tanstack/react-router";
import { ArrowRight, Gift, Headset, Heart, MessageCircle, Wallet } from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";
import { OriginHomeLink } from "@/components/origin-home-link";
import { HomeFooter } from "@/components/home-footer";
import { DigitalGiftCard } from "@/components/digital-gift-card";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import giftPhoto from "@/assets/gifts/gift-shared-beginning.webp.asset.json";

const COPY = {
  es: {
    label: "TARJETA DE REGALO DIGITAL PARA BITCOIN", title: "Regala una tarjeta digital.", emphasis: "Un comienzo en Bitcoin.",
    intro: "Dale a alguien especial un comienzo en su propia reserva con Bitcoin de Coinbase (cbBTC). Una tarjeta desde $10, con tu dedicatoria y un enlace para recibirla cuando quiera.",
    price: "Desde $10, más costos de red.", cta: "Regalar una tarjeta", limited: "Disponibilidad limitada: los envíos están en prueba privada. En Invita puedes consultar la opción; todavía no está abierta para todos.",
    how: "Cómo funciona el regalo", benefitTitle: "Más que un detalle. Un propósito compartido.",
    photoAlt: "Dos seres queridos sonríen mientras miran juntos un celular en una mesa de café.",
    photoCaption: "No solo regales algo para hoy. Regala un comienzo con propósito.",
    benefits: [["Tu mensaje lo hace personal", "Añade una dedicatoria para acompañar el comienzo de una reserva propia."], ["Sin prisa para recibirlo", "El regalo no vence. La persona decide cuándo abrir el enlace y reclamarlo."], ["Una reserva, no una compra impulsiva", "Después de recibir los dólares, puede activar su Bóveda Bitcoin con cbBTC y conocer cómo funciona."]],
    stepsTitle: "De tu dedicatoria a su reserva, en tres pasos.",
    steps: [["Preparas la tarjeta", "Eliges el importe y añades tu mensaje. Revisas el costo total antes de autorizar el envío."], ["Compartes el enlace", "Envías la tarjeta por WhatsApp, correo o enlace directo. El dinero espera en dólares digitales."], ["Recibe y activa", "Tu amigo recibe el regalo con su cuenta y después autoriza la apertura de su bóveda. Son acciones separadas."]],
    clarifyTitle: "¿Qué recibe la persona que quieres sorprender?", clarify: "Recibe el importe de tu regalo en dólares digitales. Primero lo reclama con su cuenta; después, si decide continuar, autoriza la apertura de su Bóveda Bitcoin. Esa reserva utiliza cbBTC: una versión digital de Bitcoin respaldada por BTC que custodia Coinbase.",
    waiting: "Hasta que lo reclame, el dinero se mantiene separado bajo custodia temporal: todavía no está en su billetera ni genera intereses. La reserva no se abre automáticamente. Solo después de activarla puede generar intereses variables, según la actividad del mercado.",
    giftScope: "No estás enviando Bitcoin directamente por la red Bitcoin. Tampoco es una tarjeta bancaria ni un saldo para gastar en comercios: es un regalo para comenzar una reserva en Bóveda Market.",
    bitcoin: "Conocer Bitcoin de Coinbase", faq: "Preguntas sobre regalar Bitcoin",
    faqs: [["¿Puedo cancelar una tarjeta de regalo?", "Sí, antes de que la persona la reclame. Después del reclamo no puedes cancelarla. La devolución requiere confirmar la operación."], ["¿La tarjeta tiene vencimiento?", "No tiene vencimiento. El destinatario decide cuándo reclamarla; el remitente puede cancelarla mientras no esté reclamada."], ["¿El regalo genera intereses mientras espera?", "No. El dinero espera en dólares digitales. Una vez abierta la bóveda, sus intereses son variables y dependen de la actividad del mercado."], ["¿Ya puedo enviar una tarjeta?", "Los envíos siguen en prueba privada. La página explica el concepto; no habilita el envío para todas las cuentas."]],
    related: "Descubre la experiencia de regalar una bóveda", all: "Ver todas las soluciones", end: "Un mensaje tuyo. Un comienzo propio.", endBody: "Conoce la tarjeta y cómo tu ser querido puede convertir el regalo en una reserva con propósito.",
  },
  en: {
    label: "DIGITAL GIFT CARD FOR A BITCOIN RESERVE", title: "Give a digital gift card.", emphasis: "A beginning in Bitcoin.",
    intro: "Give someone special a beginning in their own Coinbase Bitcoin (cbBTC) reserve. A card from $10, with your personal message and a link they can redeem when they choose.",
    price: "From $10, plus network costs.", cta: "Give a gift card", limited: "Limited availability: sending is in private testing. Visit Invite to explore the option; it is not yet available to everyone.",
    how: "How the gift works", benefitTitle: "More than a gesture. A shared purpose.",
    photoAlt: "Two loved ones smile while looking at a phone together at a café table.",
    photoCaption: "Give more than something for today. Give a beginning with purpose.",
    benefits: [["Your message makes it personal", "Add a dedication to mark the beginning of a reserve of their own."], ["No rush to receive it", "The gift does not expire. They choose when to open the link and claim it."], ["A reserve, not an impulse purchase", "After receiving the digital dollars, they can activate their cbBTC Bitcoin vault and learn how it works."]],
    stepsTitle: "From your message to their reserve, in three steps.",
    steps: [["Prepare the card", "Choose the amount and add your message. Review the total cost before authorizing the transfer."], ["Share the link", "Send the card by WhatsApp, email or direct link. The gift waits in digital dollars."], ["Receive and activate", "Your friend receives the gift with their account, then authorizes opening their vault. These are separate actions."]],
    clarifyTitle: "What does your loved one receive?", clarify: "They receive the value of your gift in digital dollars. First, they claim it with their account; then, if they choose to continue, they authorize opening their Bitcoin vault. That reserve uses cbBTC: a digital version of Bitcoin backed by BTC held by Coinbase.",
    waiting: "Until they claim it, the money is held separately in temporary custody: it is not yet in their wallet and earns no interest. The reserve does not open automatically. Only after activation can it earn variable interest, depending on market activity.",
    giftScope: "You are not sending Bitcoin directly over the Bitcoin network. This is not a bank card or a balance for shopping either: it is a gift to begin a reserve in Bóveda Market.",
    bitcoin: "Explore Coinbase Bitcoin", faq: "Questions about gifting Bitcoin",
    faqs: [["Can I cancel a gift card?", "Yes, before the recipient claims it. You cannot cancel it after it is claimed. A refund requires confirmation of the transaction."], ["Does the card expire?", "It does not expire. The recipient chooses when to claim it; the sender may cancel while it remains unclaimed."], ["Does the gift earn interest while waiting?", "No. It waits in digital dollars. Once the vault opens, interest is variable and depends on market activity."], ["Can I send a card now?", "Sending remains in private testing. This page explains the concept; it does not enable sending for every account."]],
    related: "Discover the experience of gifting a vault", all: "Explore all solutions", end: "Your message. Their own beginning.", endBody: "Explore the card and how your loved one can turn a gift into a purposeful reserve.",
  },
} as const;

export function GiftHome() {
  const { lang, setLang } = useI18n();
  const c = COPY[lang], en = lang === "en";
  const action = <Button asChild className="sofia-fab min-h-12 h-auto whitespace-normal px-5 py-3 text-sofia-foreground"><Link to="/invita"><Headset size={20} className="shrink-0" aria-hidden />{c.cta}<ArrowRight size={16} className="shrink-0" aria-hidden /></Link></Button>;
  const icons = [Heart, MessageCircle, Wallet];
  return <div className="vault-btc min-h-screen bg-background text-foreground">
    <header className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 pb-5 pt-14 sm:px-8 sm:pt-16"><OriginHomeLink aria-label="Bóveda Market"><BrandLogo size="sm" /></OriginHomeLink><Link to={en ? "/regala-bitcoin" : "/en/gift-bitcoin"} onClick={() => setLang(en ? "es" : "en")} className="inline-flex min-h-11 items-center text-sm underline underline-offset-4">{en ? "Español" : "English"}</Link></header>
    <main className="mx-auto max-w-6xl px-5 sm:px-8">
      <section className="grid items-center gap-7 pb-10 pt-3 sm:py-12 lg:grid-cols-2"><div><p className="flex items-center gap-2 text-[10px] font-bold tracking-widest text-muted-foreground"><Gift size={22} className="shrink-0 text-primary" aria-hidden />{c.label}</p><h1 className="mt-4 font-display text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-6xl">{c.title}<span className="mt-2 block text-sofia-text">{c.emphasis}</span></h1><p className="mt-5 max-w-xl text-base leading-7 text-muted-foreground">{c.intro}</p><p className="mt-4 text-xs font-semibold">{c.price}</p><div className="mt-3 grid sm:block">{action}</div><p className="mt-3 max-w-xl text-xs leading-5 text-muted-foreground">{c.limited}</p><a href="#como-funciona" className="mt-2 inline-flex min-h-11 items-center text-sm underline underline-offset-4">{c.how}</a></div><div className="mx-auto w-full max-w-md"><DigitalGiftCard illustration amount="$10.00" vaultId="btc" message={en ? "For your next beginning." : "Para tu próximo comienzo."} /></div></section>
      <section className="border-t border-border py-10 sm:py-14"><h2 className="font-display text-3xl font-bold">{c.benefitTitle}</h2><div className="mt-6 grid gap-4 md:grid-cols-3">{c.benefits.map(([title,body],i)=>{const Icon=icons[i]??Gift;return <article key={title} className="rounded-2xl border border-border bg-card p-5"><Icon size={24} className="text-primary" aria-hidden /><h3 className="mt-3 text-lg font-semibold">{title}</h3><p className="mt-2 text-sm leading-6 text-muted-foreground">{body}</p></article>;})}</div></section>
      <figure className="mx-auto mb-10 max-w-3xl sm:mb-14">
        <img src={giftPhoto.url} alt={c.photoAlt} width={1200} height={800} loading="lazy" decoding="async" className="aspect-[3/2] w-full rounded-3xl object-cover" />
        <figcaption className="mt-3 px-1 text-sm leading-6 text-muted-foreground">{c.photoCaption}</figcaption>
      </figure>
      <section id="como-funciona" className="scroll-mt-6 border-t border-border py-10 sm:py-14"><h2 className="font-display text-3xl font-bold">{c.stepsTitle}</h2><ol className="mt-6 grid gap-5 md:grid-cols-3">{c.steps.map(([title,body],i)=><li key={title} className="flex gap-3"><span className="grid size-9 shrink-0 place-items-center rounded-full bg-primary font-bold text-primary-foreground">{i+1}</span><div><h3 className="font-semibold">{title}</h3><p className="mt-2 text-sm leading-6 text-muted-foreground">{body}</p></div></li>)}</ol></section>
      <section className="rounded-3xl border border-border bg-card p-5 sm:p-8"><h2 className="font-display text-2xl font-bold">{c.clarifyTitle}</h2><p className="mt-3 text-sm leading-7 text-muted-foreground">{c.clarify}</p><p className="mt-3 text-sm leading-7 text-muted-foreground">{c.waiting}</p><p className="mt-3 text-sm leading-7 text-muted-foreground">{c.giftScope}</p><Link to={en ? "/en/coinbase-bitcoin" : "/bitcoin-coinbase"} search={{firstVault:true}} className="mt-3 inline-flex min-h-11 items-center gap-2 font-semibold text-sofia-text">{c.bitcoin}<ArrowRight size={16} /></Link></section>
      <section className="py-10 sm:py-14"><h2 className="font-display text-2xl font-bold">{c.faq}</h2>{c.faqs.map(([q,a])=><details key={q} className="border-b border-border"><summary className="cursor-pointer py-4 text-sm font-semibold">{q}</summary><p className="pb-5 text-sm leading-7 text-muted-foreground">{a}</p></details>)}</section>
      <section className="rounded-3xl border border-border bg-card p-6 text-center sm:p-9"><h2 className="font-display text-3xl font-bold">{c.end}</h2><p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-muted-foreground">{c.endBody}</p><div className="mt-5">{action}</div><p className="mt-3 text-xs leading-5 text-muted-foreground">{c.limited}</p></section>
      <nav className="flex flex-col gap-2 py-6 text-sm"><Link to={en ? "/en/blog/gift-a-vault-bitcoin-experience" : "/blog/regalar-una-boveda-experiencia-bitcoin"} className="inline-flex min-h-11 items-center underline underline-offset-4">{c.related}</Link><Link to={en ? "/en" : "/"} className="inline-flex min-h-11 items-center underline underline-offset-4">{c.all}</Link></nav>
    </main><HomeFooter />
  </div>;
}
