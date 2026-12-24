import { Link } from "@tanstack/react-router";
import { PostLayout, postHead } from "@/components/blog-layout";
import { Callout, Checklist, CompareTable, StatCards } from "@/components/blog-visuals";

const P = "/blog/piscina-de-liquidez-explicada";


const YAHOO = "https://finance.yahoo.com/topic/crypto/";
const GOOGLE_ES = "https://trends.google.com/trends/explore?q=liquidity%20pool,piscina%20de%20liquidez";
const GOOGLE_EN = "https://trends.google.com/trends/explore?q=liquidity%20pool,crypto%20liquidity%20pool%20explained";
const Source = ({ href, children }: { href: string; children: string }) => <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>;

export function Page() { return <PostLayout path={P} es={ES} enBody={EN} />; }

const ES = <>
  <p>Imagina la casa de cambio de un aeropuerto. Llega un viajero con dólares y necesita otra moneda ya, sin esperar a encontrar a alguien que quiera hacer el cambio contrario. La ventanilla lo resuelve al instante porque tiene <strong>una reserva de ambas monedas</strong>. A cambio, cobra una pequeña comisión.</p>
  <p>Soy Sofía Holdd. Una <strong>piscina de liquidez</strong> (en inglés, <em>liquidity pool</em>) funciona de forma parecida: es una reserva compartida de dos monedas digitales que permite a cualquiera intercambiarlas al momento. Quienes aportan esa reserva cobran parte de las comisiones de cada cambio.</p>

  <section><h2>Yahoo habla de miles de millones; Google pregunta «¿qué es esto?»</h2>
    <p>En la <Source href={YAHOO}>sección de criptomonedas de Yahoo Finanzas</Source> aparecen a menudo cifras enormes de volumen negociado en mercados digitales sin bancos de por medio. Mientras tanto, en <Source href={GOOGLE_ES}>Google Trends</Source> se puede explorar el interés por búsquedas como «liquidity pool»: personas que oyen el término y quieren entenderlo sin un curso de programación.</p>
    <p>Ese contraste dice mucho: los titulares hablan del tamaño del mercado, pero la pregunta de la mayoría es más sencilla. ¿Qué hace mi dinero ahí dentro y de dónde salen las ganancias?</p>
  </section>

  <section><h2>¿Qué es una piscina de liquidez, en palabras simples?</h2>
    <p>Es un fondo común con dos monedas, por ejemplo dólares digitales y Bitcoin. Cuando alguien quiere cambiar dólares por Bitcoin, deja sus dólares en la piscina y se lleva Bitcoin. Un programa calcula el precio automáticamente según cuánto hay de cada moneda.</p>
    <p>Las personas que ponen el dinero se llaman <strong>proveedores de liquidez</strong>. Son, literalmente, los dueños de la ventanilla. Cada intercambio paga una comisión, y esa comisión se reparte entre ellos según cuánto aportó cada uno.</p>
  </section>
  <Callout>No ganas porque el precio suba: cobras porque otros usan tu reserva para cambiar.</Callout>

  <section><h2>¿De dónde salen los intereses?</h2>
    <p>De la actividad. Más intercambios significan más comisiones. Por eso el rendimiento anual que ves en una bóveda es una <strong>estimación variable</strong>: se calcula con las comisiones recientes y cambia todos los días. No es un sueldo fijo ni una promesa.</p>
    <StatCards items={[
      { value: "Reserva", label: "Dos monedas en un fondo común que otros usan para cambiar." },
      { value: "Comisión", label: "Cada intercambio paga un pequeño cargo a quienes aportaron." },
      { value: "Variable", label: "Más movimiento, más comisiones; poco movimiento, menos." },
    ]} />
  </section>

  <section><h2>Comprar y esperar frente a ser la ventanilla</h2>
    <CompareTable cols={["Comprar y esperar", "Aportar liquidez"]} rows={[
      { label: "Cómo ganas", cells: ["Solo si el precio sube y vendes", "Con comisiones de cada intercambio"] },
      { label: "Días tranquilos", cells: ["Nada pasa", "Las comisiones siguen llegando si hay actividad"] },
      { label: "Si el precio cae", cells: ["Pierdes valor", "También pierdes valor, aunque las comisiones lo amortiguan en parte"] },
      { label: "Atención que pide", cells: ["Mirar la gráfica", "Mantener la posición en su rango de precios"] },
    ]} />
  </section>

  <section><h2>Los riesgos, sin rodeos</h2>
    <p>Aportar liquidez no es magia. Si el precio de una moneda se mueve mucho, la piscina se reequilibra y puedes terminar con más de la moneda que bajó. Ese efecto se llama <strong>pérdida impermanente</strong>, y las comisiones no siempre la compensan.</p>
    <p>Muchas piscinas modernas usan <Link to="/blog/liquidez-concentrada">liquidez concentrada</Link>: tu dinero trabaja solo dentro de un rango de precios. Dentro del rango cobra más; fuera de él deja de cobrar hasta que se ajusta. Y como cualquier activo digital, existen riesgos del propio programa y de las monedas que contiene.</p>
  </section>

  <section><h2>Cómo lo simplifica una bóveda inteligente</h2>
    <p>En Bóveda Market, una bóveda inteligente es tu propia posición en una piscina de liquidez, abierta desde tu celular con dólares y sin programar nada. Bóveda Market es solo la interfaz intermediaria: no custodia tu dinero y no garantiza resultados.</p>
    <p>El Piloto Automático, si lo activas y se cumplen sus condiciones, recentra tu posición cuando el precio sale del rango y reinvierte las ganancias en la misma bóveda, suba o baje el precio. No elimina las pérdidas, pero te ahorra vigilar la gráfica todo el día. Para empezar, lee <Link to="/guias/ganar-intereses-bitcoin">Cómo funcionan los intereses en la bóveda Bitcoin</Link> y <Link to="/guias/que-es-usdc">Qué son los dólares digitales</Link>.</p>
  </section>

  <section><h2>Antes de aportar tu primer dólar</h2>
    <Checklist title="Lista de Sofía" items={[
      "Usa dinero que no necesitas para tus gastos de este mes.",
      "Mira el rendimiento como una estimación que cambia, no como una promesa.",
      "Entiende que el valor de tu posición sube y baja con el precio de las monedas.",
      "Empieza con poco y aprende a retirar antes de aportar más.",
    ]} />
    <p>Si todavía te seduce la idea de hacerte rico de golpe, lee <Link to="/blog/mito-hacerse-millonario-cripto-leyes">El mito de hacerse millonario de un día para otro</Link>, y para comparar opciones, <Link to="/blog/sitios-secretos-dinero-dolares-digitales">Sitios para ganar dinero con dólares digitales</Link>. Ser la ventanilla no es emocionante como una apuesta, y justamente por eso tiene sentido.</p>
  </section>
  <section><h2>Preguntas frecuentes sobre los pools de liquidez</h2>
    <h3 className="font-semibold">¿De dónde salen las comisiones de un pool de liquidez?</h3>
    <p>De las personas que intercambian una moneda por otra dentro del pool. Cada intercambio paga una comisión, y esa comisión se reparte entre quienes aportaron los fondos, según su participación.</p>
    <h3 className="font-semibold">¿Puedo perder dinero en un pool de liquidez?</h3>
    <p>Sí. Si el precio de una de las monedas cambia mucho, tu posición puede valer menos que si solo las hubieras guardado. Las comisiones ayudan, pero no siempre compensan esa diferencia.</p>
    <h3 className="font-semibold">¿Cómo elegir un pool de liquidez?</h3>
    <p>Mira qué monedas contiene, cuánto se intercambia en relación con los fondos depositados y si entiendes cómo retirar. Un rendimiento alto suele venir con más movimiento de precio y más riesgo.</p>
  </section>
</>;

const EN = <>
  <p>Picture an airport currency exchange. A traveler arrives with dollars and needs another currency right now, without waiting for someone who wants the opposite trade. The booth solves it instantly because it holds <strong>a reserve of both currencies</strong>. In return, it charges a small fee.</p>
  <p>I'm Sofía Holdd. A <strong>liquidity pool</strong> works in a similar way: it's a shared reserve of two digital currencies that lets anyone swap between them instantly. The people who supply that reserve earn part of the fees from every swap.</p>

  <section><h2>Yahoo talks billions; Google asks “what is this?”</h2>
    <p>The <Source href={YAHOO}>Yahoo Finance crypto section</Source> often features huge trading volume figures from digital markets with no banks in the middle. Meanwhile, <Source href={GOOGLE_EN}>Google Trends</Source> lets you explore interest in searches like “crypto liquidity pool explained”: people who heard the term and want to understand it without a coding course.</p>
    <p>That contrast says a lot: headlines talk about market size, but most people's question is simpler. What does my money do in there, and where do the earnings come from?</p>
  </section>

  <section><h2>What is a liquidity pool, in plain words?</h2>
    <p>It's a shared fund holding two currencies, for example digital dollars and Bitcoin. When someone wants to swap dollars for Bitcoin, they leave their dollars in the pool and take Bitcoin. A program sets the price automatically based on how much of each currency is inside.</p>
    <p>The people who put money in are called <strong>liquidity providers</strong>. They are, literally, the owners of the booth. Every swap pays a fee, and that fee is shared among them according to how much each contributed.</p>
  </section>
  <Callout>You don't earn because the price goes up: you earn because others use your reserve to swap.</Callout>

  <section><h2>Where does the interest come from?</h2>
    <p>From activity. More swaps mean more fees. That's why the annual yield you see on a vault is a <strong>variable estimate</strong>: it's based on recent fees and changes every day. It is not a fixed salary or a promise.</p>
    <StatCards items={[
      { value: "Reserve", label: "Two currencies in a shared fund that others use to swap." },
      { value: "Fee", label: "Every swap pays a small charge to those who contributed." },
      { value: "Variable", label: "More activity, more fees; little activity, fewer." },
    ]} />
  </section>

  <section><h2>Buying and waiting versus being the booth</h2>
    <CompareTable cols={["Buy and wait", "Provide liquidity"]} rows={[
      { label: "How you earn", cells: ["Only if the price rises and you sell", "From fees on every swap"] },
      { label: "Quiet days", cells: ["Nothing happens", "Fees keep arriving if there's activity"] },
      { label: "If the price falls", cells: ["You lose value", "You also lose value, though fees partly cushion it"] },
      { label: "Attention needed", cells: ["Watching the chart", "Keeping the position within its price range"] },
    ]} />
  </section>

  <section><h2>The risks, straight up</h2>
    <p>Providing liquidity is not magic. If one currency's price moves a lot, the pool rebalances and you may end up holding more of the currency that fell. That effect is called <strong>impermanent loss</strong>, and fees don't always make up for it.</p>
    <p>Many modern pools use <Link to="/en/blog/concentrated-liquidity">concentrated liquidity</Link>: your money works only within a price range. Inside the range it earns more; outside it stops earning until it's adjusted. And like any digital asset, there are risks in the program itself and in the currencies it holds.</p>
  </section>

  <section><h2>How a smart vault makes it simple</h2>
    <p>At Bóveda Market, a smart vault is your own position in a liquidity pool, opened from your phone with dollars and no coding. Bóveda Market is only the intermediary interface: it does not hold your money and does not guarantee results.</p>
    <p>Autopilot, if you turn it on and its conditions are met, recenters your position when the price leaves the range and reinvests earnings in the same vault, whether the price rises or falls. It doesn't eliminate losses, but it saves you from watching the chart all day. To get started, read <Link to="/en/guides/earn-interest-on-bitcoin">How interest works in the Bitcoin vault</Link>.</p>
  </section>

  <section><h2>Before you add your first dollar</h2>
    <Checklist title="Sofía's checklist" items={[
      "Use money you don't need for this month's expenses.",
      "Treat the yield as a changing estimate, not a promise.",
      "Understand that your position's value rises and falls with coin prices.",
      "Start small and learn how to withdraw before adding more.",
    ]} />
    <p>If the idea of getting rich all at once still tempts you, read <Link to="/en/blog/myth-getting-rich-overnight-crypto-laws">The myth of getting rich overnight</Link>, and to compare options, <Link to="/en/blog/secret-sites-make-money-digital-dollars">Sites to make money with digital dollars</Link>. Being the booth isn't as thrilling as a bet, and that's exactly why it makes sense.</p>
  </section>
  <section><h2>Crypto liquidity pool FAQ</h2>
    <h3 className="font-semibold">Where do liquidity pool fees come from?</h3>
    <p>From people swapping one currency for another inside the pool. Each swap pays a fee, and that fee is shared among those who supplied the funds, in proportion to their share.</p>
    <h3 className="font-semibold">Can I lose money in a liquidity pool?</h3>
    <p>Yes. If the price of one currency moves a lot, your position can be worth less than if you had simply held both. Fees help, but they do not always make up the difference.</p>
    <h3 className="font-semibold">How do I choose a liquidity pool?</h3>
    <p>Look at which currencies it holds, how much is traded relative to the funds deposited, and whether you understand how to withdraw. A high yield usually comes with more price movement and more risk.</p>
  </section>
</>;
