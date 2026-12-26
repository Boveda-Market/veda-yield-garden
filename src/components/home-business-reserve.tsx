import { OriginHomeLink } from "@/components/origin-home-link";
import { Link } from "@tanstack/react-router";
import { ArrowRight, CircleCheck, Headset, KeyRound, PiggyBank, Umbrella, Wallet } from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";
import { HomeFooter } from "@/components/home-footer";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import parachutePlanning from "@/assets/reserve/parachute-planning.webp.asset.json";
import reservePlanning from "@/assets/reserve/alcancia-reserve-planning.webp.asset.json";

export type ReservePage = "parachute" | "piggy";
const COMMON = {
  es: {
    bitcoin: "Explorar Bitcoin de Coinbase", open: "Abrir Bóveda Market", consult: "Evaluar mi reserva", notice: "Aviso importante",
    opening: "Una reserva en dólares digitales (USDC) o activos digitales complementa tu flujo de caja; no sustituye una estrategia financiera, no evita pérdidas ni garantiza resultados. Es un colchón separado fuera de la banca tradicional cuyo control y seguridad dependen de resguardar y no compartir tus llaves privadas.",
    transparency: "Transparencia ante todo",
    closing: "Bóveda Market no custodia tus fondos. Bóveda Strategic Solutions ofrece consultoría tecnológica, no asesoría financiera, legal o fiscal. Una reserva digital no es una cuenta de ahorro bancaria ni tiene seguro de depósitos. USDC y otros activos digitales tienen riesgos de mercado, de emisor y de operación, incluidas restricciones del emisor. Guarda tus llaves privadas fuera de línea y nunca las compartas: esto es esencial, pero no elimina fallos tecnológicos, estafas ni otros riesgos. Evalúa cada decisión según la realidad de tu negocio.",
    diagram: "DOS PROPÓSITOS. DOS ESPACIOS.", operating: "Dinero de operación", operatingBody: "Nómina · proveedores · gastos diarios", reserve: "Reserva estratégica", reserveBody: "Objetivo propio · reglas claras · tu autorización", diagramNote: "Esquema conceptual. No representa una cuenta ni una distribución recomendada.",
    separation: "Separa primero. Decide después.", separationBody: "Una reserva tiene una función distinta a la caja diaria. Define qué dinero debe seguir disponible para operar y qué parte puedes apartar con un objetivo propio.",
    dollars: "Dólares digitales, explicados", dollarsBody: "USDC es un activo digital diseñado para seguir el valor del dólar. Mantener una reserva en USDC y participar en una bóveda inteligente son decisiones distintas: una posición de mercado añade exposición y condiciones de salida. No presupuestes intereses para pagar tus gastos diarios.",
    stepsLabel: "UN PLAN ANTES DE LA TECNOLOGÍA", stepsTitle: "Tres decisiones para empezar con criterio.",
    steps: [["Define el propósito", "Identifica gastos, plazos y situaciones para las que quieres apartar una reserva."], ["Separa la operación", "Determina qué capital necesitas disponible y establece tus propias reglas de aportación y uso."], ["Diseña el acceso", "Evalúa activos, proveedores, permisos y un respaldo de llaves que puedas conservar de forma segura."]],
    ctaTitle: "Dale un propósito a tu reserva.", ctaBody: "Cuéntanos cómo funciona tu negocio. Evaluaremos la arquitectura tecnológica de tu tesorería, el acceso y la separación de fondos antes de proponer una integración.",
    scope: "Consultoría tecnológica · alcance acordado por proyecto", faq: "Preguntas antes de empezar", related: "Otra forma de entender tu reserva", learn: "Entender USDC", keys: "Entender la autocustodia", home: "Ver la portada global",
  },
  en: {
    bitcoin: "Explore Coinbase Bitcoin", open: "Open Boveda Market", consult: "Evaluate my reserve", notice: "Important notice",
    opening: "A reserve in digital dollars (USDC) or digital assets complements your cash flow; it does not replace a financial strategy, prevent losses or guarantee results. It is a separate cushion outside traditional banking whose control and security depend on keeping your private keys safe and never sharing them.",
    transparency: "Transparency first",
    closing: "Bóveda Market does not custody your funds. Bóveda Strategic Solutions provides technology consulting, not financial, legal or tax advice. A digital reserve is not a bank savings account and has no deposit insurance. USDC and other digital assets carry market, issuer and operational risks, including issuer restrictions. Keep your private keys offline and never share them: this is essential, but does not eliminate technology failures, scams or other risks. Evaluate every decision against the reality of your business.",
    diagram: "TWO PURPOSES. TWO SPACES.", operating: "Operating funds", operatingBody: "Payroll · suppliers · daily expenses", reserve: "Strategic reserve", reserveBody: "Its own purpose · clear rules · your authorization", diagramNote: "Conceptual diagram. Not an account or a recommended allocation.",
    separation: "Separate first. Decide next.", separationBody: "A reserve serves a different purpose from your daily cash. Define which funds must remain available for operations and which you can set aside for a specific goal.",
    dollars: "Digital dollars, explained", dollarsBody: "USDC is a digital asset designed to track the dollar. Holding a USDC reserve and entering a smart vault are different decisions: a market position adds exposure and exit conditions. Do not budget interest income to pay your daily expenses.",
    stepsLabel: "A PLAN BEFORE THE TECHNOLOGY", stepsTitle: "Three decisions for a thoughtful start.",
    steps: [["Define the purpose", "Identify the expenses, timeframes and situations you want a reserve for."], ["Separate operations", "Determine the capital you need available and set your own rules for contributions and use."], ["Design access", "Evaluate assets, providers, permissions and a key backup you can keep securely."]],
    ctaTitle: "Give your reserve a purpose.", ctaBody: "Tell us how your business operates. We will evaluate your treasury’s technical architecture, access and separation of funds before proposing an integration.",
    scope: "Technology consulting · scope agreed per project", faq: "Questions before you begin", related: "Another way to understand your reserve", learn: "Understand USDC", keys: "Understand self-custody", home: "Explore the global homepage",
  },
} as const;

const PIGGY_CARD = {
  es: {
    diagram: "TU RESERVA EN cbBTC", operating: "Gastos del día", operatingBody: "Nómina · proveedores · compromisos inmediatos",
    reserve: "La disciplina de un 401(k). Tu propia reserva.", reserveBody: "Bitcoin de Coinbase en una reserva aparte. Aportas a tu ritmo, con piloto automático y movimientos que tú autorizas.",
    diagramNote: "El 401(k) es solo una analogía de ahorro: esta bóveda no es un plan de retiro ni ofrece sus beneficios fiscales.",
    highlights: ["Intereses que se reinvierten en tu bóveda.", "Ajustes automáticos, sin vigilar gráficas.", "Una reserva separada de tus gastos diarios."],
    ctaTitle: "Convierte tu reserva en un hábito inteligente.", ctaBody: "Separa lo que usas hoy de lo que apartas para mañana. Conoce cómo una bóveda con cbBTC reinvierte sus intereses y realiza los ajustes que autorizas.",
    scope: "Bitcoin de Coinbase · Interés compuesto · Piloto automático",
  },
  en: {
    diagram: "YOUR cbBTC RESERVE", operating: "Daily expenses", operatingBody: "Payroll · suppliers · immediate commitments",
    reserve: "The discipline of a 401(k). Your own reserve.", reserveBody: "Coinbase Bitcoin in a separate reserve. Contribute at your pace, with Autopilot and movements you authorize.",
    diagramNote: "The 401(k) is only a savings analogy: this vault is not a retirement plan and does not offer its tax benefits.",
    highlights: ["Interest reinvested in your vault.", "Automatic adjustments, without watching charts.", "A reserve separate from daily expenses."],
    ctaTitle: "Turn your reserve into a thoughtful habit.", ctaBody: "Separate what you use today from what you set aside for tomorrow. Discover how a cbBTC vault reinvests its interest and makes the adjustments you authorize.",
    scope: "Coinbase Bitcoin · Compound interest · Autopilot",
  },
} as const;
const PARACHUTE_CARD = {
  es: {
    reserve: "Un colchón para decidir con más perspectiva.", reserveBody: "Aparta una reserva con un propósito propio, sin confundirla con el dinero que tu negocio necesita para operar.",
    highlights: ["Planifica antes de que llegue el imprevisto.", "Mantén visibles tus prioridades de operación.", "Define cuándo aportar y cuándo usar tu reserva."],
    ctaTitle: "Empieza a construir tu margen de maniobra.", ctaBody: "Conoce una reserva con Bitcoin de Coinbase (cbBTC), con reinversión de intereses y ajustes que tú autorizas. Evalúa si una posición de mercado encaja con el propósito y los plazos de tu negocio.",
    scope: "Bitcoin de Coinbase · Reserva separada · Tu autorización",
  },
  en: {
    reserve: "A cushion for more considered decisions.", reserveBody: "Set aside a reserve with its own purpose, separate from the money your business needs to operate.",
    highlights: ["Plan before the unexpected arrives.", "Keep your operating priorities in view.", "Define when to contribute and when to use your reserve."],
    ctaTitle: "Start building room to maneuver.", ctaBody: "Explore a Coinbase Bitcoin (cbBTC) reserve, with interest reinvestment and adjustments you authorize. Evaluate whether a market position fits your business’s purpose and timeframes.",
    scope: "Coinbase Bitcoin · Separate reserve · Your authorization",
  },
} as const;
const PAGES = {
  parachute: {
    es: {
      label: "TESORERÍA ESTRATÉGICA PARA NEGOCIOS", title: "Tu negocio necesita", emphasis: "aire para decidir.",
      intro: "Cuando suben los costos, subir precios o recortar calidad no son las únicas decisiones que quieres tener sobre la mesa. Diseña un paracaídas financiero: una reserva separada para planificar con más perspectiva.",
      benefitLabel: "MENOS IMPROVISACIÓN. MÁS PERSPECTIVA.", benefitTitle: "Un colchón con propósito, no otra cuenta sin rumbo.",
      benefits: [["Perspectiva para el dueño", "Distingue la presión de hoy de las decisiones que marcan el futuro de tu negocio."], ["Prioridades más claras", "Planifica tus compromisos sin confundir el dinero de reserva con la caja del día."], ["Control sobre el acceso", "Define quién autoriza cada movimiento y cómo se conserva el respaldo de las llaves."]],
      faqs: [["¿Qué es un paracaídas financiero para un negocio?", "Es una forma de describir una reserva estratégica separada del dinero operativo. Su objetivo es apoyar la planificación ante imprevistos, no prometer que el negocio evitará una quiebra."], ["¿Esta reserva sustituye mi flujo de caja?", "No. El flujo de caja sostiene tus obligaciones diarias. La reserva lo complementa y debe tener un propósito, plazos y reglas de uso propios."], ["¿Cuánto debería apartar mi negocio?", "No existe una cifra universal. Depende de gastos, compromisos, plazos y liquidez necesaria. La consultoría evalúa la implementación tecnológica; las decisiones financieras corresponden al negocio y sus asesores."]],
    },
    en: {
      label: "STRATEGIC TREASURY FOR BUSINESSES", title: "Your business needs", emphasis: "room to decide.",
      intro: "When costs rise, raising prices or cutting quality are not the only choices you want on the table. Design a financial parachute: a separate reserve that supports a more considered plan.",
      benefitLabel: "LESS GUESSWORK. MORE PERSPECTIVE.", benefitTitle: "A cushion with a purpose, not another aimless account.",
      benefits: [["Perspective for the owner", "Distinguish today’s pressure from decisions that shape the future of your business."], ["Clearer priorities", "Plan your commitments without confusing reserve funds with daily cash."], ["Control over access", "Define who authorizes each movement and how private-key backups are kept."]],
      faqs: [["What is a business emergency fund or financial parachute?", "A way to describe a strategic reserve separate from operating funds. Its purpose is to support planning for unexpected events, not promise to prevent business failure."], ["Does this reserve replace my cash flow?", "No. Cash flow supports your daily obligations. A reserve complements it and needs its own purpose, timeframes and rules for use."], ["How much should my business set aside?", "There is no universal amount. It depends on expenses, commitments, timeframes and liquidity needs. Consulting evaluates the technology implementation; financial decisions remain with the business and its advisers."]],
    },
  },
  piggy: {
    es: {
      label: "ALCANCÍA DIGITAL EN AUTOCUSTODIA", title: "Tu alcancía digital.", emphasis: "Tu propósito. Tus llaves.",
      intro: "Dale un lugar propio al dinero que quieres apartar. Una reserva en dólares digitales, fuera de una cuenta bancaria tradicional, con acceso autorizado desde tu billetera y un objetivo que tú defines.",
      benefitLabel: "APARTAR CON INTENCIÓN", benefitTitle: "La idea de una alcancía. Con reglas propias.",
      benefits: [["Un objetivo visible", "Separa el dinero destinado a un proyecto, un plazo o una reserva de tu gasto cotidiano."], ["Aportaciones con criterio", "Establece una rutina que encaje con tus ingresos y compromisos, sin una cifra impuesta."], ["Tus llaves, tu responsabilidad", "Conserva un respaldo privado y define con cuidado qué permisos autorizas."]],
      faqs: [["¿Qué es una alcancía digital en USDC?", "Una forma de organizar una reserva en un activo digital diseñado para seguir el dólar. La alcancía es una metáfora: no es una cuenta de ahorro bancaria ni una promesa de intereses."], ["¿Quién controla los movimientos?", "En autocustodia, el acceso depende de tus llaves y los permisos que autorices. Bóveda Market es una interfaz, no un custodio. Esto no elimina restricciones de emisores ni otros riesgos tecnológicos."], ["¿Necesito una bóveda inteligente para apartar dólares?", "No. Mantener USDC y abrir una posición en un mercado son decisiones distintas. Evalúa cada una según el propósito de tu reserva; no confundas dinero disponible con una posición invertida."]],
    },
    en: {
      label: "A SELF-CUSTODY DIGITAL PIGGY BANK", title: "Your digital piggy bank.", emphasis: "Your purpose. Your keys.",
      intro: "Give the money you want to set aside its own place. A digital-dollar reserve outside a traditional bank account, with access authorized through your wallet and a purpose you define.",
      benefitLabel: "SET ASIDE WITH INTENTION", benefitTitle: "The idea of a piggy bank. With your own rules.",
      benefits: [["A visible goal", "Separate money for a project, timeframe or reserve from everyday spending."], ["Thoughtful contributions", "Set a routine that fits your income and commitments, without an imposed amount."], ["Your keys, your responsibility", "Keep a private backup and carefully define the permissions you authorize."]],
      faqs: [["What is a digital piggy bank in USDC?", "A way to organize a reserve in a digital asset designed to track the dollar. The piggy bank is a metaphor: it is not a bank savings account or a promise of interest."], ["Who controls movements?", "In self-custody, access depends on your keys and the permissions you authorize. Bóveda Market is an interface, not a custodian. This does not eliminate issuer restrictions or other technology risks."], ["Do I need a smart vault to set aside dollars?", "No. Holding USDC and opening a market position are different decisions. Evaluate each against your reserve’s purpose; do not confuse available funds with an invested position."]],
    },
  },
} as const;

export function BusinessReserveHome({ page }: { page: ReservePage }) {
  const { lang, setLang } = useI18n();
  const c = { ...COMMON[lang], ...(page === "piggy" ? PIGGY_CARD[lang] : PARACHUTE_CARD[lang]) };
  const p = PAGES[page][lang];
  const highlights = page === "piggy" ? PIGGY_CARD[lang].highlights : PARACHUTE_CARD[lang].highlights;
  const Icon = page === "parachute" ? Umbrella : PiggyBank;
  const en = lang === "en";
  const bitcoinPath = en ? "/en/coinbase-bitcoin" : "/bitcoin-coinbase";
  const otherPath = page === "parachute" ? (en ? "/paracaidas-financiero" : "/en/financial-parachute") : (en ? "/alcancia-digital" : "/en/digital-piggy-bank");
  return <div className="reserve-sales min-h-screen bg-background text-foreground">
    <header className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 pb-5 pt-14 sm:px-8 sm:pb-8 sm:pt-16">
      <OriginHomeLink aria-label={en ? "Bóveda Market — Home" : "Bóveda Market — Inicio"}><BrandLogo size="sm" /></OriginHomeLink>
      <Link to={otherPath} onClick={() => setLang(en ? "es" : "en")} className="inline-flex min-h-11 items-center text-sm underline underline-offset-4">{en ? "Español" : "English"}</Link>
    </header>
    <main className="mx-auto max-w-6xl px-5 sm:px-8">
      <section className="grid items-center gap-8 pb-10 pt-3 sm:gap-12 sm:py-12 lg:grid-cols-[1.15fr_1fr]">
        <div>
          <p className="mb-4 flex items-center gap-2 text-[10px] font-bold tracking-[0.14em] text-muted-foreground"><Icon size={22} className="shrink-0 text-primary" aria-hidden />{p.label}</p>
          <h1 className="font-display text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-6xl">{p.title}<span className="mt-2 block text-sofia-text">{p.emphasis}</span></h1>
          <p className="mt-5 max-w-xl text-base leading-7 text-muted-foreground">{p.intro}</p>
          <div className="mt-5 grid gap-3 sm:flex sm:flex-wrap"><Button asChild className="h-12"><Link to={en ? "/en" : "/"} hash="consultoria">{c.consult}<ArrowRight size={16} /></Link></Button></div>
          <aside aria-label={c.notice} className="mt-5 border-l-2 border-border pl-3 text-xs leading-5 text-muted-foreground"><p className="font-semibold text-foreground">{c.notice}</p><p className="mt-1">{c.opening}</p></aside>
        </div>
        <Link to={bitcoinPath} search={{ firstVault: true }} aria-label={c.bitcoin} className="block self-center rounded-[2rem] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring">
        <figure className="reserve-panel rounded-[2rem] border border-border p-5 sm:p-8">
          <div className="flex items-center justify-between gap-4 border-b border-border pb-4"><p className="text-[10px] font-semibold tracking-[0.16em] text-muted-foreground">{c.diagram}</p><Icon size={28} className="shrink-0 text-primary" aria-hidden /></div>
          <div className="mt-6 rounded-2xl border border-border bg-card/60 p-5"><Wallet size={22} className="text-muted-foreground" aria-hidden /><h2 className="mt-3 text-lg font-semibold">{c.operating}</h2><p className="mt-2 text-xs leading-5 text-muted-foreground">{c.operatingBody}</p></div>
          <div className="mx-6 my-5 border-t border-dashed border-border" />
          <div className="rounded-2xl border border-primary/40 bg-primary/10 p-5"><Icon size={28} className="text-primary" aria-hidden /><h2 className="mt-3 text-lg font-semibold">{c.reserve}</h2><p className="mt-2 text-xs leading-5 text-muted-foreground">{c.reserveBody}</p></div>
          {<ul className="mt-5 space-y-2">{highlights.map((item) => <li key={item} className="flex items-start gap-2 text-sm leading-5"><CircleCheck size={16} className="mt-0.5 shrink-0 text-primary" aria-hidden />{item}</li>)}</ul>}
          <figcaption className="mt-5 text-xs leading-5 text-muted-foreground">{c.diagramNote}</figcaption>
        <span className="sofia-fab mt-4 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-md px-3 py-3 text-sm font-semibold text-sofia-foreground"><Headset size={20} className="shrink-0" aria-hidden />{c.bitcoin}<ArrowRight size={16} className="shrink-0" /></span>
        </figure>
        </Link>
      </section>
      <section className="border-t border-border py-10 sm:py-16"><p className="text-[10px] font-semibold tracking-[0.18em] text-primary">{p.benefitLabel}</p><h2 className="mt-3 max-w-2xl font-display text-3xl font-bold tracking-tight sm:text-4xl">{p.benefitTitle}</h2><div className="mt-7 grid gap-6 md:grid-cols-3">{p.benefits.map(([title, body], i) => <article key={title} className={`rounded-2xl border p-5 ${i === 2 ? "border-primary/35 bg-primary/5" : "border-border bg-card"}`}><span className="grid h-11 w-11 place-items-center rounded-2xl bg-primary/10 text-primary"><CircleCheck size={22} aria-hidden /></span><h3 className="mt-3 text-lg font-semibold">{title}</h3><p className="mt-3 text-sm leading-6 text-muted-foreground">{body}</p></article>)}</div></section>
      <section className="grid gap-7 border-y border-border py-10 sm:py-14 md:grid-cols-2">
        {<figure className="self-center overflow-hidden rounded-3xl border border-border bg-card">
          <img src={page === "piggy" ? reservePlanning.url : parachutePlanning.url} alt={page === "parachute" ? (en ? "A business owner calmly reviewing a notebook at his shop, with a closed laptop and coffee." : "Un dueño de negocio revisa con calma un cuaderno en su local, junto a una computadora cerrada y un café.") : en ? "A business owner planning at her shop desk, with a notebook and a separate document box." : "Una dueña de negocio planifica en su local, con un cuaderno y una caja de documentos aparte."} width={1200} height={800} loading="lazy" decoding="async" className="aspect-[3/2] w-full object-cover" />
          <figcaption className="px-4 py-3 text-xs leading-5 text-muted-foreground">{page === "parachute" ? (en ? "Plan your reserve before you need it. Keep operating funds separate and define what each contribution is for." : "Planifica tu reserva antes de necesitarla. Separa el dinero de operación y define para qué sirve cada aportación.") : en ? "Give your reserve a clear purpose. Keep daily expenses separate and contribute at a pace your business can sustain." : "Dale un propósito a tu reserva. Separa los gastos del día y aporta a un ritmo que tu negocio pueda sostener."}</figcaption>
        </figure>}
        <div className="grid content-center gap-7">
          <div><h2 className="font-display text-2xl font-bold">{c.separation}</h2><p className="mt-4 text-sm leading-7 text-muted-foreground">{c.separationBody}</p></div>
          <div><h2 className="font-display text-2xl font-bold">{c.dollars}</h2><p className="mt-4 text-sm leading-7 text-muted-foreground">{c.dollarsBody}</p><Link to={en ? "/en/guides/what-is-usdc" : "/guias/que-es-usdc"} className="mt-3 inline-flex min-h-11 items-center gap-2 text-sm font-semibold underline underline-offset-4">{c.learn}<ArrowRight size={16} /></Link></div>
        </div>
      </section>
      <section className="border-t border-border py-10 sm:py-16"><p className="text-[10px] font-semibold tracking-[0.18em] text-primary">{c.stepsLabel}</p><h2 className="mt-3 font-display text-3xl font-bold tracking-tight">{c.stepsTitle}</h2><ol className="mt-7 grid gap-6 md:grid-cols-3">{c.steps.map(([title, body], i) => <li key={title} className="flex gap-3"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary text-sm font-bold text-primary-foreground">{i + 1}</span><div><h3 className="text-lg font-semibold">{title}</h3><p className="mt-2 text-sm leading-6 text-muted-foreground">{body}</p></div></li>)}</ol></section>
      <section className="reserve-panel rounded-[2rem] border border-border px-5 py-8 text-center sm:px-9 sm:py-12"><h2 className="font-display text-3xl font-bold tracking-tight">{c.ctaTitle}</h2><p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-muted-foreground">{c.ctaBody}</p><Button asChild className="sofia-fab mt-5 h-12 w-full text-sofia-foreground sm:w-auto sm:min-w-64"><Link to={bitcoinPath} search={{ firstVault: true }}><Headset size={20} className="shrink-0" aria-hidden />{c.bitcoin}<ArrowRight size={16} /></Link></Button><p className="mt-3 text-xs text-muted-foreground">{c.scope}</p></section>
      <section className="py-10 sm:py-14"><h2 className="font-display text-2xl font-bold">{c.faq}</h2><div className="mt-4">{p.faqs.map(([question, answer]) => <details key={question} className="border-b border-border"><summary className="cursor-pointer py-4 text-sm font-semibold">{question}</summary><p className="max-w-3xl pb-5 text-sm leading-7 text-muted-foreground">{answer}</p></details>)}</div></section>
      <nav aria-label={c.related} className="flex flex-col gap-1 border-t border-border py-5 sm:flex-row sm:flex-wrap sm:gap-x-6">
        <Link to={page === "parachute" ? (en ? "/en/digital-piggy-bank" : "/alcancia-digital") : (en ? "/en/financial-parachute" : "/paracaidas-financiero")} className="inline-flex min-h-11 items-center gap-2 text-sm underline underline-offset-4">{page === "parachute" ? (en ? "Digital piggy bank" : "Alcancía digital") : (en ? "Financial parachute" : "Paracaídas financiero")}<ArrowRight size={16} /></Link>
        {page === "parachute" && <Link to={en ? "/en/web-consulting" : "/consultoria-web"} className="inline-flex min-h-11 items-center gap-2 text-sm underline underline-offset-4">{en ? "Add crypto to your website" : "Añádele cripto a tu página web"}<ArrowRight size={16} /></Link>}
        <Link to={en ? "/en/blog/what-is-self-custody-crypto" : "/blog/autocustodia-llave-inteligente"} className="inline-flex min-h-11 items-center gap-2 text-sm underline underline-offset-4"><KeyRound size={16} />{c.keys}</Link>
        <Link to={en ? "/en" : "/"} className="inline-flex min-h-11 items-center text-sm underline underline-offset-4">{c.home}</Link>
      </nav>
      <aside aria-label={c.transparency} className="mb-10 rounded-xl border border-border bg-card p-5"><h2 className="text-sm font-semibold">{c.transparency}</h2><p className="mt-2 text-xs leading-6 text-muted-foreground">{c.closing}</p></aside>
    </main>
    <HomeFooter />
  </div>;
}
