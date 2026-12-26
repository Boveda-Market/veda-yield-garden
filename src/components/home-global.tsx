import { OriginHomeLink } from "@/components/origin-home-link";
import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowDown, ArrowRight, Blocks, ChartNoAxesCombined, Code2, Headset, Layers3, MonitorSmartphone, ShieldCheck, Store, Wallet, Workflow } from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";
import { Button } from "@/components/ui/button";
import { HomeFooter } from "@/components/home-footer";
import { ConsultationForm } from "@/components/consultation-form";
import { useI18n } from "@/lib/i18n";
import { isReturning } from "@/lib/preferences";

const COPY = {
  es: {
    label: "BÓVEDA STRATEGIC SOLUTIONS", title: "Infraestructura Web3.", emphasis: "Liquidez con estrategia.", intro: "Conectamos personas y negocios con mercados digitales. Bóvedas inteligentes, predicciones y consultoría para integrar cripto con criterio técnico.", open: "Abrir Bóveda Market", firstReserve: "Crea tu primera reserva Bitcoin con cbBTC", consult: "Consultoría para negocios", explore: "Explora el ecosistema", system: "UN ECOSISTEMA. DISTINTAS SOLUCIONES.", systemTitle: "Del acceso al mercado a la integración en tu negocio.", architecture: "Arquitectura del ecosistema", people: "Personas y negocios", access: "Acceso y autorización", markets: "Mercados públicos", control: "Control del usuario", automation: "Automatización autorizada", execution: "Ejecución verificable", diagramNote: "Bóveda Market es la interfaz. Tu posición opera en mercados públicos.",
    vault: "Bóvedas inteligentes", vaultBody: "Acceso a pools de liquidez y gestión automatizada de posiciones. Una reserva personal con ajustes e interés compuesto autorizados.", vaultLink: "Descubrir Bóveda Bitcoin", predict: "Mercados de predicción", predictBody: "Doble o Nada: predice el precio de Bitcoin, Ethereum o Solana en rondas cortas de Polymarket, sin comprar la moneda.", predictLink: "Descubrir Doble o Nada", pay: "Bóveda Pay", payBody: "Propuesta para comercios: pagos digitales y una Reserva activa de liquidez estratégica vinculada al flujo de ventas.", payStatus: "Integraciones a evaluar por proyecto", payLink: "Evaluar mi negocio",
    servicesLabel: "CONSULTORÍA WEB3 PARA NEGOCIOS", servicesTitle: "Añade cripto a tu negocio. Con un plan, no con improvisación.", servicesBody: "Definimos el caso de uso, los requisitos y los riesgos antes de elegir la tecnología. Una integración debe servir a tu operación, no complicarla.", webLink: "Diseño web para atraer clientes", services: [
      ["Página web y captación de clientes", "Diseño y rediseño de páginas web con mensaje claro, optimización para buscadores y seguimiento de consultas."],
      ["Pagos digitales y stablecoins", "Evaluación de cobros con USDC, flujos QR y conexión con puntos de venta. Alcance según proveedores y disponibilidad."],
      ["Tesorería y liquidez estratégica", "Diseño de reservas, separación del capital operativo y reglas de exposición a mercados digitales."],
      ["Arquitectura Web3 y automatización", "Diseño de billeteras, autorizaciones, integraciones y procesos verificables para tu producto."],
    ], principlesLabel: "CRITERIO TÉCNICO. CONTROL CLARO.", principlesTitle: "La confianza se diseña en cada operación.", principles: [
      ["Autocustodia", "Bóveda Market no custodia tus fondos. Las operaciones y permisos se autorizan desde tu billetera."],
      ["Ejecución verificable", "Operaciones con revisión previa y comprobantes públicos para contrastar lo ocurrido."],
      ["Alcance definido", "Consultoría tecnológica, no asesoría de inversión. No garantizamos rentabilidad ni disponibilidad de terceros."],
    ], contactLabel: "HABLEMOS DE TU PROYECTO", contactTitle: "¿Qué quieres resolver en tu negocio?", contactBody: "Cuéntanos tu objetivo. Evaluaremos cómo encajan los pagos digitales, Web3 o la liquidez estratégica en tu operación.", contactNote: "Solicitudes de consultoría · Bóveda Strategic Solutions", faq: "Antes de empezar", faqs: [
      ["¿Qué es Bóveda Market?", "Es una interfaz tecnológica independiente para acceder a mercados públicos y gestionar posiciones con autorización del usuario. Bóveda Strategic Solutions ofrece la consultoría tecnológica para negocios."],
      ["¿Necesito integrar cripto para usar la app?", "No. Puedes explorar las bóvedas inteligentes y Doble o Nada como persona. La consultoría es un servicio separado para proyectos y negocios."],
      ["¿Bóveda Pay está disponible para cualquier comercio?", "Las integraciones de cobros se evalúan por proyecto. Su disponibilidad depende de los proveedores, requisitos del negocio y alcance acordado. El formulario no activa un servicio de pagos."],
    ],
  },
  en: {
    label: "BÓVEDA STRATEGIC SOLUTIONS", title: "Web3 infrastructure.", emphasis: "Liquidity with a strategy.", intro: "Connecting people and businesses to digital markets. Smart vaults, predictions and consulting to integrate crypto with a sound technical approach.", open: "Open Boveda Market", firstReserve: "Create your first Bitcoin reserve with cbBTC", consult: "Business consulting", explore: "Explore the ecosystem", system: "ONE ECOSYSTEM. DIFFERENT SOLUTIONS.", systemTitle: "From market access to integration in your business.", architecture: "Ecosystem architecture", people: "People and businesses", access: "Access and authorization", markets: "Public markets", control: "User control", automation: "Authorized automation", execution: "Verifiable execution", diagramNote: "Bóveda Market is the interface. Your position operates in public markets.",
    vault: "Smart vaults", vaultBody: "Access to liquidity pools and automated position management. A personal reserve with authorized adjustments and compound interest.", vaultLink: "Discover the Bitcoin Vault", predict: "Prediction markets", predictBody: "Double or Nothing: predict the price of Bitcoin, Ethereum or Solana in short Polymarket rounds, without buying the coin.", predictLink: "Discover Double or Nothing", pay: "Bóveda Pay", payBody: "A proposal for businesses: digital payments and an Active Strategic Liquidity Reserve linked to sales cash flow.", payStatus: "Integrations evaluated per project", payLink: "Evaluate my business",
    servicesLabel: "WEB3 CONSULTING FOR BUSINESSES", servicesTitle: "Add crypto to your business. With a plan, not guesswork.", servicesBody: "We define the use case, requirements and risks before choosing the technology. An integration should support your operations, not complicate them.", webLink: "Web design to attract customers", services: [
      ["Website and customer acquisition", "Website design and redesign with a clear message, search optimization and follow-up on inquiries."],
      ["Digital payments and stablecoins", "Evaluation of USDC payments, QR flows and point-of-sale connections. Scope depends on providers and availability."],
      ["Treasury and strategic liquidity", "Reserve design, separation of operating capital and rules for exposure to digital markets."],
      ["Web3 architecture and automation", "Wallet design, authorizations, integrations and verifiable processes for your product."],
    ], principlesLabel: "TECHNICAL RIGOR. CLEAR CONTROL.", principlesTitle: "Trust is designed into every operation.", principles: [
      ["Self-custody", "Bóveda Market does not custody your funds. Operations and permissions are authorized through your wallet."],
      ["Verifiable execution", "Operations with prior review and public receipts to verify what happened."],
      ["Defined scope", "Technology consulting, not investment advice. We do not guarantee returns or third-party availability."],
    ], contactLabel: "LET’S TALK ABOUT YOUR PROJECT", contactTitle: "What would you like to solve in your business?", contactBody: "Tell us your goal. We will evaluate how digital payments, Web3 or strategic liquidity fit your operations.", contactNote: "Consulting requests · Bóveda Strategic Solutions", faq: "Before you begin", faqs: [
      ["What is Bóveda Market?", "An independent technology interface for accessing public markets and managing positions with user authorization. Bóveda Strategic Solutions provides technology consulting for businesses."],
      ["Do I need to integrate crypto to use the app?", "No. You can explore smart vaults and Double or Nothing as an individual. Consulting is a separate service for businesses and projects."],
      ["Is Bóveda Pay available to every business?", "Payment integrations are evaluated per project. Availability depends on providers, business requirements and the agreed scope. The form does not activate a payment service."],
    ],
  },
} as const;
const serviceIcons = [MonitorSmartphone, Store, ChartNoAxesCombined, Code2];
const principleIcons = [Wallet, ShieldCheck, Layers3];

/** Device-local hint: this browser has signed in before, so the button offers account access instead of a fresh wallet. */
function useReturningVisitor() {
  const [returning, setReturning] = useState(false);
  useEffect(() => { setReturning(isReturning()); }, []);
  return returning;
}

export function GlobalHome() {
  const { lang } = useI18n();
  const c = COPY[lang];
  const returning = useReturningVisitor();
  return <div className="min-h-screen bg-background text-foreground">
    <header className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-5 pb-5 pt-14 sm:px-8 sm:pb-8 sm:pt-16">
      <OriginHomeLink aria-label={lang === "en" ? "Bóveda Market — Home" : "Bóveda Market — Inicio"}><BrandLogo size="sm" /></OriginHomeLink>
      {returning
        ? <Link to={lang === "en" ? "/en/sign-in" : "/acceso"} className="inline-flex min-h-11 items-center gap-2 text-xs font-semibold sm:text-sm">{c.open}<ArrowRight size={16} /></Link>
        : <Link to="/wallet" className="inline-flex min-h-11 items-center gap-2 text-xs font-semibold sm:text-sm">{c.open}<ArrowRight size={16} /></Link>}
    </header>
    <main className="mx-auto max-w-6xl px-5 sm:px-8">
      <section className="grid items-center gap-8 border-y border-border py-8 sm:gap-12 sm:py-14 lg:grid-cols-[1.15fr_1fr]">
        <div><p className="text-[10px] font-semibold tracking-[0.2em] text-muted-foreground sm:text-xs">{c.label}</p>
          <h1 className="mt-5 font-display text-4xl font-semibold leading-[1.12] tracking-tight sm:text-6xl">{c.title}<span className="mt-1 block text-sofia-text">{c.emphasis}</span></h1>
          <p className="mt-5 max-w-xl text-sm leading-7 text-muted-foreground sm:text-lg sm:leading-8">{c.intro}</p>
          <div className="mt-6 grid gap-3 sm:flex sm:flex-wrap"><Button asChild className={returning ? "h-12" : "sofia-fab min-h-12 h-auto whitespace-normal py-3 text-sofia-foreground"}>{returning
            ? <Link to={lang === "en" ? "/en/sign-in" : "/acceso"}>{c.open}<ArrowRight size={16} /></Link>
            : <Link to={lang === "en" ? "/en/coinbase-bitcoin" : "/bitcoin-coinbase"} search={{ firstVault: true }} aria-label={c.firstReserve}><Headset size={20} className="shrink-0" aria-hidden /><span className="min-w-0 text-center leading-5"><span className="block sm:inline">{lang === "en" ? "Create your first" : "Crea tu primera reserva"}</span>{" "}<span className="block sm:inline">{lang === "en" ? "Bitcoin reserve with cbBTC" : "Bitcoin con cbBTC"}</span></span><ArrowRight size={16} className="shrink-0" aria-hidden /></Link>}</Button><Button asChild variant="outline" className="h-12"><a href="#consultoria">{c.consult}<ArrowDown size={16} /></a></Button></div>
        </div>
        <div aria-label={c.architecture} className="rounded-2xl border border-border bg-card p-5 sm:p-7">
          <div className="flex items-center justify-between border-b border-border pb-4"><p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">{c.architecture}</p><Blocks size={20} className="text-primary" /></div>
          <div className="mt-5 flex items-center gap-3 rounded-xl border border-border bg-background p-4"><Wallet size={22} className="text-muted-foreground" /><div><p className="text-sm font-semibold">{c.people}</p><p className="mt-1 text-xs text-muted-foreground">{c.control}</p></div></div>
          <div className="mx-6 h-5 border-l border-dashed border-primary/40" />
          <div className="flex items-center gap-3 rounded-xl border border-primary/30 bg-primary/5 p-4"><Workflow size={22} className="text-primary" /><div><p className="text-sm font-semibold">Bóveda Market</p><p className="mt-1 text-xs text-muted-foreground">{c.access} · {c.automation}</p></div></div>
          <div className="mx-6 h-5 border-l border-dashed border-primary/40" />
          <div className="flex items-center gap-3 rounded-xl border border-border bg-background p-4"><Layers3 size={22} className="text-muted-foreground" /><div><p className="text-sm font-semibold">{c.markets}</p><p className="mt-1 text-xs text-muted-foreground">{c.execution}</p></div></div>
          <p className="mt-5 text-xs leading-5 text-muted-foreground">{c.diagramNote}</p>
        </div>
      </section>
      <section className="py-10 sm:py-16" aria-label={c.explore}><p className="text-[10px] font-semibold tracking-[0.18em] text-primary">{c.system}</p><h2 className="mt-3 max-w-2xl font-display text-2xl font-semibold tracking-tight sm:text-3xl">{c.systemTitle}</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          <article className="flex flex-col rounded-2xl border border-border bg-card p-6"><Layers3 size={24} className="text-primary" /><h3 className="mt-5 text-xl font-semibold">{c.vault}</h3><p className="mb-6 mt-3 text-sm leading-6 text-muted-foreground">{c.vaultBody}</p><Link to={lang === "en" ? "/en/coinbase-bitcoin" : "/bitcoin-coinbase"} className="mt-auto inline-flex min-h-11 items-center justify-between gap-2 text-sm font-semibold">{c.vaultLink}<ArrowRight size={16} /></Link></article>
          <article className="flex flex-col rounded-2xl border border-border bg-card p-6"><ChartNoAxesCombined size={24} className="text-primary" /><h3 className="mt-5 text-xl font-semibold">{c.predict}</h3><p className="mb-6 mt-3 text-sm leading-6 text-muted-foreground">{c.predictBody}</p><Link to={lang === "en" ? "/en/doble-o-nada" : "/doble-o-nada"} className="mt-auto inline-flex min-h-11 items-center justify-between gap-2 text-sm font-semibold">{c.predictLink}<ArrowRight size={16} /></Link></article>
          <article className="flex flex-col rounded-2xl border border-border bg-card p-6"><Store size={24} className="text-primary" /><h3 className="mt-5 text-xl font-semibold">{c.pay}</h3><p className="mt-3 text-sm leading-6 text-muted-foreground">{c.payBody}</p><p className="mb-4 mt-3 text-[11px] text-muted-foreground">{c.payStatus}</p><a href="#consultoria" className="mt-auto inline-flex min-h-11 items-center justify-between gap-2 text-sm font-semibold">{c.payLink}<ArrowRight size={16} /></a></article>
        </div>
      </section>
      <section className="grid gap-8 border-y border-border py-10 sm:py-16 lg:grid-cols-[1fr_1.1fr]"><div><p className="text-[10px] font-semibold tracking-[0.18em] text-primary">{c.servicesLabel}</p><h2 className="mt-3 font-display text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">{c.servicesTitle}</h2><p className="mt-5 text-sm leading-7 text-muted-foreground">{c.servicesBody}</p><Link to={lang === "en" ? "/en/web-consulting" : "/consultoria-web"} className="mt-3 inline-flex min-h-11 items-center gap-2 text-sm font-semibold underline underline-offset-4">{c.webLink}<ArrowRight size={16} /></Link></div><div>{c.services.map(([title, body], index) => { const Icon = serviceIcons[index] ?? Code2; return <div key={title} className="flex gap-4 border-b border-border py-5 first:pt-0 last:border-0 last:pb-0"><Icon size={22} className="mt-1 shrink-0 text-primary" /><div><h3 className="font-semibold">{title}</h3><p className="mt-2 text-sm leading-6 text-muted-foreground">{body}</p></div></div>; })}</div></section>
      <section className="py-10 sm:py-16"><p className="text-[10px] font-semibold tracking-[0.18em] text-primary">{c.principlesLabel}</p><h2 className="mt-3 font-display text-2xl font-semibold sm:text-3xl">{c.principlesTitle}</h2><div className="mt-6 grid gap-6 md:grid-cols-3">{c.principles.map(([title, body], index) => { const Icon = principleIcons[index] ?? ShieldCheck; return <div key={title} className="border-l-2 border-primary/30 pl-5"><Icon size={20} className="text-muted-foreground" /><h3 className="mt-3 font-semibold">{title}</h3><p className="mt-2 text-sm leading-6 text-muted-foreground">{body}</p></div>; })}</div></section>
      <section id="consultoria" className="grid scroll-mt-6 gap-8 border-t border-border py-10 sm:py-16 lg:grid-cols-2"><div><p className="text-[10px] font-semibold tracking-[0.18em] text-primary">{c.contactLabel}</p><h2 className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl">{c.contactTitle}</h2><p className="mt-5 max-w-md text-sm leading-7 text-muted-foreground">{c.contactBody}</p><p className="mt-6 text-xs text-muted-foreground">{c.contactNote}</p><a href="mailto:solutions@bovedamarket.app" className="mt-2 inline-block text-sm underline underline-offset-4">solutions@bovedamarket.app</a></div><ConsultationForm /></section>
      <section className="pb-12"><h2 className="font-display text-2xl font-semibold">{c.faq}</h2><div className="mt-4">{c.faqs.map(([question, answer]) => <details key={question} className="border-b border-border"><summary className="cursor-pointer py-4 text-sm font-semibold">{question}</summary><p className="max-w-3xl pb-5 text-sm leading-7 text-muted-foreground">{answer}</p></details>)}</div></section>
    </main><HomeFooter />
  </div>;
}
