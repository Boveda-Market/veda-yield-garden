import { createFileRoute, Link } from "@tanstack/react-router";
import { PostLayout, postHead } from "@/components/blog-layout";
import { Callout, Checklist, CompareTable } from "@/components/blog-visuals";

const P = "/blog/ahorrar-vs-invertir";
export const Route = createFileRoute("/blog/ahorrar-vs-invertir")({
  staticData: { sitemap: true }, head: () => postHead("es", P), component: Page,
});

const YAHOO = "https://finance.yahoo.com/topic/personal-finance/";
const GOOGLE_ES = "https://trends.google.com/trends/explore?q=ahorrar%20vs%20invertir,fondo%20de%20emergencia";
const GOOGLE_EN = "https://trends.google.com/trends/explore?q=saving%20vs%20investing,emergency%20fund";
const Source = ({ href, children }: { href: string; children: string }) => <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>;

export function Page() { return <PostLayout path={P} es={ES} enBody={EN} />; }

const ES = <>
  <p>Mariela espera su café en la cafetería cuando le llega un mensaje del mecánico: el carro necesita una reparación antes de volver a la carretera.</p>
  <p>—Tengo algo separado, pero pensaba comprar Bitcoin —le dice a su hermano Joel.</p>
  <p>—¿Y cómo llegas al trabajo mañana? —pregunta él.</p>
  <p>Mariela no está decidiendo entre ser atrevida o conservadora. Está intentando que el mismo dinero resuelva dos cosas distintas: un problema de esta semana y una meta de varios años. Soy Sofía Holdd, y ahí empieza la diferencia entre <strong>ahorrar</strong> e <strong>invertir</strong>.</p>

  <section><h2>Los titulares miran el mercado; tu búsqueda mira tu vida</h2>
    <p>En la <Source href={YAHOO}>sección de finanzas personales de Yahoo Finanzas</Source> abundan las noticias sobre precios que suben y bajan. En <Source href={GOOGLE_ES}>Google Trends</Source>, en cambio, puedes explorar búsquedas mucho más básicas: «ahorrar vs invertir» o «fondo de emergencia».</p>
    <p>Ese es el contraste: el titular habla del mercado; la persona pregunta qué hacer con lo que puede separar de su próximo cheque.</p>
  </section>

  <section><h2>Ahorrar es llenar la despensa; invertir es sembrar</h2>
    <p>La despensa guarda lo que puedes necesitar pronto. Un huerto requiere tiempo y cuidado: puede dar más adelante, pero no sustituye el agua que necesitas hoy.</p>
    <p><strong>Ahorrar</strong> es separar dinero para usarlo después; para emergencias, lo importante es conservarlo y tenerlo a mano. <strong>Invertir</strong> es exponer dinero a riesgos buscando un beneficio futuro: puedes ganar, pero también perder.</p>
    <CompareTable cols={["Prioridad", "Pregunta clave"]} rows={[
      { label: "Ahorro para emergencias", cells: ["Tenerlo disponible y completo", "¿Puedo pagar algo urgente sin vender con pérdidas?"] },
      { label: "Ahorro para una compra cercana", cells: ["Estabilidad y fecha", "¿Estará todo el dinero cuando toque pagar?"] },
      { label: "Inversión para una meta lejana", cells: ["Crecimiento posible", "¿Puedo aguantar pérdidas y esperar sin garantías?"] },
    ]} />
  </section>

  <section><h2>El plazo importa, pero no hace magia</h2>
    <p>Una emergencia puede ser una reparación del carro, un deducible médico o gastos tras un apagón. Ese dinero necesita llegar rápido a quien te va a cobrar. No basta con que la pantalla diga «disponible»: revisa si hay que convertir, transferir o esperar, y cuánto cuesta.</p>
    <Checklist title="Las preguntas de Sofía" items={[
      "¿Para qué es este dinero? Ponle nombre: emergencia, matrícula, casa o retiro.",
      "¿Cuándo podría necesitarlo? Incluye la posibilidad de necesitarlo antes de lo previsto.",
      "¿Qué pérdida puedo soportar sin dejar cuentas sin pagar?",
    ]} />
    <p>Si tienes deudas caras, compara su costo antes de asumir más riesgo. Esperar muchos años tampoco garantiza recuperar una inversión.</p>
  </section>
  <p>Antes de invertir, arma tu colchón: <Link to="/blog/fondo-de-emergencia-a-los-40-empezar-de-cero">cómo crear un fondo de emergencia a los 40 si empiezas de cero</Link>.</p>
  <p>¿Quieres empezar sin enredos? Lee <Link to="/blog/bitcoin-sin-saber-de-cripto-reserva-desde-20">cómo crear tu reserva de Bitcoin desde $20 sin saber de cripto</Link>.</p>
  <Callout>Una emergencia no debería obligarte a descubrir cuánto riesgo habías tomado.</Callout>

  <section><h2>Dólares digitales, bóvedas y Bitcoin no son lo mismo</h2>
    <p>Los <strong>dólares digitales</strong> siguen el valor del dólar, pero no son un depósito bancario asegurado. Una <strong>bóveda</strong> pone esos dólares a trabajar y añade otra capa de riesgo: importa entender de dónde salen los intereses, no solo el porcentaje. Y <strong>Bitcoin</strong> es un precio que puede subir o bajar mucho: no sustituye el dinero de la próxima factura.</p>
    <p>Los rendimientos son variables y no están garantizados. Puede haber pérdidas por cambios de precio, fallas de código o ataques, y puedes perder parte o todo lo depositado.</p>
  </section>

  <section><h2>Cómo encaja Bóveda Market, sin mezclar los bolsillos</h2>
    <p>Bóveda Market es una app sin custodia: tu dinero está en tu propia billetera y solo tu firma lo mueve. Entras con Google, puedes activar el Piloto automático y retirar cuando quieras. Esas facilidades no convierten el rendimiento en algo seguro.</p>
    <p>Yo empezaría separando propósitos: dinero de emergencia con acceso comprobado, dinero para metas cercanas y, si corresponde, una cantidad pequeña para invertir cuyo riesgo puedas asumir. Para repasar conceptos, lee <Link to="/blog/dolares-digitales-en-el-celular">por qué algunas personas guardan dólares en el celular</Link>, <Link to="/blog/autocustodia-llave-inteligente">qué significa realmente la autocustodia</Link> y <Link to="/blog/piscina-de-liquidez-explicada">cómo funciona una piscina de liquidez</Link>.</p>
  </section>

  <section><h2>Primero tranquilidad; después, posibilidades</h2>
    <p>Mariela no tiene que escoger entre arreglar su carro y pensar en el futuro. Solo necesita darle una tarea distinta a cada parte de su dinero. Ahorrar e invertir pueden ir juntos, siempre que cada uno esté en su bolsillo.</p>
  </section>
</>;

const EN = <>
  <p>Mariela is waiting for her coffee at the café when a message from her mechanic arrives: the car needs repairs before it can get back on the road.</p>
  <p>“I have some money set aside, but I was thinking about buying Bitcoin,” she tells her brother Joel.</p>
  <p>“And how will you get to work tomorrow?” he asks.</p>
  <p>Mariela isn't choosing between being bold or cautious. She's trying to make the same money solve two different things: a problem this week and a goal years away. I'm Sofía Holdd, and that's where the difference between <strong>saving</strong> and <strong>investing</strong> begins.</p>

  <section><h2>Headlines watch the market; your search watches your life</h2>
    <p>The <Source href={YAHOO}>Yahoo Finance personal finance section</Source> is full of news about prices going up and down. On <Source href={GOOGLE_EN}>Google Trends</Source>, however, you can explore much more basic searches, like “saving vs investing” or “emergency fund”.</p>
    <p>That's the contrast: the headline talks about the market; the person asks what to do with what they can set aside from their next paycheck.</p>
  </section>

  <section><h2>Saving is stocking the pantry; investing is planting</h2>
    <p>The pantry holds what you may need soon. A garden takes time and care: it may produce later, but it doesn't replace the water you need today.</p>
    <p><strong>Saving</strong> is setting money aside to use later; for emergencies, what matters is keeping it whole and at hand. <strong>Investing</strong> is exposing money to risk in search of a future gain: you can win, but you can also lose.</p>
    <CompareTable cols={["Priority", "Key question"]} rows={[
      { label: "Emergency savings", cells: ["Available and whole", "Can I pay something urgent without selling at a loss?"] },
      { label: "Savings for a near purchase", cells: ["Stability and timing", "Will all the money be there when it's time to pay?"] },
      { label: "Investing for a distant goal", cells: ["Possible growth", "Can I handle losses and wait with no guarantees?"] },
    ]} />
  </section>

  <section><h2>Time matters, but it isn't magic</h2>
    <p>An emergency can be a car repair, a medical deductible or expenses after a power outage. That money needs to reach whoever is charging you, fast. It's not enough for a screen to say “available”: check whether you need to convert, transfer or wait, and what it costs.</p>
    <Checklist title="Sofía's questions" items={[
      "What is this money for? Name it: emergency, tuition, home or retirement.",
      "When might I need it? Include the chance of needing it sooner than planned.",
      "What loss can I handle without leaving bills unpaid?",
    ]} />
    <p>If you have expensive debt, compare its cost before taking on more risk. Waiting many years doesn't guarantee getting an investment back either.</p>
  </section>
  <p>Before investing, build your cushion: <Link to="/en/blog/emergency-fund-at-40-starting-from-zero">how to build an emergency fund at 40 starting from zero</Link>.</p>
  <p>Want to start without the tech headaches? Read <Link to="/en/blog/bitcoin-without-crypto-know-how-reserve-from-20">how to build your Bitcoin reserve from $20 without crypto know-how</Link>.</p>
  <Callout>An emergency shouldn't be how you discover how much risk you took.</Callout>

  <section><h2>Digital dollars, vaults and Bitcoin are not the same</h2>
    <p><strong>Digital dollars</strong> track the dollar's value, but they aren't an insured bank deposit. A <strong>vault</strong> puts those dollars to work and adds another layer of risk: understanding where the interest comes from matters, not just the percentage. And <strong>Bitcoin</strong> is a price that can rise or fall a lot: it doesn't replace the money for your next bill.</p>
    <p>Yields are variable and not guaranteed. There can be losses from price changes, code failures or attacks, and you can lose part or all of what you deposit.</p>
  </section>

  <section><h2>Where Bóveda Market fits, without mixing pockets</h2>
    <p>Bóveda Market is a non-custodial app: your money sits in your own wallet and only your signature moves it. You sign in with Google, can turn on Autopilot and withdraw whenever you want. Those conveniences don't make the yield safe.</p>
    <p>I'd start by separating purposes: emergency money with proven access, money for near goals and, if it fits, a small amount to invest whose risk you can accept. To review the basics, read <Link to="/en/blog/digital-dollars-on-your-phone">why some people keep dollars on their phone</Link>, <Link to="/en/blog/what-is-self-custody-crypto">what self-custody really means</Link> and <Link to="/en/blog/crypto-liquidity-pool-explained">how a liquidity pool works</Link>.</p>
  </section>

  <section><h2>Peace of mind first; possibilities after</h2>
    <p>Mariela doesn't have to choose between fixing her car and thinking about the future. She just needs to give each part of her money a different job. Saving and investing can go together, as long as each stays in its own pocket.</p>
  </section>
</>;
