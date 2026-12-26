import { Link } from "@tanstack/react-router";
import { ArrowDown, ArrowRight, Bitcoin, CircleCheck, CircleDollarSign, Gift, MonitorSmartphone, MousePointerClick, PiggyBank, Search, Umbrella, Users } from "lucide-react";
import { OriginHomeLink } from "@/components/origin-home-link";
import { BrandLogo } from "@/components/brand-logo";
import { HomeFooter } from "@/components/home-footer";
import { ConsultationForm } from "@/components/consultation-form";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import consultingOwner from "@/assets/consulting/web-consulting-owner.webp.asset.json";

const COPY = {
  es: {
    label: "DISEÑO WEB, PAGOS CRIPTO Y CONSULTORÍA PARA NEGOCIOS", title: "Añádele cripto a tu página web.", emphasis: "Atrae clientes. Dales motivos para volver.",
    intro: "Rediseñamos tu página web para que sea clara, rápida en el celular y más fácil de encontrar. Optimizamos la retención de clientes con cashback y premios, y creamos una tesorería inteligente para añadir, automatizar y administrar los servicios cripto de tu negocio.",
    cta: "Solicitar evaluación de mi web", how: "Ver cómo trabajamos",
    ladder: "CLIENTES QUE VUELVEN · RESERVA CON PROPÓSITO", ladderSteps: [["Atrae clientes", "Una página clara que facilita encontrarte y contactarte"], ["Dales motivos para volver", "Cashback y premios con reglas y presupuesto acordados"], ["Crea tu tesorería inteligente", "Una reserva separada de la caja diaria, con tus propias reglas"]],
    ladderNote: "Esquema conceptual. Los resultados dependen de tu mercado, tu oferta y tu operación.",
    painLabel: "VISITAS QUE NO SE CONVIERTEN", painTitle: "Una página bonita no basta. Tiene que trabajar para tu negocio.",
    pains: [["Te visitan, pero no te escriben", "El visitante no entiende en segundos qué ofreces ni cuál es el siguiente paso."], ["No apareces cuando te buscan", "Los títulos, textos y la estructura de la página no responden a lo que tus clientes escriben en Google."], ["En el celular se pierde", "Carga lenta, botones pequeños y formularios largos alejan a quien ya estaba interesado."]],
    servicesLabel: "SERVICIOS DE BÓVEDA STRATEGIC SOLUTIONS", servicesTitle: "Diseño de páginas web con una estrategia para atraer clientes.",
    services: [["Diseño y rediseño de páginas web", "Estructura, textos y diseño pensados primero para el celular, con un mensaje claro para cada servicio."], ["Posicionamiento en buscadores (SEO)", "Palabras clave reales, títulos, descripciones y enlaces internos para que tu negocio sea más fácil de encontrar."], ["De visita a cliente", "Llamadas a la acción visibles, formularios cortos y seguimiento de las consultas que recibes."]],
    cryptoLabel: "POR QUÉ AÑADIR CRIPTO A TU PÁGINA WEB", cryptoTitle: "Clientes que regresan. Una reserva que construyes.",
    photoAlt: "Un dueño de negocio revisa su página web en una laptop junto al mostrador de su tienda.",
    photoAdvice: "Tu página web es tu mejor vendedor abierto todo el día. Haz que explique qué ofreces en segundos y que ofrezca un paso sencillo para escribirte o pagarte.",
    crypto: [["Para que el cliente vuelva", "Diseñamos estrategias de cashback y premios que dan motivos para una próxima compra, con reglas y presupuesto adaptados a tu negocio."], ["Para darles un propósito a tus ingresos", "Te ayudamos a separar una reserva de lo que genera tu negocio, sin confundirla con el dinero de los gastos diarios."], ["Para simplificar tu estrategia", "Definimos contigo qué pagos, recompensas y servicios cripto de Bóveda añadir, automatizar y administrar, según tu operación y el alcance acordado."]],
    stepsLabel: "CÓMO TRABAJAMOS", stepsTitle: "Tres pasos, con alcance acordado.",
    steps: [["Evaluamos tu página", "Revisamos el mensaje, la experiencia en el celular, la velocidad y cómo te encuentran hoy."], ["Plan y rediseño", "Recibes una propuesta con prioridades y alcance. Rediseñamos lo necesario o creamos una página nueva."], ["Integramos y acompañamos", "Definimos los pagos, el cashback, los premios y las reglas de tu tesorería inteligente que encajen con tu negocio, con alcance y presupuesto acordados."]],
    nextLabel: "EL SIGUIENTE PASO", nextTitle: "Cuando lleguen más ventas, dales un propósito.",
    nextBody: "Dales a tus clientes motivos para volver y a tus ventas un propósito. Evaluamos opciones de cashback y premios para fomentar compras recurrentes, junto a pagos digitales y una reserva separada de la caja diaria.",
    loyalty: "Cashback y premios", loyaltyBody: "Diseñamos contigo incentivos para que tus clientes vuelvan: cashback, premios por compras y beneficios de fidelidad, con reglas y presupuesto acordados.", loyaltyCta: "Evaluar opciones para mi negocio",
    bitcoin: "Bitcoin de Coinbase (cbBTC)", bitcoinBody: "Conoce cómo funciona la bóveda de Bitcoin de Coinbase en Bóveda Market para construir una reserva digital con tus propias llaves.", bitcoinCta: "Explorar Bitcoin de Coinbase",
    parachute: "Paracaídas financiero", parachuteBody: "Una reserva estratégica separada del dinero de operación.", piggy: "Alcancía digital", piggyBody: "Aparta con intención, a tu ritmo y con tus propias reglas.", home: "Ver todas las soluciones",
    contactLabel: "HABLEMOS DE TU PÁGINA WEB", contactTitle: "Cuéntanos qué quieres lograr.", contactBody: "Déjanos tu email y la dirección de tu página web, elige qué buscas primero y cuéntanos qué tipo de clientes quieres atraer o retener. Te responderemos con los próximos pasos.", contactNote: "Solicitudes de consultoría · Bóveda Strategic Solutions",
    faq: "Preguntas antes de empezar",
    faqs: [["¿Qué significa añadir cripto a mi página web?", "Que tu página pueda recibir pagos en dólares digitales (USDC), una moneda digital diseñada para seguir el valor del dólar, y que puedas apartar parte de esos ingresos como reserva. Primero evaluamos si encaja con tu negocio."], ["¿Cuánto cuesta rediseñar una página web?", "Depende del tamaño del sitio y de lo que haya que cambiar. Primero evaluamos tu página y luego recibes una propuesta con el alcance y el costo acordados antes de comenzar."], ["¿Necesito una página nueva o basta con rediseñar la actual?", "Muchas veces basta con reorganizar el mensaje, mejorar la versión para celular y optimizar los textos para buscadores. Si la página actual limita el cambio, te lo indicamos en la evaluación."], ["¿Tengo que aceptar cripto para contratar el diseño web?", "No. Puedes empezar solo con el diseño web y la captación de clientes. Los pagos en dólares digitales y la reserva del negocio son opcionales y se evalúan por separado."]],
    notice: "Transparencia ante todo",
    closing: "Bóveda Strategic Solutions ofrece consultoría tecnológica y de presencia digital con alcance acordado por proyecto. No garantizamos posiciones en buscadores, cantidad de clientes ni ventas: dependen de tu mercado, tu oferta y tu operación. La integración de pagos digitales depende de la evaluación de tu negocio y de los requisitos que apliquen en tu mercado. No es asesoría financiera, legal o fiscal. Las soluciones de reserva usan activos digitales con riesgos propios y no son una cuenta bancaria.",
  },
  en: {
    label: "WEB DESIGN, CRYPTO PAYMENTS & CONSULTING FOR BUSINESSES", title: "Add crypto to your website.", emphasis: "Attract customers. Give them reasons to return.",
    intro: "We redesign your website to make it clear, fast on mobile and easier to find on Google. We improve your customer retention strategy with cashback and rewards, and build a smart treasury to help you add, automate and manage crypto services for your business.",
    cta: "Request a website evaluation", how: "See how we work",
    ladder: "RETURNING CUSTOMERS · A PURPOSEFUL RESERVE", ladderSteps: [["Attract customers", "A clear website that makes it easier to find and contact you"], ["Give them reasons to return", "Cashback and rewards with agreed rules and a budget"], ["Build your smart treasury", "A reserve separate from daily cash, with your own rules"]],
    ladderNote: "Conceptual diagram. Results depend on your market, your offer and your operations.",
    painLabel: "VISITS THAT DO NOT CONVERT", painTitle: "A good-looking site is not enough. It has to work for your business.",
    pains: [["People visit but do not contact you", "Visitors cannot tell within seconds what you offer or what to do next."], ["You do not show up when people search", "Titles, copy and page structure do not match what your customers type into Google."], ["It falls apart on mobile", "Slow loading, small buttons and long forms turn away people who were already interested."]],
    servicesLabel: "BÓVEDA STRATEGIC SOLUTIONS SERVICES", servicesTitle: "Website redesign services with a strategy to attract customers.",
    services: [["Website design and redesign", "Structure, copy and design built mobile-first, with a clear message for each service."], ["Search engine optimization (SEO)", "Real keywords, titles, descriptions and internal links so your business is easier to find."], ["From visitor to customer", "Visible calls to action, short forms and follow-up on the inquiries you receive."]],
    cryptoLabel: "WHY ADD CRYPTO TO YOUR WEBSITE", cryptoTitle: "Customers who return. A reserve you build.",
    photoAlt: "A business owner reviews his website on a laptop at his shop counter.",
    photoAdvice: "Your website is your best salesperson, open all day. Make it explain what you offer in seconds and give visitors a simple way to message or pay you.",
    crypto: [["To give customers reasons to return", "We design cashback and reward strategies that encourage a next purchase, with rules and a budget tailored to your business."], ["To give your income a purpose", "We help you set aside a reserve from what your business earns, keeping it separate from everyday operating funds."], ["To simplify your strategy", "Together, we define which Bóveda payments, rewards and crypto services to add, automate and manage, based on your operations and an agreed scope."]],
    stepsLabel: "HOW WE WORK", stepsTitle: "Three steps, with an agreed scope.",
    steps: [["We evaluate your site", "We review the message, the mobile experience, speed and how people find you today."], ["Plan and redesign", "You receive a proposal with priorities and scope. We redesign what is needed or build a new site."], ["We integrate and support", "We define the payments, cashback, rewards and smart treasury rules that fit your business, with an agreed scope and budget."]],
    nextLabel: "THE NEXT STEP", nextTitle: "When more sales arrive, give them a purpose.",
    nextBody: "Give your customers reasons to return and your sales a purpose. We evaluate cashback and reward options to encourage repeat purchases, alongside digital payments and a reserve separate from daily cash.",
    loyalty: "Cashback and rewards", loyaltyBody: "We work with you to design reasons for customers to return: cashback, purchase rewards and loyalty benefits, with agreed rules and a budget.", loyaltyCta: "Evaluate options for my business",
    bitcoin: "Coinbase Bitcoin (cbBTC)", bitcoinBody: "See how the Coinbase Bitcoin vault works in Bóveda Market to build a digital reserve with your own keys.", bitcoinCta: "Explore Coinbase Bitcoin",
    parachute: "Financial parachute", parachuteBody: "A strategic reserve separate from operating funds.", piggy: "Digital piggy bank", piggyBody: "Set aside with intention, at your pace and by your own rules.", home: "Explore all solutions",
    contactLabel: "LET’S TALK ABOUT YOUR WEBSITE", contactTitle: "Tell us what you want to achieve.", contactBody: "Leave your email and website address, choose what you need first and tell us which customers you want to attract or retain. We will reply with the next steps.", contactNote: "Consulting requests · Bóveda Strategic Solutions",
    faq: "Questions before you begin",
    faqs: [["What does adding crypto to my website mean?", "That your site can accept payments in digital dollars (USDC), a digital currency designed to track the value of the dollar, and that you can set aside part of that income as a reserve. We first evaluate whether it fits your business."], ["How much does a website redesign cost?", "It depends on the size of the site and what needs to change. We evaluate your site first, then you receive a proposal with the agreed scope and cost before any work begins."], ["Do I need a new website or is a redesign enough?", "Often it is enough to reorganize the message, improve the mobile version and optimize the copy for search. If your current site limits the change, we tell you in the evaluation."], ["Do I have to accept crypto to hire web design?", "No. You can start with web design and customer acquisition only. Digital-dollar payments and a business reserve are optional and evaluated separately."]],
    notice: "Transparency first",
    closing: "Bóveda Strategic Solutions provides technology and digital-presence consulting with a scope agreed per project. We do not guarantee search rankings, a number of customers or sales: they depend on your market, your offer and your operations. Adding digital payments depends on the evaluation of your business and the requirements that apply in your market. This is not financial, legal or tax advice. Reserve solutions use digital assets with their own risks and are not a bank account.",
  },
} as const;
const ladderIcons = [Users, CircleDollarSign, PiggyBank];
const serviceIcons = [MonitorSmartphone, Search, MousePointerClick];

/** Business entry page: website design/redesign consulting first, Bóveda reserve solutions as the next step. */
export function WebConsultingHome() {
  const { lang, setLang } = useI18n();
  const c = COPY[lang];
  const en = lang === "en";
  return <div className="reserve-sales min-h-screen bg-background text-foreground">
    <header className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 pb-5 pt-14 sm:px-8 sm:pb-8 sm:pt-16">
      <OriginHomeLink aria-label={en ? "Bóveda Market — Home" : "Bóveda Market — Inicio"}><BrandLogo size="sm" /></OriginHomeLink>
      <Link to={en ? "/consultoria-web" : "/en/web-consulting"} onClick={() => setLang(en ? "es" : "en")} className="inline-flex min-h-11 items-center text-sm underline underline-offset-4">{en ? "Español" : "English"}</Link>
    </header>
    <main className="mx-auto max-w-6xl px-5 sm:px-8">
      <section className="grid items-center gap-8 pb-10 pt-3 sm:gap-12 sm:py-12 lg:grid-cols-[1.15fr_1fr]">
        <div>
          <p className="mb-4 flex items-center gap-2 text-[10px] font-bold tracking-[0.14em] text-muted-foreground"><MonitorSmartphone size={22} className="shrink-0 text-primary" aria-hidden />{c.label}</p>
          <h1 className="font-display text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-6xl">{c.title}<span className="mt-2 block text-sofia-text">{c.emphasis}</span></h1>
          <p className="mt-5 max-w-xl text-base leading-7 text-muted-foreground">{c.intro}</p>
          <div className="mt-5 grid gap-3 sm:flex sm:flex-wrap"><Button asChild className="h-12"><a href="#consultoria">{c.cta}<ArrowDown size={16} /></a></Button><Button asChild variant="outline" className="h-12"><a href="#pasos">{c.how}</a></Button></div>
        </div>
        <figure className="rounded-[2rem] border border-border bg-card p-5 sm:p-8">
          <p className="border-b border-border pb-4 text-[10px] font-semibold tracking-[0.16em] text-muted-foreground">{c.ladder}</p>
          <ol className="mt-5">{c.ladderSteps.map(([title, body], i) => { const Icon = ladderIcons[i] ?? CircleCheck; return <li key={title}>
            {i > 0 && <div className="mx-6 h-5 border-l border-dashed border-primary/40" aria-hidden />}
            <div className={`flex items-center gap-3 rounded-2xl border p-4 ${i === 2 ? "border-primary/40 bg-primary/10" : "border-border bg-background"}`}><span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-primary/10 text-primary"><Icon size={22} aria-hidden /></span><div className="min-w-0"><p className="text-sm font-semibold">{i + 1}. {title}</p><p className="mt-1 text-xs leading-5 text-muted-foreground">{body}</p></div></div>
          </li>; })}</ol>
          <figcaption className="mt-5 text-xs leading-5 text-muted-foreground">{c.ladderNote}</figcaption>
        </figure>
      </section>
      <section className="border-t border-border py-10 sm:py-16"><p className="text-[10px] font-semibold tracking-[0.18em] text-primary">{c.painLabel}</p><h2 className="mt-3 max-w-2xl font-display text-3xl font-bold tracking-tight sm:text-4xl">{c.painTitle}</h2><div className="mt-7 grid gap-6 md:grid-cols-3">{c.pains.map(([title, body]) => <article key={title} className="border-l-2 border-primary/30 pl-5"><h3 className="text-lg font-semibold">{title}</h3><p className="mt-2 text-sm leading-6 text-muted-foreground">{body}</p></article>)}</div></section>
      <section className="border-t border-border py-10 sm:py-16"><p className="text-[10px] font-semibold tracking-[0.18em] text-primary">{c.servicesLabel}</p><h2 className="mt-3 max-w-2xl font-display text-3xl font-bold tracking-tight sm:text-4xl">{c.servicesTitle}</h2><div className="mt-7 grid gap-6 md:grid-cols-3">{c.services.map(([title, body], i) => { const Icon = serviceIcons[i] ?? CircleCheck; return <article key={title} className="rounded-2xl border border-border bg-card p-5"><span className="grid h-11 w-11 place-items-center rounded-2xl bg-primary/10 text-primary"><Icon size={22} aria-hidden /></span><h3 className="mt-3 text-lg font-semibold">{title}</h3><p className="mt-3 text-sm leading-6 text-muted-foreground">{body}</p></article>; })}</div></section>
      <section className="border-t border-border py-10 sm:py-16"><p className="text-[10px] font-semibold tracking-[0.18em] text-primary">{c.cryptoLabel}</p><h2 className="mt-3 max-w-2xl font-display text-3xl font-bold tracking-tight sm:text-4xl">{c.cryptoTitle}</h2>
        <div className="mt-7 grid items-center gap-7 lg:grid-cols-[1.1fr_1fr]">
          <figure className="min-w-0 overflow-hidden rounded-3xl border border-border bg-card">
            <img src={consultingOwner.url} alt={c.photoAlt} width={1200} height={800} loading="lazy" decoding="async" className="aspect-[3/2] w-full object-cover" />
            <figcaption className="px-4 py-3 text-xs leading-5 text-muted-foreground">{c.photoAdvice}</figcaption>
          </figure>
          <div className="grid min-w-0 gap-6">{c.crypto.map(([title, body]) => <article key={title} className="border-l-2 border-primary/30 pl-5"><h3 className="text-lg font-semibold">{title}</h3><p className="mt-2 text-sm leading-6 text-muted-foreground">{body}</p></article>)}</div>
        </div>
      </section>
      <section id="pasos" className="scroll-mt-6 border-t border-border py-10 sm:py-16"><p className="text-[10px] font-semibold tracking-[0.18em] text-primary">{c.stepsLabel}</p><h2 className="mt-3 font-display text-3xl font-bold tracking-tight">{c.stepsTitle}</h2><ol className="mt-7 grid gap-6 md:grid-cols-3">{c.steps.map(([title, body], i) => <li key={title} className="flex gap-3"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary text-sm font-bold text-primary-foreground">{i + 1}</span><div><h3 className="text-lg font-semibold">{title}</h3><p className="mt-2 text-sm leading-6 text-muted-foreground">{body}</p></div></li>)}</ol></section>
      <section className="border-t border-border py-10 sm:py-16"><p className="text-[10px] font-semibold tracking-[0.18em] text-primary">{c.nextLabel}</p><h2 className="mt-3 max-w-2xl font-display text-3xl font-bold tracking-tight">{c.nextTitle}</h2><p className="mt-4 max-w-2xl text-sm leading-7 text-muted-foreground">{c.nextBody}</p>
        <a href="#consultoria" className="mt-6 flex items-center gap-4 rounded-2xl border border-border bg-card p-5"><Gift size={26} className="shrink-0 text-primary" aria-hidden /><span className="min-w-0 flex-1"><span className="block font-semibold">{c.loyalty}</span><span className="mt-1 block text-sm leading-6 text-muted-foreground">{c.loyaltyBody}</span><span className="mt-3 block text-sm font-semibold text-sofia-text">{c.loyaltyCta}</span></span><ArrowRight size={16} className="shrink-0" aria-hidden /></a>
        <Link to={en ? "/en/coinbase-bitcoin" : "/bitcoin-coinbase"} className="reserve-panel mt-4 flex items-center gap-4 rounded-2xl border border-border p-5"><Bitcoin size={26} className="shrink-0 text-primary" aria-hidden /><span className="min-w-0 flex-1"><span className="block font-semibold">{c.bitcoin}</span><span className="mt-1 block text-sm leading-6 text-muted-foreground">{c.bitcoinBody}</span><span className="mt-3 block text-sm font-semibold text-primary">{c.bitcoinCta}</span></span><ArrowRight size={16} className="shrink-0" aria-hidden /></Link>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <Link to={en ? "/en/financial-parachute" : "/paracaidas-financiero"} className="flex items-center gap-4 rounded-2xl border border-border bg-card p-5"><Umbrella size={26} className="shrink-0 text-primary" aria-hidden /><span className="min-w-0 flex-1"><span className="block font-semibold">{c.parachute}</span><span className="mt-1 block text-sm leading-6 text-muted-foreground">{c.parachuteBody}</span></span><ArrowRight size={16} className="shrink-0" aria-hidden /></Link>
          <Link to={en ? "/en/digital-piggy-bank" : "/alcancia-digital"} className="flex items-center gap-4 rounded-2xl border border-border bg-card p-5"><PiggyBank size={26} className="shrink-0 text-primary" aria-hidden /><span className="min-w-0 flex-1"><span className="block font-semibold">{c.piggy}</span><span className="mt-1 block text-sm leading-6 text-muted-foreground">{c.piggyBody}</span></span><ArrowRight size={16} className="shrink-0" aria-hidden /></Link>
        </div>
        <Link to={en ? "/en" : "/"} className="mt-3 inline-flex min-h-11 items-center gap-2 text-sm underline underline-offset-4">{c.home}<ArrowRight size={16} /></Link>
      </section>
      <section id="consultoria" className="grid scroll-mt-6 gap-8 border-t border-border py-10 sm:py-16 lg:grid-cols-2"><div><p className="text-[10px] font-semibold tracking-[0.18em] text-primary">{c.contactLabel}</p><h2 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl">{c.contactTitle}</h2><p className="mt-5 max-w-md text-sm leading-7 text-muted-foreground">{c.contactBody}</p><p className="mt-6 text-xs text-muted-foreground">{c.contactNote}</p><a href="mailto:solutions@bovedamarket.app" className="mt-2 inline-flex min-h-11 items-center text-sm underline underline-offset-4">solutions@bovedamarket.app</a></div><ConsultationForm web /></section>
      <section className="py-10 sm:py-14"><h2 className="font-display text-2xl font-bold">{c.faq}</h2><div className="mt-4">{c.faqs.map(([question, answer]) => <details key={question} className="border-b border-border"><summary className="cursor-pointer py-4 text-sm font-semibold">{question}</summary><p className="max-w-3xl pb-5 text-sm leading-7 text-muted-foreground">{answer}</p></details>)}</div></section>
      <aside aria-label={c.notice} className="mb-10 rounded-xl border border-border bg-card p-5"><h2 className="text-sm font-semibold">{c.notice}</h2><p className="mt-2 text-xs leading-6 text-muted-foreground">{c.closing}</p></aside>
    </main>
    <HomeFooter />
  </div>;
}
