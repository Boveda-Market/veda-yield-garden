import { Link } from "@tanstack/react-router";
import { PostLayout } from "@/components/blog-layout";
import { Callout, Checklist, CompareTable, SofiaTip } from "@/components/blog-visuals";

const P = "/blog/liquidez-diaria-vs-plazos-fijos";
const CNN = "https://www.cnnbrasil.com.br/economia/money/negocios/liquidez-diaria-o-que-significa-e-por-que-importa/";
const CNN_CDB = "https://www.cnnbrasil.com.br/economia/money/negocios/cdb-com-liquidez-diaria-como-funciona-e-por-que-e-seguro-investir/";
const TESOURO = "https://www.tesourodireto.com.br/b/receba-o-resgate-no-mesmo-dia";

export function Page() { return <PostLayout path={P} es={<Body en={false} />} enBody={<Body en />} />; }

function Body({ en }: { en: boolean }) { return <>
  <Callout>{en ? <><strong>Quick answer:</strong> daily liquidity means you can request access to an investment without waiting for its final maturity date. It does not promise an instant bank transfer, a fixed return or protection against losses. Keep money for urgent bills accessible; use fixed terms only for money you can leave untouched.</> : <><strong>Respuesta rápida:</strong> la liquidez diaria permite solicitar el rescate de una inversión sin esperar a su vencimiento final. No promete un depósito bancario instantáneo, una tasa fija ni protección contra pérdidas. Mantén accesible el dinero de gastos urgentes; usa plazos fijos solo para lo que puedas dejar quieto.</>}</Callout>

  <h2>{en ? "1. A higher rate is not the whole story" : "1. Una tasa mayor no cuenta toda la historia"}</h2>
  <p>{en ? "Imagine locking all your savings into a twelve-month deposit. The rate looks attractive, until an unexpected repair arrives next month. If early withdrawal is restricted or costly, you may end up borrowing while your own money sits out of reach. The better question is not just ‘how much does it earn?’ but ‘when can I actually use it?’" : "Imagina poner todos tus ahorros en un depósito a doce meses. La tasa se ve atractiva, hasta que llega una reparación inesperada el mes que viene. Si el retiro anticipado está limitado o cuesta dinero, podrías terminar pidiendo prestado mientras tus propios ahorros están fuera de alcance. La pregunta no es solo «¿cuánto genera?», sino «¿cuándo puedo usarlo de verdad?»."}</p>
  <p>{en ? <>A fixed term can make sense for a planned goal. It is not automatically the right home for every dollar. See <Link to="/en/blog/dollars-or-fixed-term-deposit">digital dollars or a fixed-term deposit</Link>.</> : <>Un plazo fijo puede servir para una meta planificada. No es automáticamente el lugar correcto para cada dólar. Mira <Link to="/blog/dolares-o-plazo-fijo">dólares digitales o plazo fijo</Link>.</>}</p>

  <h2>{en ? "2. What daily liquidity means: D+0 and D+1" : "2. Qué significa liquidez diaria: D+0 y D+1"}</h2>
  <p>{en ? "CNN Brasil describes daily liquidity as the ability to redeem an investment when you need it, highlighting its usefulness for emergency reserves and short-term goals. " : "CNN Brasil explica la liquidez diaria como la posibilidad de rescatar una inversión cuando la necesitas y destaca su utilidad para reservas de emergencia y metas de corto plazo. "}<a href={CNN} target="_blank" rel="noopener noreferrer">[1]</a></p>
  <Checklist title={en ? "Read the timing before the rate" : "Lee el plazo antes que la tasa"} items={en ? [
    "D+0: settlement on the same day, subject to the product’s cutoff times and conditions.",
    "D+1: settlement on the next business day; a weekend or holiday can extend the wait.",
    "At maturity: access depends on the agreed date; early exit may be restricted, penalized or valued at a different market price.",
  ] : [
    "D+0: liquidación el mismo día, según los horarios y condiciones del producto.",
    "D+1: liquidación el siguiente día hábil; un fin de semana o feriado puede alargar la espera.",
    "Al vencimiento: el acceso depende de la fecha acordada; salir antes puede estar limitado, tener penalización o hacerse a otro precio de mercado.",
  ]} />
  <p>{en ? "A concrete Brazilian example: Tesouro Direto explains that same-day redemption normally requires a request before 1 p.m. on a business day; later requests settle on the next business day. This is why ‘daily’ is not the same as ‘cash in your account at any hour.’ " : "Un ejemplo concreto de Brasil: Tesouro Direto explica que el rescate en el mismo día normalmente exige solicitarlo antes de las 13:00 de un día hábil; las solicitudes posteriores se liquidan el siguiente día hábil. Por eso «diaria» no significa «dinero en tu cuenta a cualquier hora». "}<a href={TESOURO} target="_blank" rel="noopener noreferrer">[2]</a></p>

  <h2>{en ? "3. Why Brazil uses ‘liquidez diária’ to attract savers" : "3. Por qué en Brasil se usa «liquidez diária» para atraer ahorradores"}</h2>
  <p>{en ? "In Brazil, ‘liquidez diária’ is a familiar phrase in savings education and product offers. CNN Brasil’s coverage of CDBs describes daily access as an attraction for people seeking both earnings and an emergency reserve. A CDB is a bank-issued debt instrument, not a digital vault. " : "En Brasil, «liquidez diária» es una expresión habitual en la educación financiera y en las ofertas de ahorro. La cobertura de CNN Brasil sobre los CDB presenta la disponibilidad diaria como un atractivo para quienes buscan combinar intereses y una reserva de emergencia. Un CDB es un título de deuda emitido por un banco, no una bóveda digital. "}<a href={CNN_CDB} target="_blank" rel="noopener noreferrer">[3]</a></p>
  <p>{en ? "The appeal is simple: ‘your money can earn without being locked until a distant date.’ That addresses a real concern and helps attract savers who hesitate to commit to a long term. It is a useful way to explain a product, not proof that every product using the phrase is safe or available instantly." : "El atractivo es sencillo: «tu dinero puede generar sin quedar amarrado hasta una fecha lejana». Responde a una preocupación real y ayuda a atraer a quienes no quieren comprometerse a largo plazo. Es una forma útil de explicar un producto, no una prueba de que todo lo que use esa frase sea seguro o esté disponible al instante."}</p>
  <Callout>{en ? "Three different questions: liquidity tells you when you can exit; return tells you what you may earn; risk tells you what you could lose. A good offer explains all three, not just the most attractive one." : "Tres preguntas distintas: la liquidez indica cuándo puedes salir; el rendimiento, qué podrías ganar; y el riesgo, qué podrías perder. Una buena oferta explica las tres, no solo la más atractiva."}</Callout>

  <h2>{en ? "4. Savings account, fixed term or smart vault?" : "4. ¿Cuenta de ahorro, plazo fijo o bóveda inteligente?"}</h2>
  <CompareTable cols={en ? ["Savings account", "Fixed term", "Smart vault"] : ["Cuenta de ahorro", "Plazo fijo", "Bóveda inteligente"]} rows={en ? [
    { label: "Access", cells: ["Bank’s rules and transfer times", "At maturity; early exit depends on the contract", "Exit can be requested without a fixed term; execution depends on market and system conditions"] },
    { label: "Earnings", cells: ["According to the account’s rate", "According to the agreed product", "Variable, from trading activity"] },
    { label: "Early exit", cells: ["Check account conditions", "May have a penalty or be unavailable", "No fixed-term penalty; operating costs and price changes still matter"] },
    { label: "Protection", cells: ["Check eligibility and local insurance limits", "Depends on the issuer and product", "No bank deposit insurance; capital can fall"] },
  ] : [
    { label: "Acceso", cells: ["Reglas del banco y tiempos de transferencia", "Al vencimiento; salir antes depende del contrato", "Puedes solicitar salida sin plazo fijo; ejecución sujeta al mercado y al sistema"] },
    { label: "Intereses", cells: ["Según la tasa de la cuenta", "Según el producto contratado", "Variables, por actividad de intercambios"] },
    { label: "Salida anticipada", cells: ["Revisa condiciones de la cuenta", "Puede tener penalización o no estar permitida", "Sin penalización de plazo fijo; siguen importando costos y cambios de precio"] },
    { label: "Protección", cells: ["Verifica cobertura y límites de seguro local", "Depende del emisor y del producto", "Sin seguro bancario; el capital puede bajar"] },
  ]} />
  <p>{en ? "This is a conceptual comparison, not a rate ranking. A liquid product can earn more or less than a fixed term depending on the issuer, market, currency and taxes. Do not compare rates without also comparing these conditions." : "Esta es una comparación conceptual, no un ranking de tasas. Un producto líquido puede generar más o menos que un plazo fijo según el emisor, el mercado, la moneda y los impuestos. No compares tasas sin comparar también esas condiciones."}</p>

  <h2>{en ? "5. How liquidity fits into Bóveda Market" : "5. Cómo encaja la liquidez en Bóveda Market"}</h2>
  <p>{en ? "The word has two related meanings. For a saver, liquidity is access to money. In a trading market, providing liquidity means making assets available for others to exchange. Through Bóveda Market you access public pools: their trading activity can generate variable interest for your position. Bóveda is the interface, not the owner of those pools or a bank guaranteeing your balance." : "La palabra tiene dos sentidos relacionados. Para quien ahorra, liquidez es acceso al dinero. En un mercado de intercambios, aportar liquidez es poner activos a disposición de otras personas para que puedan cambiar uno por otro. A través de Bóveda Market accedes a piscinas públicas: su actividad puede generar intereses variables para tu posición. Bóveda es la interfaz, no la dueña de esas piscinas ni un banco que garantice tu balance."}</p>
  <p>{en ? <>There is no fixed maturity date, but closing a position and receiving money in a bank are separate steps. The amount depends on asset prices, available liquidity, transaction execution and applicable costs. Read <Link to="/en/blog/what-is-liquidity-bank-account-app">what liquidity means</Link>, <Link to="/en/guides/high-yield-vaults">how to enter a smart vault</Link> and <Link to="/en/guides/withdraw-to-coinbase">a withdrawal route through Coinbase</Link>.</> : <>No hay una fecha fija de vencimiento, pero cerrar una posición y recibir dinero en un banco son pasos distintos. El importe depende de los precios, la liquidez disponible, la ejecución y los costos aplicables. Lee <Link to="/blog/que-es-liquidez-dolares-cuenta-app">qué significa liquidez</Link>, <Link to="/guias/bovedas-alto-rendimiento">cómo entrar en una bóveda inteligente</Link> y <Link to="/guias/retirar-coinbase">una ruta de salida con Coinbase</Link>.</>}</p>
  <Callout>{en ? "No fixed term does not mean no risk. Prices can fall, a position can stop earning outside its working range, and technical failures or issuer restrictions can delay access. Digital dollars also carry issuer risk. A smart vault is not a substitute for the readily accessible, low-risk portion of an emergency fund." : "Sin plazo fijo no significa sin riesgo. Los precios pueden caer, una posición puede dejar de generar fuera de su rango y las fallas técnicas o restricciones del emisor pueden retrasar el acceso. Los dólares digitales también tienen riesgo de emisor. Una bóveda inteligente no sustituye la parte de un fondo de emergencia que necesitas accesible y de bajo riesgo."}</Callout>

  <h2>{en ? "6. Divide by purpose, not by the most tempting headline" : "6. Divide por propósito, no por el titular más tentador"}</h2>
  <Checklist title={en ? "A practical three-part plan" : "Un plan práctico en tres partes"} items={en ? [
    "Urgent expenses: keep money accessible through a method you already know how to use.",
    "Dated goals: consider a fixed term only if the maturity date matches when you need the money.",
    "Risk capital: explore variable-interest products only with money you can afford to lose, and understand the exit first.",
  ] : [
    "Gastos urgentes: conserva dinero accesible por un medio que ya sepas utilizar.",
    "Metas con fecha: considera un plazo fijo solo si vence cuando necesitas el dinero.",
    "Capital de riesgo: explora productos de intereses variables solo con dinero que puedas perder y entiende primero la salida.",
  ]} />
  <SofiaTip kicker={en ? "Sofía’s tip" : "Consejo de Sofía"}>{en ? <>Brazil’s lesson is not to copy a slogan: it is to ask when you can use your money. If your emergency reserve is already separate and you want to explore smart vaults, <Link to="/app">open the App</Link>, sign in with Google and review an entry from $20. Check the amount and risks before confirming; interest is variable and you can lose capital.</> : <>La lección de Brasil no es copiar un eslogan: es preguntar cuándo puedes usar tu dinero. Si ya separaste tu reserva de emergencia y quieres explorar bóvedas inteligentes, <Link to="/app">abre el App</Link>, entra con Google y revisa una entrada desde $20. Comprueba el importe y los riesgos antes de confirmar; los intereses son variables y puedes perder capital.</>}</SofiaTip>
  <p>{en ? "Educational content, not personalized investment advice. The Brazilian examples explain terminology; they do not imply local approval, equivalent protections or guaranteed access to Bóveda from any country." : "Contenido educativo, no asesoramiento financiero personalizado. Los ejemplos brasileños explican el término; no implican aprobación local, protección equivalente ni acceso garantizado a Bóveda desde cualquier país."}</p>
</>; }
