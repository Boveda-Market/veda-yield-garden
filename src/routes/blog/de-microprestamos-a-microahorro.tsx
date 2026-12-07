import { createFileRoute, Link } from "@tanstack/react-router";
import { PostLayout, postHead } from "@/components/blog-layout";
import { BarChart, Callout, Checklist, CompareTable, StatCards } from "@/components/blog-visuals";

const P = "/blog/de-microprestamos-a-microahorro";
export const Route = createFileRoute("/blog/de-microprestamos-a-microahorro")({ staticData: { sitemap: true }, head: () => postHead("es", P), component: Page });

const YF = "https://es-us.finanzas.yahoo.com/";
const YF_EN = "https://finance.yahoo.com/";
const GT_ES = "https://trends.google.com/trends/explore?q=pr%C3%A9stamo%20sin%20bur%C3%B3,adelanto%20de%20sueldo,dinero%20r%C3%A1pido";
const GT_EN = "https://trends.google.com/trends/explore?geo=US&q=cash%20advance%20app,payday%20loan,instant%20loan";
const CFPB = "https://www.consumerfinance.gov/ask-cfpb/what-are-the-costs-and-fees-for-a-payday-loan-en-1589/";
const CFPB_ROLL = "https://www.consumerfinance.gov/about-us/newsroom/cfpb-finds-four-out-of-five-payday-loans-are-rolled-over-or-renewed/";

const A = ({ href, children }: { href: string; children: string }) => <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>;

export function Page() {
  return <PostLayout path={P} es={ES} enBody={EN} />;
}

const ES = <>
  <p>«Son solo $100». Así empieza casi siempre. La app te aprueba en minutos, sin papeles, y el cargo parece pequeño: $15. Pero cuando toca ahorrar, pensamos al revés: «¿para qué guardo $20 si con eso no me hago rico?».</p>
  <p>Soy Sofía Holdd y hoy quiero mostrarte esa paradoja del dinero chico. Si tu bolsillo aguanta pagarle $15 a una app cada quincena, ese dinero existe. La única diferencia es para quién trabaja.</p>
  <section><h2>La matemática que nadie te explica</h2><p>Un cargo de $15 por cada $100 prestados a dos semanas parece poco. Pasado a una tasa anual, equivale a casi <strong>400%</strong>, según la agencia de protección al consumidor de EE. UU. (<A href={CFPB}>CFPB</A>).</p><p>Y la trampa no es el primer préstamo. Es el siguiente. La misma agencia encontró que <strong>4 de cada 5</strong> de estos préstamos se renuevan o se vuelven a pedir en menos de dos semanas (<A href={CFPB_ROLL}>CFPB</A>). Pagas el cargo, la deuda sigue igual y el reloj vuelve a empezar.</p></section>
  <StatCards items={[{ value: "~400%", label: "costo anual de un cargo de $15 por $100 a dos semanas, según la CFPB" }, { value: "4 de 5", label: "préstamos de este tipo se renuevan o se repiten en dos semanas, según la CFPB" }, { value: "$20", label: "para abrir tu Bóveda Bitcoin; luego aportas desde $0.50" }]} />
  <section><h2>Lo que buscamos en Google vs. lo que cuenta Yahoo Finanzas</h2><p>En <A href={GT_ES}>Google Trends</A> se repiten búsquedas como «préstamo sin buró», «adelanto de sueldo» y «dinero rápido», sobre todo a fin de mes. En <A href={YF}>Yahoo Finanzas</A>, mientras tanto, se celebra el crecimiento de las apps de crédito exprés y de adelantos de nómina.</p><p>Las dos pantallas cuentan la misma historia desde lados opuestos: lo que para uno es urgencia, para el otro es negocio.</p></section>
  <BarChart title="Ejemplo ilustrativo: $100 durante seis semanas" unit="$" bars={[
    { label: "Micropréstamo renovado 2 veces", value: 145, detail: "pagas en total", tone: "negative" },
    { label: "Lo que realmente recibiste", value: 100, detail: "el préstamo" },
    { label: "Esos $45 de cargos, ahorrados", value: 45, detail: "quedan para ti", tone: "highlight" },
  ]} note="Números inventados solo para explicar la idea, con un cargo de $15 cada dos semanas. No son datos de ninguna app real ni una promesa." />
  <section><h2>El giro: usar el dinero chico a tu favor</h2><p>El micropréstamo funciona porque los montos pequeños no asustan. Esa misma fuerza puede jugar para ti: un <strong>microahorro</strong> constante, de pocos dólares, que no duele pero se acumula.</p><p>La razón por la que mucha gente vuelve a pedir prestado es que no tiene ni $50 de colchón. Un colchón pequeño es lo que rompe el ciclo.</p></section>
  <section><h2>Microahorro en la Bóveda Bitcoin</h2><p>En la <Link to="/ahorro-bitcoin">Bóveda Bitcoin</Link> empiezas con $20 y después aportas desde $0.50, cuando te sobre algo. Tu depósito facilita los cambios de otras personas y cobra comisiones por cada intercambio: en lugar de pagar cargos, empiezas a cobrarlos.</p><p><strong>Sofía se encarga de tu cuenta:</strong> si el precio sube, el Piloto Automático reinvierte tus ganancias en la misma bóveda; si baja, las guarda en dólares disponibles en tu billetera. Todo queda en tu historial y en tus notificaciones, y tu dinero nunca sale de tu propia billetera. Te explicamos el mecanismo en <Link to="/guias/ganar-intereses-bitcoin">Cómo ganar intereses con Bitcoin</Link>.</p></section>
  <CompareTable highlight={1} cols={["El ciclo del micropréstamo", "Tu microahorro en Bóveda"]} rows={[
    { label: "Montos chicos", cells: ["Cargos de $15 que se repiten", "Aportes desde $0.50 que se suman"] },
    { label: "Quién cobra", cells: ["La app que te prestó", "Tu bóveda, por cada intercambio"] },
    { label: "A fin de mes", cells: ["Vuelves a pedir prestado", "Tienes un colchón propio"] },
    { label: "Tu tiempo", cells: ["Recordatorios de cobro", "Sofía se encarga de tu cuenta"] },
  ]} />
  <section><h2>Hablemos claro</h2><p>Si tienes un micropréstamo, tu prioridad es pagarlo: ninguna inversión te garantiza ganarle a un costo de 400% al año. No te recomendamos pedir prestado para invertir. Las comisiones de la bóveda son variables y no están garantizadas, y el precio de Bitcoin sube y baja: tu bóveda puede valer menos de lo que pusiste. Bóveda Market es un intermediario: no recibe ni custodia tu dinero. Abrir tu primera bóveda tiene un costo de activación y una reserva de operaciones, que ves antes de confirmar.</p><p>Si ya pediste un préstamo y no sabes qué hacer con él, lee <Link to="/blog/prestamo-rapido-no-lo-quemes-bitcoin">¿Préstamo rápido? No lo quemes</Link>. Y si quieres entender por qué tanta gente ahorra en dólares desde el celular, mira <Link to="/blog/dolares-digitales-en-el-celular">Dólares digitales en el celular</Link>.</p></section>
  <p>Para no volver a pedir prestado, aprende <Link to="/blog/fondo-de-emergencia-a-los-40-empezar-de-cero">cómo crear tu primer colchón de $100 y $500</Link>.</p>
  <section><h2>El plan de Sofía para cambiar de lado</h2><Checklist title="4 pasos para dejar de pagar y empezar a cobrar" items={["Paga primero el micropréstamo y no aceptes renovarlo.", "Anota cuánto pagabas en cargos: ese es tu monto de microahorro.", "Abre tu Bóveda Bitcoin desde $20 y aporta desde $0.50 cuando puedas.", "Deja que el Piloto Automático trabaje y revisa tu historial cuando quieras."]} /><Callout>El dinero chico nunca fue chico. Solo trabajaba para otro.</Callout></section>
</>;

const EN = <>
  <p>"It's only $100." That's how it almost always starts. The app approves you in minutes, no paperwork, and the fee looks small: $15. But when it's time to save, we think the opposite: "why put away $20 if that won't make me rich?"</p>
  <p>I'm Sofía Holdd, and today I want to show you that small-money paradox. If your budget can handle paying an app $15 every two weeks, that money exists. The only difference is who it works for.</p>
  <section><h2>The math nobody explains</h2><p>A $15 fee for every $100 borrowed for two weeks sounds small. As a yearly rate, it's almost <strong>400%</strong>, according to the U.S. Consumer Financial Protection Bureau (<A href={CFPB}>CFPB</A>).</p><p>And the trap isn't the first loan. It's the next one. The same agency found that <strong>4 out of 5</strong> of these loans are rolled over or taken again within two weeks (<A href={CFPB_ROLL}>CFPB</A>). You pay the fee, the debt stays the same and the clock starts again.</p></section>
  <StatCards items={[{ value: "~400%", label: "yearly cost of a $15 fee per $100 for two weeks, according to the CFPB" }, { value: "4 of 5", label: "loans like these are rolled over or repeated within two weeks, according to the CFPB" }, { value: "$20", label: "to open your Bitcoin Vault; then add from $0.50" }]} />
  <section><h2>What we search on Google vs. what Yahoo Finance reports</h2><p>On <A href={GT_EN}>Google Trends</A>, searches like "cash advance app", "payday loan" and "instant loan" keep coming back, especially at the end of the month. Meanwhile, <A href={YF_EN}>Yahoo Finance</A> celebrates the growth of express-credit and paycheck-advance apps.</p><p>Both screens tell the same story from opposite sides: what is urgency for one is business for the other.</p></section>
  <BarChart title="Illustrative example: $100 over six weeks" unit="$" bars={[
    { label: "Microloan rolled over twice", value: 145, detail: "total you pay", tone: "negative" },
    { label: "What you actually received", value: 100, detail: "the loan" },
    { label: "Those $45 in fees, saved", value: 45, detail: "stay with you", tone: "highlight" },
  ]} note="Made-up numbers only to explain the idea, with a $15 fee every two weeks. Not data from any real app and not a promise." />
  <section><h2>The twist: make small money work for you</h2><p>Microloans work because small amounts don't scare anyone. That same force can work for you: steady <strong>micro-savings</strong> of a few dollars that don't hurt but add up.</p><p>The reason many people borrow again is that they don't even have a $50 cushion. A small cushion is what breaks the cycle.</p></section>
  <section><h2>Micro-savings in the Bitcoin Vault</h2><p>With the <Link to="/en/bitcoin-savings">Bitcoin Vault</Link> you start with $20 and then add from $0.50 whenever you have something left over. Your deposit helps other people trade and collects fees on every exchange: instead of paying fees, you start earning them.</p><p><strong>Sofía takes care of your account:</strong> when the price goes up, Autopilot reinvests your earnings in the same vault; when it goes down, it keeps them as available dollars in your wallet. Everything shows in your history and notifications, and your money never leaves your own wallet. We explain how it works in <Link to="/en/guides/earn-interest-on-bitcoin">How to earn interest on Bitcoin</Link>.</p></section>
  <CompareTable highlight={1} cols={["The microloan cycle", "Your micro-savings in Bóveda"]} rows={[
    { label: "Small amounts", cells: ["$15 fees that repeat", "Deposits from $0.50 that add up"] },
    { label: "Who earns", cells: ["The app that lent to you", "Your vault, on every exchange"] },
    { label: "At month's end", cells: ["You borrow again", "You have your own cushion"] },
    { label: "Your time", cells: ["Payment reminders", "Sofía takes care of your account"] },
  ]} />
  <section><h2>Let's be clear</h2><p>If you have a microloan, your priority is paying it off: no investment guarantees beating a 400% yearly cost. We don't recommend borrowing to invest. Vault fees are variable and not guaranteed, and the price of Bitcoin goes up and down: your vault can be worth less than you put in. Bóveda Market is an intermediary: it does not receive or hold your money. Opening your first vault has an activation cost and an operations reserve, which you see before confirming.</p><p>If you already took a loan and don't know what to do with it, read <Link to="/en/blog/quick-loan-dont-burn-it-bitcoin">Quick loan? Don't burn it</Link>. And to understand why so many people save in dollars from their phone, see <Link to="/en/blog/digital-dollars-on-your-phone">Digital dollars on your phone</Link>.</p></section>
  <p>To stop borrowing for good, learn <Link to="/en/blog/emergency-fund-at-40-starting-from-zero">how to build your first $100 and $500 cushion</Link>.</p>
  <section><h2>Sofía's plan to switch sides</h2><Checklist title="4 steps to stop paying and start earning" items={["Pay off the microloan first and don't accept a rollover.", "Write down what you paid in fees: that's your micro-savings amount.", "Open your Bitcoin Vault from $20 and add from $0.50 when you can.", "Let Autopilot work and check your history whenever you want."]} /><Callout>Small money was never small. It was just working for someone else.</Callout></section>
</>;
