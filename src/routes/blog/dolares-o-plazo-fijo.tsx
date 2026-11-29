import { createFileRoute, Link } from "@tanstack/react-router";
import { PostLayout, postHead } from "@/components/blog-layout";
import { Callout, Checklist, CompareTable } from "@/components/blog-visuals";

const P = "/blog/dolares-o-plazo-fijo";
export const Route = createFileRoute("/blog/dolares-o-plazo-fijo")({
  staticData: { sitemap: true }, head: () => postHead("es", P), component: Page,
});

const YAHOO = "https://finance.yahoo.com/topic/personal-finance/";
const GOOGLE_ES = "https://trends.google.com/trends/explore?q=plazo%20fijo,ahorrar%20en%20dolares";
const GOOGLE_EN = "https://trends.google.com/trends/explore?q=certificate%20of%20deposit,high%20yield%20savings";
const Source = ({ href, children }: { href: string; children: string }) => <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>;

export function Page() { return <PostLayout path={P} es={ES} enBody={EN} />; }

const ES = <>
  <p>En la fila del supermercado, Clara mira el saldo en el teléfono. Pagó las cuentas y todavía le queda algo.</p>
  <p>—Esta vez quiero guardarlo —le dice a su hermano—. ¿Lo dejo en dólares o lo meto en un plazo fijo?</p>
  <p>—¿Y si necesitas ese dinero la semana que viene?</p>
  <p>Clara guarda el teléfono. Había empezado por cuánto paga cada opción, pero no había pensado en <strong>cuándo</strong> lo iba a necesitar. Soy Sofía Holdd, y esa pregunta de su hermano es la que más dinero ahorra.</p>

  <section><h2>Lo que cuentan los titulares y lo que pregunta tu bolsillo</h2>
    <p>En la <Source href={YAHOO}>sección de finanzas personales de Yahoo Finanzas</Source> abundan las noticias sobre tasas de interés que suben o bajan. En <Source href={GOOGLE_ES}>Google Trends</Source>, en cambio, puedes explorar búsquedas mucho más sencillas: «plazo fijo» o «ahorrar en dólares».</p>
    <p>Ese es el contraste: los titulares hablan de porcentajes; la gente pregunta qué hacer con lo que le sobró del mes. Vamos a ordenar esa decisión sin depender de la noticia del día.</p>
  </section>

  <section><h2>Primero: dólares y plazo fijo no son opuestos</h2>
    <p>Es como preguntar: «¿Guardo la comida en una caja o en el congelador?». Una cosa es el recipiente; la otra, cómo se conserva.</p>
    <p>El dólar es una moneda. El plazo fijo es un producto que deja tu dinero quieto durante un tiempo pactado a cambio de una tasa. Puede existir un plazo fijo en dólares. Por eso hay dos decisiones separadas: <strong>en qué moneda ahorrar</strong> y <strong>con qué producto hacerlo</strong>.</p>
  </section>

  <section><h2>Tres preguntas antes de comparar intereses</h2>
    <p>Piensa en tu ahorro como una despensa: lo que usarás mañana va a mano; lo de después puede ir al fondo.</p>
    <Checklist title="Las preguntas de Sofía" items={[
      "¿Cuándo lo necesitarás? Si es para una cuenta próxima, tener el dinero disponible pesa más que una tasa llamativa.",
      "¿Qué pasa si surge una emergencia? Separa primero una reserva que puedas usar el mismo día.",
      "¿Tienes deudas caras? Pagar intereses altos suele costar más de lo que cualquier ahorro te paga.",
    ]} />
    <p>Sobre ese último punto, lee <Link to="/blog/de-microprestamos-a-microahorro">de micropréstamos a microahorro</Link>.</p>
  </section>

  <section><h2>Compara las condiciones, no solo el porcentaje</h2>
    <CompareTable cols={["Qué revisar", "Límite principal"]} rows={[
      { label: "Dólares en efectivo", cells: ["Dónde los guardas", "Pérdida o robo; no generan intereses"] },
      { label: "Cuenta de ahorro", cells: ["Comisiones y tasa", "Tasa baja; depende del banco"] },
      { label: "Plazo fijo", cells: ["Tasa, vencimiento y penalidad por sacar antes", "Dinero inmovilizado hasta el vencimiento"] },
      { label: "Bóveda de dólares digitales", cells: ["De dónde salen los intereses y los costos", "Rendimiento variable y riesgo técnico"] },
    ]} />
    <p>La tabla no ordena de mejor a peor: te dice qué preguntar en cada caso. Y recuerda que una bóveda de dólares digitales no es un depósito bancario asegurado.</p>
  </section>
  <Callout>La mejor tasa no sirve si el dinero no está cuando lo necesitas.</Callout>

  <section><h2>Inflación, cambio e intereses: tres cuentas distintas</h2>
    <p><strong>Inflación:</strong> si los precios suben más que lo que gana tu ahorro, pierdes poder de compra aunque el saldo crezca.</p>
    <p><strong>Moneda:</strong> si ahorras en una moneda distinta a la de tus gastos, el resultado también depende de la conversión.</p>
    <p><strong>Intereses netos:</strong> descuenta comisiones y costos. Una tasa anual no es lo que cobrarás por dejar el dinero unas semanas.</p>
  </section>

  <section><h2>Dónde encaja Bóveda Market, y dónde no</h2>
    <p>Bóveda Market es una app sin custodia: tus dólares digitales están en tu propia billetera y solo tu firma los mueve. A diferencia de un plazo fijo, no hay fecha de vencimiento: puedes retirar cuando quieras. Pero los intereses son <strong>variables y no garantizados</strong>, y puede haber pérdidas por fallas técnicas o si los dólares digitales pierden su paridad.</p>
    <p>Antes de abrir una bóveda, entiende <Link to="/blog/autocustodia-llave-inteligente">qué significa realmente la autocustodia</Link> y <Link to="/blog/dolares-digitales-en-el-celular">por qué algunas personas guardan dólares en el celular</Link>. Si decides probar, empieza con una cantidad pequeña y haz un retiro de prueba para conocer el proceso.</p>
  </section>

  <section><h2>Que tu ahorro tenga una tarea</h2>
    <p>Antes de elegir, completa esta frase: «Este dinero es para ___ y podría necesitarlo en ___». Con esa respuesta, la decisión se vuelve mucho más clara. No hace falta que todo vaya al mismo lugar.</p>
    <p>A veces, ahorrar mejor empieza por una pregunta menos brillante que «¿cuánto paga?», pero mucho más útil: «¿me sirve cuando lo necesito?».</p>
  </section>
</>;

const EN = <>
  <p>In the supermarket checkout line, Clara checks her balance on her phone. The bills are paid, and there is still something left.</p>
  <p>“This time I want to save it,” she tells her brother. “Should I keep it in dollars or put it in a fixed-term deposit?”</p>
  <p>“What if you need that money next week?”</p>
  <p>Clara puts her phone away. She had started with how much each option pays, but hadn't thought about <strong>when</strong> she'd need it. I'm Sofía Holdd, and her brother's question is the one that saves the most money.</p>

  <section><h2>What the headlines say and what your wallet asks</h2>
    <p>The <Source href={YAHOO}>Yahoo Finance personal finance section</Source> is full of news about interest rates going up or down. On <Source href={GOOGLE_EN}>Google Trends</Source>, however, you can explore much simpler searches, like “certificate of deposit” or “high yield savings”.</p>
    <p>That's the contrast: headlines talk about percentages; people ask what to do with what's left at the end of the month. Let's sort out that decision without depending on today's news.</p>
  </section>

  <section><h2>First: dollars and fixed-term deposits aren't opposites</h2>
    <p>It's like asking: “Do I keep food in a box or in the freezer?” One is the container; the other is how it's preserved.</p>
    <p>The dollar is a currency. A fixed-term deposit is a product that keeps your money still for an agreed time in exchange for a rate. There can be a fixed-term deposit in dollars. So there are two separate decisions: <strong>which currency to save in</strong> and <strong>which product to use</strong>.</p>
  </section>

  <section><h2>Three questions before comparing interest</h2>
    <p>Think of your savings as a pantry: what you'll use tomorrow stays at hand; what's for later can go in the back.</p>
    <Checklist title="Sofía's questions" items={[
      "When will you need it? If it's for an upcoming bill, having it available matters more than a flashy rate.",
      "What if an emergency comes up? First set aside a reserve you can use the same day.",
      "Do you have expensive debt? High interest usually costs more than any savings will pay you.",
    ]} />
    <p>On that last point, read <Link to="/en/blog/from-microloans-to-micro-savings">from microloans to micro-savings</Link>.</p>
  </section>

  <section><h2>Compare the conditions, not just the percentage</h2>
    <CompareTable cols={["What to check", "Main limit"]} rows={[
      { label: "Cash dollars", cells: ["Where you keep them", "Loss or theft; no interest"] },
      { label: "Savings account", cells: ["Fees and rate", "Low rate; depends on the bank"] },
      { label: "Fixed-term deposit", cells: ["Rate, maturity and early-withdrawal penalty", "Money locked until maturity"] },
      { label: "Digital dollar vault", cells: ["Where the interest comes from and the costs", "Variable yield and technical risk"] },
    ]} />
    <p>The table doesn't rank from best to worst: it tells you what to ask in each case. And remember that a digital dollar vault is not an insured bank deposit.</p>
  </section>
  <Callout>The best rate is useless if the money isn't there when you need it.</Callout>

  <section><h2>Inflation, currency and interest: three different accounts</h2>
    <p><strong>Inflation:</strong> if prices rise faster than your savings earn, you lose buying power even if the balance grows.</p>
    <p><strong>Currency:</strong> if you save in a currency different from your expenses, the result also depends on the conversion.</p>
    <p><strong>Net interest:</strong> subtract fees and costs. An annual rate isn't what you'll earn by leaving money for a few weeks.</p>
  </section>

  <section><h2>Where Bóveda Market fits, and where it doesn't</h2>
    <p>Bóveda Market is a non-custodial app: your digital dollars sit in your own wallet and only your signature moves them. Unlike a fixed-term deposit, there's no maturity date: you can withdraw whenever you want. But interest is <strong>variable and not guaranteed</strong>, and there can be losses from technical failures or if digital dollars lose their peg.</p>
    <p>Before opening a vault, understand <Link to="/en/blog/what-is-self-custody-crypto">what self-custody really means</Link> and <Link to="/en/blog/digital-dollars-on-your-phone">why some people keep dollars on their phone</Link>. If you decide to try, start with a small amount and make a test withdrawal to learn the process.</p>
  </section>

  <section><h2>Give your savings a job</h2>
    <p>Before choosing, complete this sentence: “This money is for ___ and I might need it in ___.” With that answer, the decision gets much clearer. Not everything has to go to the same place.</p>
    <p>Sometimes, saving better starts with a less shiny question than “how much does it pay?”, but a far more useful one: “will it be there when I need it?”</p>
  </section>
</>;
