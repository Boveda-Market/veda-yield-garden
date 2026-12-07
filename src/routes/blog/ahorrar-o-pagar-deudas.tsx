import { createFileRoute, Link } from "@tanstack/react-router";
import { PostLayout, postHead } from "@/components/blog-layout";
import { Callout, Checklist, CompareTable } from "@/components/blog-visuals";

const P = "/blog/ahorrar-o-pagar-deudas";
export const Route = createFileRoute("/blog/ahorrar-o-pagar-deudas")({
  staticData: { sitemap: true }, head: () => postHead("es", P), component: Page,
});

const YAHOO = "https://finance.yahoo.com/topic/personal-finance/";
const GOOGLE_ES = "https://trends.google.com/trends/explore?q=ahorrar%20o%20pagar%20deudas,pagar%20tarjeta%20de%20cr%C3%A9dito";
const GOOGLE_EN = "https://trends.google.com/trends/explore?q=save%20or%20pay%20off%20debt,pay%20off%20credit%20card";
const Source = ({ href, children }: { href: string; children: string }) => <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>;

export function Page() { return <PostLayout path={P} es={ES} enBody={EN} />; }

const ES = <>
  <p>En la fila del supermercado, Clara revisa el celular mientras su hermano acomoda las compras.</p>
  <p>—Este mes me sobran $100. Quiero guardarlos, pero todavía debo en la tarjeta.</p>
  <p>—¿Y si los pagas completos?</p>
  <p>—Entonces, si mañana se rompe algo, vuelvo a usarla.</p>
  <p>Clara no tiene falta de ganas de ahorrar. Está tratando de salir de una deuda sin quedarse sin nada para un imprevisto. Soy Sofía Holdd, y la respuesta a «¿ahorrar o pagar deudas?» casi nunca es escoger solo una: es ponerlas en orden.</p>

  <section><h2>Los titulares hablan del mercado; tu pregunta habla del mes</h2>
    <p>En la <Source href={YAHOO}>sección de finanzas personales de Yahoo Finanzas</Source> abundan las noticias sobre tasas, mercados y rendimientos. En <Source href={GOOGLE_ES}>Google Trends</Source>, en cambio, puedes explorar búsquedas mucho más cotidianas, como «ahorrar o pagar deudas» o «pagar tarjeta de crédito».</p>
    <p>Ese es el contraste: el titular mira oportunidades; la persona quiere resolver qué hacer con lo que le quedó después de pagar lo básico.</p>
  </section>

  <section><h2>La tarjeta es una gotera; el colchón, un cubo</h2>
    <p>Una deuda con intereses altos es como una gotera: deja escapar dinero cada mes. Pagarla ayuda a cerrar esa fuga.</p>
    <p>Pero mientras reparas el techo, también necesitas un cubo. Ese cubo es un pequeño fondo para emergencias. Sin él, una medicina o una reparación te obligan a usar la tarjeta otra vez.</p>
    <p>No hace falta llenar un tanque enorme antes de tocar la deuda. Tampoco conviene cerrar la gotera y dejar la casa sin protección.</p>
  </section>

  <section><h2>Antes de repartir los $100, revisa tres cosas</h2>
    <Checklist title="Las preguntas de Sofía" items={[
      "¿De verdad sobran? Si todavía falta comida, vivienda, servicios o transporte, ese dinero ya tiene trabajo.",
      "¿Qué dice tu estado de cuenta? Anota saldo, pago mínimo, fecha de vencimiento y tasa de interés.",
      "¿Cuánto dinero tienes disponible hoy, sin contar lo que esperas cobrar?",
    ]} />
    <p>Pagar el mínimo a tiempo evita cargos por atraso, pero no evita los intereses sobre el resto del saldo.</p>
    <CompareTable cols={["Prioridad orientativa"]} rows={[
      { label: "Faltan gastos básicos o pagos mínimos", cells: ["Cubrirlos antes de usar el sobrante"] },
      { label: "Sin colchón y con intereses altos", cells: ["Separar una reserva pequeña y mandar el resto a la deuda"] },
      { label: "Con reserva y deuda cara", cells: ["Hacer pagos adicionales a la tarjeta"] },
      { label: "Con promoción de tasa baja o cero", cells: ["Ver cuándo termina y planificar el pago antes"] },
    ]} />
  </section>

  <section><h2>Pagar intereses y cobrar rendimientos no son lo mismo</h2>
    <p>Un ejemplo <strong>hipotético</strong>: si una tarjeta cobrara 30% al año, mantener $100 de deuda durante un mes costaría cerca de $2.50 (100 × 0.30 ÷ 12). El cálculo real depende de tu contrato.</p>
    <p>Ese costo está en tu contrato. Un rendimiento de ahorro o inversión, en cambio, puede cambiar y no está garantizado. Si tienes varias deudas, una regla común es pagar el mínimo de todas y mandar el extra a la de mayor tasa.</p>
    <p>Si quieres ver cuánto pesan los cargos pequeños, lee <Link to="/blog/de-microprestamos-a-microahorro">de micropréstamos a microahorro</Link>.</p>
  </section>
  <p>Si empiezas de cero, mira <Link to="/blog/fondo-de-emergencia-a-los-40-empezar-de-cero">cómo crear un fondo de emergencia a los 40 paso a paso</Link>.</p>
  <Callout>No mantengas una deuda cara esperando que una bóveda rinda más: una cosa es segura, la otra no.</Callout>

  <section><h2>Un plan pequeño que puedas repetir</h2>
    <p>Si ya cubriste lo básico y no tienes reserva, podrías guardar una parte de los $100 y pagar el resto. No hay una proporción mágica: la idea es que una sorpresa no te devuelva a la tarjeta.</p>
    <p>Cuando la deuda cara baje, el dinero que usabas para pagarla puede pasar a tu fondo de emergencia. Para darle a cada parte de tu dinero su tarea, lee <Link to="/blog/ahorrar-vs-invertir">ahorrar vs. invertir sin enredos</Link>.</p>
  </section>

  <section><h2>Dónde encaja Bóveda Market, y dónde no</h2>
    <p>Bóveda Market sirve para una etapa posterior: guardar dólares digitales o Bitcoin cuando la deuda cara y la reserva inmediata ya están atendidas. Es una app sin custodia: tú tienes el control de tu billetera, entras con Google y puedes activar el Piloto automático.</p>
    <p>Sus rendimientos son variables y no están garantizados, y no es un depósito bancario asegurado: puedes perder parte o todo lo depositado. Yo no pondría ahí el dinero del próximo pago mínimo, y nunca usaría crédito para buscar rendimientos. Antes de empezar, repasa <Link to="/blog/autocustodia-llave-inteligente">qué significa la autocustodia</Link>.</p>
  </section>

  <section><h2>Que esos $100 te den un poco de aire</h2>
    <p>No tienes que resolver toda tu vida financiera hoy. Cubre lo básico, protégete de un imprevisto pequeño y reduce la deuda que más cuesta. A veces, avanzar no es ganar más intereses: es empezar a pagar menos.</p>
  </section>
</>;

const EN = <>
  <p>In the supermarket checkout line, Clara checks her phone while her brother bags the groceries.</p>
  <p>“I have $100 left this month. I want to save it, but I still owe on my card.”</p>
  <p>“What if you pay it all off?”</p>
  <p>“Then if something breaks tomorrow, I'm back on the card.”</p>
  <p>Clara isn't short on willpower. She's trying to get out of debt without ending up with nothing for an emergency. I'm Sofía Holdd, and the answer to “save or pay off debt?” is rarely choosing just one: it's putting them in order.</p>

  <section><h2>Headlines talk about markets; your question is about this month</h2>
    <p>The <Source href={YAHOO}>Yahoo Finance personal finance section</Source> is full of news about rates, markets and returns. On <Source href={GOOGLE_EN}>Google Trends</Source>, however, you can explore much more everyday searches, like “save or pay off debt” or “pay off credit card”.</p>
    <p>That's the contrast: the headline looks for opportunities; the person wants to know what to do with what's left after the basics.</p>
  </section>

  <section><h2>The card is a leak; the cushion is a bucket</h2>
    <p>High-interest debt is like a roof leak: it lets money drip away every month. Paying it down helps close the leak.</p>
    <p>But while you fix the roof, you also need a bucket. That bucket is a small emergency fund. Without it, a prescription or a repair sends you back to the card.</p>
    <p>You don't need a huge tank before touching the debt. But you shouldn't fix the leak and leave the house unprotected either.</p>
  </section>

  <section><h2>Before splitting the $100, check three things</h2>
    <Checklist title="Sofía's questions" items={[
      "Is it really left over? If food, housing, utilities or transportation are still due, that money already has a job.",
      "What does your statement say? Write down the balance, minimum payment, due date and interest rate.",
      "How much money do you have available today, not counting what you expect to be paid?",
    ]} />
    <p>Paying the minimum on time avoids late fees, but it doesn't avoid interest on the rest of the balance.</p>
    <CompareTable cols={["Suggested priority"]} rows={[
      { label: "Basics or minimum payments still due", cells: ["Cover them before using the leftover"] },
      { label: "No cushion and high interest", cells: ["Set aside a small reserve and send the rest to the debt"] },
      { label: "Reserve in place and costly debt", cells: ["Make extra payments on the card"] },
      { label: "Low or zero promo rate", cells: ["Check when it ends and plan to pay before then"] },
    ]} />
  </section>

  <section><h2>Paying interest and earning returns aren't the same</h2>
    <p>A <strong>hypothetical</strong> example: if a card charged 30% a year, carrying $100 of debt for a month would cost about $2.50 (100 × 0.30 ÷ 12). The real figure depends on your agreement.</p>
    <p>That cost is in your contract. A savings or investment return, on the other hand, can change and isn't guaranteed. If you have several debts, a common rule is to pay the minimum on all of them and send the extra to the one with the highest rate.</p>
    <p>To see how much small fees weigh, read <Link to="/en/blog/from-microloans-to-micro-savings">from microloans to micro-savings</Link>.</p>
  </section>
  <p>Starting from zero? See <Link to="/en/blog/emergency-fund-at-40-starting-from-zero">how to build an emergency fund at 40, step by step</Link>.</p>
  <Callout>Don't keep costly debt hoping a vault will earn more: one is certain, the other isn't.</Callout>

  <section><h2>A small plan you can repeat</h2>
    <p>If the basics are covered and you have no reserve, you could save part of the $100 and pay the rest. There's no magic split: the goal is that a surprise doesn't send you back to the card.</p>
    <p>Once the costly debt shrinks, the money you used for it can go to your emergency fund. To give each part of your money its job, read <Link to="/en/blog/saving-vs-investing">saving vs. investing made simple</Link>.</p>
  </section>

  <section><h2>Where Bóveda Market fits, and where it doesn't</h2>
    <p>Bóveda Market is for a later stage: keeping digital dollars or Bitcoin once costly debt and your immediate reserve are handled. It's a non-custodial app: you control your wallet, sign in with Google and can turn on Autopilot.</p>
    <p>Its returns are variable and not guaranteed, and it isn't an insured bank deposit: you can lose part or all of what you deposit. I wouldn't put next month's minimum payment there, and I'd never use credit to chase returns. Before starting, review <Link to="/en/blog/what-is-self-custody-crypto">what self-custody means</Link>.</p>
  </section>

  <section><h2>Let that $100 give you some breathing room</h2>
    <p>You don't have to fix your whole financial life today. Cover the basics, protect yourself from a small surprise and reduce the debt that costs the most. Sometimes moving forward isn't earning more interest: it's starting to pay less.</p>
  </section>
</>;
