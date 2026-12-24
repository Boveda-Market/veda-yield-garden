import { Link } from "@tanstack/react-router";
import { PostLayout, postHead } from "@/components/blog-layout";
import { Callout, Checklist, CompareTable, SofiaTip } from "@/components/blog-visuals";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

const P = "/blog/dolar-a-peso-colombiano";

export function Page() { return <PostLayout path={P} es={<Body en={false} />} enBody={<Body en />} />; }

function Body({ en }: { en: boolean }) { return <>
  <p><strong>{en ? "Short answer: the rate Google shows is the official reference (Colombia's TRM). What actually reaches Colombia is almost always less, because banks and remittance shops add fees and a hidden margin on the exchange rate." : "Respuesta corta: la tasa que muestra Google es la referencia oficial (la TRM de Colombia). Lo que de verdad llega a Colombia casi siempre es menos, porque bancos y remesadoras suman comisiones y un margen escondido en la tasa de cambio."}</strong></p>
  <Button asChild variant="outline" className="min-h-11"><Link to="/app">{en ? "Keep your dollars working" : "Pon tus dólares a trabajar"}<ArrowRight aria-hidden /></Link></Button>

  <h2>{en ? "USD to Colombian peso: TRM vs. the rate you actually get" : "Dólar a peso colombiano: la TRM frente a la tasa que te dan"}</h2>
  <p>{en ? "The TRM (Tasa Representativa del Mercado) is the daily average calculated and published by Colombia's financial authorities. It is a reference, not a price anyone is obliged to give you. Each bank or remittance company sets its own rate, usually below the TRM, and the difference is profit for them." : "La TRM (Tasa Representativa del Mercado) es el promedio diario que calculan y publican las autoridades financieras de Colombia. Es una referencia, no un precio que alguien esté obligado a darte. Cada banco o remesadora fija su propia tasa, normalmente por debajo de la TRM, y esa diferencia es ganancia para ellos."} <a href="https://www.banrep.gov.co/es/estadisticas/trm" target="_blank" rel="noopener noreferrer">{en ? "Official TRM — Banco de la República" : "TRM oficial — Banco de la República"}</a>.</p>

  <h2>{en ? "Quick math: what a 4% cost looks like" : "Cálculo rápido: cuánto es un costo del 4%"}</h2>
  <p>{en ? "Illustrative example with a rate of 4,000 pesos per dollar (not today's rate):" : "Ejemplo ilustrativo con una tasa de 4,000 pesos por dólar (no es la tasa de hoy):"}</p>
  <CompareTable cols={en ? ["You send", "At the reference rate", "If 4% is lost on the way"] : ["Envías", "A la tasa de referencia", "Si se pierde un 4% en el camino"]} rows={[
    { label: "$100", cells: ["400,000 COP", "384,000 COP"] },
    { label: "$500", cells: ["2,000,000 COP", "1,920,000 COP"] },
    { label: "$1,000", cells: ["4,000,000 COP", "3,840,000 COP"] },
  ]} />
  <p>{en ? "On $1,000 that is 160,000 pesos your family doesn't receive. Always compare the final amount in pesos, not the advertised fee." : "En $1,000 son 160,000 pesos que tu familia no recibe. Compara siempre la cantidad final en pesos, no la comisión anunciada."}</p>

  <h2>{en ? "Ways to send from Puerto Rico" : "Formas de enviar desde Puerto Rico"}</h2>
  <CompareTable cols={en ? ["Cost", "Speed", "Watch out for"] : ["Costo", "Rapidez", "Ojo con"]} rows={en ? [
    { label: "International bank wire", cells: ["High fixed fee", "1–5 business days", "Intermediary bank fees"] },
    { label: "Remittance counter", cells: ["Fee + rate margin", "Minutes to hours", "Rate well below the TRM"] },
    { label: "PR debit card at a Colombian ATM", cells: ["Foreign transaction fee + ATM fee", "Immediate", "Accepting the ATM's own conversion"] },
    { label: "Remittance app", cells: ["Usually lower", "Minutes to a day", "Compare the final amount in pesos"] },
  ] : [
    { label: "Transferencia bancaria internacional", cells: ["Cargo fijo alto", "1–5 días hábiles", "Cargos de bancos intermediarios"] },
    { label: "Remesadora en ventanilla", cells: ["Comisión + margen en la tasa", "Minutos a horas", "Tasa muy por debajo de la TRM"] },
    { label: "Tarjeta de PR en cajero de Colombia", cells: ["Cargo internacional + cargo del cajero", "Al momento", "Aceptar la conversión del propio cajero"] },
    { label: "App de remesas", cells: ["Suele ser más bajo", "Minutos a un día", "Comparar la cantidad final en pesos"] },
  ]} />
  <p>{en ? <>More on comparing services: <Link to="/en/blog/send-money-puerto-rico-dominican-republic-colombia">How to send money from Puerto Rico to the Dominican Republic and Colombia</Link>.</> : <>Más sobre cómo comparar servicios: <Link to="/blog/enviar-dinero-puerto-rico-republica-dominicana-colombia">Cómo enviar dinero de Puerto Rico a República Dominicana y Colombia</Link>.</>}</p>
  <Callout>{en ? "At a Colombian ATM, if the screen offers to charge you «in dollars» with its own conversion, choose to be charged in pesos. The ATM's conversion is usually worse than your card's." : "En un cajero de Colombia, si la pantalla te ofrece cobrarte «en dólares» con su propia conversión, elige que te cobre en pesos. La conversión del cajero suele ser peor que la de tu tarjeta."}</Callout>

  <h2>{en ? "While you wait to send: keep the money working" : "Mientras llega el día de enviar: pon el dinero a trabajar"}</h2>
  <p>{en ? "Many families set aside money for weeks before a remittance, a trip or a payment in Colombia. Instead of leaving it still, in Bóveda Market you can keep it in digital dollars (USDC) in your own wallet and put part of it in a vault that receives a variable share of exchange fees. When it's time to send, you withdraw your dollars and use the service you prefer." : "Muchas familias apartan dinero durante semanas antes de una remesa, un viaje o un pago en Colombia. En vez de dejarlo quieto, en Bóveda Market puedes guardarlo en dólares digitales (USDC) en tu propia billetera y poner una parte en una bóveda que recibe una porción variable de los cargos por intercambio. Cuando llegue el momento de enviar, retiras tus dólares y usas el servicio que prefieras."} <Link to={en ? "/en/blog/high-yield-savings-puerto-rico" : "/blog/cuentas-alto-rendimiento-puerto-rico"}>{en ? "High-yield savings in Puerto Rico" : "Cuentas de alto rendimiento en Puerto Rico"}</Link></p>
  <Callout>{en ? "Bóveda Market does not send money to Colombia or convert to pesos. Digital dollars are issued by a private company and are not a bank deposit; there is no FDIC or COSSEC insurance. Vault earnings are variable, may be zero, and your vault can be worth less than what you put in." : "Bóveda Market no envía dinero a Colombia ni lo cambia a pesos. Los dólares digitales los emite una empresa privada y no son un depósito bancario; no tienen seguro de la FDIC ni de COSSEC. Las ganancias de una bóveda son variables, pueden ser cero y tu bóveda puede valer menos de lo que pusiste."}</Callout>
  <SofiaTip kicker={en ? "Sofía's take" : "El consejo de Sofía"}>{en ? "Before sending, check the TRM and ask each service: «how many pesos arrive exactly?». The one with the biggest final number wins, whatever its ads say." : "Antes de enviar, mira la TRM y pregúntale a cada servicio: «¿cuántos pesos llegan exactamente?». Gana el que dé el número final más grande, digan lo que digan sus anuncios."}</SofiaTip>

  <h2>{en ? "Send without losing money in 3 steps" : "Envía sin perder dinero en 3 pasos"}</h2>
  <Checklist title={en ? "Before you send" : "Antes de enviar"} items={en ? [
    "Check today's official TRM.",
    "Compare the final amount in pesos with at least two services.",
    "Until the day you send, keep the money in digital dollars and review the live quote before putting part of it in a vault.",
  ] : [
    "Revisa la TRM oficial del día.",
    "Compara la cantidad final en pesos en al menos dos servicios.",
    "Hasta el día del envío, guarda el dinero en dólares digitales y revisa la cotización actual antes de poner una parte en una bóveda.",
  ]} />
  <h2>{en ? "USD to Colombian peso FAQ" : "Preguntas frecuentes sobre el dólar y el peso colombiano"}</h2>
  <h3 className="font-semibold">{en ? "What is the TRM?" : "¿Qué es la TRM?"}</h3>
  <p>{en ? <>It is Colombia's official daily reference rate between the dollar and the peso. It is an average of market trades, not a price any service must give you.</> : <>Es la tasa de referencia oficial diaria entre el dólar y el peso en Colombia. Es un promedio de las operaciones del mercado, no un precio que un servicio deba darte.</>}</p>
  <h3 className="font-semibold">{en ? "Why do I get less than the official rate?" : "¿Por qué recibo menos que la tasa oficial?"}</h3>
  <p>{en ? <>Because each bank or remittance service sets its own rate below the TRM and may add a fee. That gap is its margin.</> : <>Porque cada banco o remesadora fija su propia tasa por debajo de la TRM y puede sumar una comisión. Esa diferencia es su margen.</>}</p>
  <h3 className="font-semibold">{en ? "How do I compare the total cost of a transfer?" : "¿Cómo comparo el costo total de un envío?"}</h3>
  <p>{en ? <>Ask each service how many pesos arrive for the same amount of dollars, and pick the largest final figure. If you use Coinbase from Colombia, read <Link to="/en/blog/coinbase-colombia-cbbtc-guide">the Coinbase in Colombia guide</Link>.</> : <>Pregunta a cada servicio cuántos pesos llegan por la misma cantidad de dólares y elige la cifra final más alta. Si usas Coinbase desde Colombia, lee <Link to="/blog/coinbase-colombia-guia-boveda-bitcoin">la guía de Coinbase en Colombia</Link>.</>}</p>
  <p>{en ? <>Related: <Link to="/en/blog/saving-dollars-from-colombia">Saving in dollars from Colombia</Link> · <Link to="/en/blog/bitcoin-to-us-dollar-exchange">Convert Bitcoin to dollars</Link> · <Link to="/en/blog/withdraw-bitcoin-to-cash-app">Withdraw to Cash App</Link></> : <>Relacionado: <Link to="/blog/ahorrar-en-dolares-desde-colombia">Ahorrar en dólares desde Colombia</Link> · <Link to="/blog/cambio-de-bitcoin-a-dolar">Convertir Bitcoin a dólares</Link> · <Link to="/blog/retirar-bitcoin-a-cash-app">Retirar a Cash App</Link></>}</p>
  <Button asChild className="min-h-11"><Link to="/app">{en ? "Open your vault" : "Abrir tu bóveda"}<ArrowRight aria-hidden /></Link></Button>
</>; }
