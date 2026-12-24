import { Link } from "@tanstack/react-router";
import { PostLayout } from "@/components/blog-layout";
import { Callout, Checklist, CompareTable, SofiaTip } from "@/components/blog-visuals";

const P = "/blog/dolar-cripto-argentina-que-es-cotizacion-intereses";
const CIRCLE = "https://www.circle.com/usdc";
const BLS = "https://www.bls.gov/cpi/";

export function Page() { return <PostLayout path={P} es={<Body en={false} />} enBody={<Body en />} />; }

function Body({ en }: { en: boolean }) { return <>
  <p><strong>{en ? "Short answer: the crypto dollar is a digital dollar (such as USDC or USDT) designed to stay at 1 to 1 with the US dollar, and you can buy it any day, at any hour." : "Respuesta corta: el dólar cripto es un dólar digital (como USDC o USDT) diseñado para valer 1 a 1 con el dólar estadounidense, y lo puedes comprar cualquier día, a cualquier hora."}</strong> {en ? "It protects you from the peso losing value, but leaving it idle does not make it grow: the dollar also loses purchasing power over time. Here is what it is, why its rate changes and what you can do next." : "Te protege de que el peso pierda valor, pero dejarlo quieto no lo hace crecer: el dólar también pierde poder de compra con los años. Aquí te explico qué es, por qué cambia su cotización y qué puedes hacer después."}</p>

  <h2>{en ? "1. What the crypto dollar is" : "1. Qué es el dólar cripto"}</h2>
  <p>{en ? "In Argentina, “crypto dollar” is the everyday name for stablecoins: digital tokens backed by dollar reserves. USDC, for example, is issued by Circle, which publishes reports on its " : "En Argentina, «dólar cripto» es el nombre de todos los días para las monedas estables: fichas digitales respaldadas por reservas en dólares. USDC, por ejemplo, lo emite Circle, que publica informes sobre sus "}<a href={CIRCLE} target="_blank" rel="noopener noreferrer">{en ? "reserves" : "reservas"}</a>.{en ? <> They live in a digital wallet, not in a bank account. More in <Link to="/en/guides/what-is-usdc">what USDC is</Link>.</> : <> Viven en una billetera digital, no en una cuenta de banco. Más en <Link to="/guias/que-es-usdc">qué es USDC</Link>.</>}</p>

  <h2>{en ? "2. Crypto dollar rates in Argentina: the final price" : "2. Cotización del dólar cripto en Argentina: precio final"}</h2>
  <p>{en ? "The digital dollar aims to be worth one US dollar. What moves is the price in pesos: it depends on supply and demand on local platforms, and it trades 24/7, even on weekends and bank holidays. That is why it is usually close to other parallel rates but not identical. Before buying, compare the final price including platform fees, not only the headline rate." : "El dólar digital busca valer un dólar estadounidense. Lo que se mueve es su precio en pesos: depende de la oferta y la demanda en las plataformas locales y opera 24/7, incluso fines de semana y feriados. Por eso suele estar cerca de otras cotizaciones paralelas, pero no es idéntico. Antes de comprar, compara el precio final con las comisiones de la plataforma, no solo la cotización del titular."}</p>

  <h2>{en ? "3. The common mistake: buying it and leaving it idle" : "3. El error común: comprarlo y dejarlo quieto"}</h2>
  <p>{en ? "Many people buy crypto dollars and leave them on the exchange where they bought them. Two problems: the platform holds your money (if it freezes or closes, you depend on it), and a still dollar loses value to US inflation, which the " : "Mucha gente compra dólar cripto y lo deja en el exchange donde lo compró. Dos problemas: la plataforma tiene tu dinero (si congela o cierra, dependes de ella), y un dólar quieto pierde frente a la inflación de EE. UU., que la "}<a href={BLS} target="_blank" rel="noopener noreferrer">{en ? "US Bureau of Labor Statistics" : "Oficina de Estadísticas Laborales de EE. UU."}</a>{en ? " measures every month." : " mide cada mes."}</p>
  <p>{en ? <>Self-custody means the wallet is yours: see <Link to="/en/blog/what-is-self-custody-crypto">what self-custody means</Link>.</> : <>La autocustodia significa que la billetera es tuya: mira <Link to="/blog/autocustodia-llave-inteligente">qué significa la autocustodia</Link>.</>}</p>

  <h2>{en ? "4. Putting it to work in a smart vault" : "4. Ponerlo a trabajar en una bóveda inteligente"}</h2>
  <p>{en ? "In Bóveda you sign in with Google, without downloading anything, and your digital dollars stay in a wallet that you control. From $20 you can choose a smart vault: it places your dollars in a market where people trade, and part of the trading fees is added to your balance. You can withdraw whenever you want." : "En Bóveda entras con Google, sin descargar nada, y tus dólares digitales quedan en una billetera que controlas tú. Desde $20 puedes escoger una bóveda inteligente: coloca tus dólares en un mercado donde la gente hace intercambios, y parte de las comisiones de esos intercambios se suma a tu balance. Puedes retirar cuando quieras."}</p>
  <Callout>{en ? "The honest part: earnings are variable, not a fixed rate. There is no bank deposit insurance, and the value of a vault can go down when prices move. Use only money you can leave working." : "La parte honesta: las ganancias son variables, no una tasa fija. No hay seguro de depósitos bancario, y el valor de una bóveda puede bajar cuando los precios se mueven. Usa solo dinero que puedas dejar trabajando."}</Callout>

  <h2>{en ? "5. Cash dollars, USDC or a liquidity vault" : "5. Dólar billete, USDC o bóveda de liquidez"}</h2>
  <CompareTable cols={en ? ["Cash dollars", "On an exchange", "In a vault"] : ["Dólar billete", "En un exchange", "En una bóveda"]} highlight={2} rows={en ? [
    { label: "Who holds it", cells: ["You, at home", "The platform", "You, in your wallet"] },
    { label: "Earnings", cells: ["None", "Depends on the platform", "Variable, from trading fees"] },
    { label: "Main risk", cells: ["Theft or loss", "Freezes or closures", "Price moves, no insurance"] },
    { label: "Access", cells: ["Physical", "Platform hours and rules", "Any time"] },
  ] : [
    { label: "Quién lo tiene", cells: ["Tú, en casa", "La plataforma", "Tú, en tu billetera"] },
    { label: "Ganancias", cells: ["Ninguna", "Depende de la plataforma", "Variables, por comisiones"] },
    { label: "Riesgo principal", cells: ["Robo o pérdida", "Congelamientos o cierres", "Movimientos de precio, sin seguro"] },
    { label: "Acceso", cells: ["Físico", "Horarios y reglas de la plataforma", "Cuando quieras"] },
  ]} />

  <h2>{en ? "6. Before you start" : "6. Antes de empezar"}</h2>
  <Checklist title={en ? "Your quick checklist" : "Tu lista rápida"} items={en ? [
    "Compare the final peso price with fees on more than one platform.",
    "Move your digital dollars to a wallet you control.",
    "Start small, from $20, and review the total shown before confirming.",
    "Keep your emergency savings apart from money you put to work.",
  ] : [
    "Compara el precio final en pesos, con comisiones, en más de una plataforma.",
    "Pasa tus dólares digitales a una billetera que controles tú.",
    "Empieza poco, desde $20, y revisa el total mostrado antes de confirmar.",
    "Separa tu fondo de emergencia del dinero que pones a trabajar.",
  ]} />
  <p>{en ? <>Related reading: <Link to="/en/blog/dollars-on-your-phone-without-us-bank-account">dollars on your phone without a US bank account</Link> and <Link to="/en/blog/dollars-or-fixed-term-deposit">dollars or a fixed-term deposit</Link>.</> : <>Para seguir leyendo: <Link to="/blog/dolares-en-el-celular-sin-cuenta-en-estados-unidos">dólares en el celular sin cuenta en Estados Unidos</Link> y <Link to="/blog/dolares-o-plazo-fijo">dólares o plazo fijo</Link>.</>}</p>

  <SofiaTip kicker={en ? "Sofía’s tip" : "Consejo de Sofía"}>{en ? <>Already have crypto dollars? <Link to="/app">Open the App</Link>, sign in with Google and explore a vault from $20. Check the numbers before confirming, and keep only what you can afford to put at risk.</> : <>¿Ya tienes dólar cripto? <Link to="/app">Abre el App</Link>, entra con Google y explora una bóveda desde $20. Revisa los números antes de confirmar y pon solo lo que puedas arriesgar.</>}</SofiaTip>

  <section><h2>{en ? "Argentina crypto dollar FAQ" : "Preguntas frecuentes sobre el dólar cripto en Argentina"}</h2>
    <h3>{en ? "Why does the crypto dollar rate change?" : "¿Por qué cambia la cotización del dólar cripto?"}</h3><p>{en ? <>Although USDC aims to track one dollar, its peso price depends on supply, demand, the provider and transaction charges.</> : <>Aunque USDC busca valer un dólar, su precio en pesos depende de la oferta, la demanda, el proveedor y los cargos de la operación.</>}</p>
    <h3>{en ? "Are buy and sell rates the same?" : "¿La cotización de compra y venta es igual?"}</h3><p>{en ? <>Not necessarily. The spread between them and the fees change what you pay to buy and what you receive when selling.</> : <>No necesariamente. El diferencial entre ambas y las comisiones cambian cuánto pagas al comprar y cuánto recibes al vender.</>}</p>
    <h3>{en ? "Does holding USDC automatically earn yield?" : "¿Tener USDC genera rendimiento automáticamente?"}</h3><p>{en ? <>No. Holding it in a wallet does not earn interest by itself. A liquidity position can earn variable trading fees and can also lose capital.</> : <>No. Guardarlo en una billetera no genera intereses por sí solo. Una posición de liquidez puede generar comisiones variables y también perder capital.</>}</p>
  </section>
</>; }
