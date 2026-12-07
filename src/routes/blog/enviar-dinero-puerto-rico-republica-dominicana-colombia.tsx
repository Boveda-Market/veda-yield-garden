import { createFileRoute, Link } from "@tanstack/react-router";
import { PostLayout, postHead } from "@/components/blog-layout";
import { Callout, Checklist, CompareTable } from "@/components/blog-visuals";

const P = "/blog/enviar-dinero-puerto-rico-republica-dominicana-colombia";
export const Route = createFileRoute("/blog/enviar-dinero-puerto-rico-republica-dominicana-colombia")({
  staticData: { sitemap: true }, head: () => postHead("es", P), component: Page,
});
export function Page() { return <PostLayout path={P} es={ES} enBody={EN} />; }

const WB = "https://remittanceprices.worldbank.org/sites/default/files/2026-04/RPW_main_report_and_annex_Q325.pdf";
const CFPB_EN = "https://www.consumerfinance.gov/ask-cfpb/what-is-a-remittance-transfer-and-what-are-my-rights-en-1161/";
const IRS = "https://www.irs.gov/newsroom/treasury-irs-issue-proposed-regulations-on-the-new-remittance-transfer-tax-established-under-the-one-big-beautiful-bill";
const BCRD = "https://proceso.com.do/2026/01/08/banco-central-informa-que-flujos-de-remesas-alcanzaron-us11866-3-millones-en-2025/";
const SFC = "https://www.superfinanciera.gov.co/publicaciones/60819/informes-y-cifrascifrasestablecimientos-de-creditoinformacion-periodicadiariatasa-de-cambio-representativa-del-mercado-trm-60819/";
const ext = { target: "_blank", rel: "noopener noreferrer" } as const;

const ES = <>
  <p>Si todos los meses le mandas algo a mami en Santiago o a tu hermano en Medellín, ya sabes que el dinero que sale de tu bolsillo no es el mismo que llega allá. Entre el cargo por envío y la tasa de cambio, una parte se queda por el camino. Vamos a ver cuánto es, de verdad, y cómo comparar antes de enviar.</p>
  <h2>¿Cuánto cuesta realmente enviar una remesa?</h2>
  <p>Una remesa tiene <strong>dos costos</strong>: el cargo por envío que te dicen en el mostrador y el margen escondido en la tasa de cambio. Según el <a href={WB} {...ext}>informe Remittance Prices Worldwide del Banco Mundial</a>, en el tercer trimestre de 2025 el costo promedio mundial de enviar US$200 fue <strong>6.36%</strong>; los bancos fueron el canal más caro, con <strong>14.99%</strong> en promedio, y los servicios digitales promediaron <strong>4.59%</strong>.</p>
  <p>En arroz y habichuelas: con esos promedios, de cada $200 se quedarían en el camino unos $9 por un servicio digital, unos $13 en el promedio general y hasta unos $30 por banco. Son promedios mundiales, no el precio de una empresa en Puerto Rico.</p>
  <CompareTable cols={["Canal", "Cargo", "Tasa de cambio", "Tiempo"]} rows={[
    { label: "Agencia de envíos en efectivo", cells: ["Cargo fijo por envío", "Margen sobre la tasa oficial", "Minutos a 1 día"] },
    { label: "Transferencia bancaria internacional", cells: ["Cargo de salida y de bancos intermediarios", "Margen del banco", "1 a 5 días laborables"] },
    { label: "App de remesas digital", cells: ["Cargo menor o promoción", "Margen variable", "Minutos a horas"] },
    { label: "Dólares digitales en el celular", cells: ["Costo de red muy bajo", "Sin cambio si se guardan en dólares", "Segundos"] },
  ]} />
  <p>La tabla describe cómo suele cobrar cada canal, no precios exactos. Pide siempre la cotización final para tu monto.</p>
  <h2>Lo que te toca saber por ley</h2>
  <p>La <a href={CFPB_EN} {...ext}>Oficina para la Protección Financiera del Consumidor (CFPB)</a> explica que las transferencias de más de $15 enviadas a otro país por un proveedor de remesas tienen protecciones federales: antes de pagar deben informarte los cargos, impuestos y la tasa de cambio, y darte un recibo. También tienes derecho a cancelar en un plazo corto y a reclamar errores.</p>
  <p>Desde el 1 de enero de 2026 existe un <a href={IRS} {...ext}>impuesto federal de 1% sobre remesas</a>, pero solo cuando pagas al proveedor en efectivo, giro postal, cheque de gerente u otro instrumento físico parecido. Los envíos pagados desde una cuenta bancaria o con tarjeta de débito o crédito emitida en Estados Unidos quedan fuera. Si envías desde Puerto Rico, pregúntale al proveedor si te lo cobra y cómo aparece en el recibo.</p>
  <h2>República Dominicana: un país que vive de sus remesas</h2>
  <p>El <a href={BCRD} {...ext}>Banco Central de la República Dominicana</a> informó que en 2025 se recibieron <strong>US$11,866.3 millones</strong> en remesas, 10.3% más que en 2024, y que en diciembre el 80% de los flujos formales salió de Estados Unidos. Si recibes dólares allá, lee <Link to="/blog/ahorrar-pesos-o-dolares-republica-dominicana">¿pesos o dólares para cada meta en República Dominicana?</Link> para decidir qué hacer con ellos.</p>
  <h2>Colombia: decidir entre pesos y dólares al llegar</h2>
  <p>En Colombia, la referencia es la <a href={SFC} {...ext}>TRM que publica la Superintendencia Financiera</a>. Compárala con la tasa que te ofrece cada servicio antes de enviar: la diferencia es parte del costo. Si tu familia quiere guardar una parte en dólares, aquí explicamos <Link to="/blog/ahorrar-en-dolares-desde-colombia">cómo ahorrar en dólares desde Colombia</Link>.</p>
  <Checklist title="Antes de enviar" items={[
    "Pregunta el total que llega en la moneda de destino, no solo el cargo.",
    "Compara la tasa ofrecida con la oficial del día.",
    "Si pagas en efectivo, pregunta por el impuesto de 1%.",
    "Guarda el recibo y el número de confirmación.",
    "Desconfía de quien te pida enviar «urgente» a alguien que no conoces.",
  ]} />
  <h2>Los dólares digitales: cuándo sí y cuándo no</h2>
  <p>Mandar dólares digitales es rápido y barato, pero quien los recibe necesita una app y saber convertirlos si los quiere en efectivo; ese paso también tiene costos. Mira la <Link to="/guias/retirar-coinbase">guía de retiro</Link> para entender el recorrido completo, y si dudas entre apps, compara <Link to="/blog/ath-movil-o-dolares-digitales">ATH Móvil o dólares digitales</Link>. Y si quieres ver el paso a paso sin comisiones, lee <Link to="/blog/forma-mas-barata-enviar-dinero-familia-dolares-digitales">la forma más barata de enviar dinero a tu familia</Link>.</p>
  <p>Para que tu familia convierta a pesos, mira cómo mover dólares digitales a <Link to="/guias/retirar-bitso">Bitso</Link> o <Link to="/guias/retirar-binance">Binance</Link>, o a una <Link to="/guias/retirar-billetera">billetera propia</Link>. Y si quieres comparar el costo total, lee <Link to="/blog/forma-mas-barata-enviar-dinero-familia-dolares-digitales">la forma más barata de enviar dinero a tu familia</Link>.</p>
  <Callout>Los dólares digitales no son un depósito asegurado por la FDIC y pueden perder su paridad con el dólar. Prueba primero con una cantidad pequeña.</Callout>
  <p>Funcionan mejor para familias que ya usan el celular para todo y quieren guardar una parte en dólares. Para quien necesita el efectivo hoy, una remesa tradicional bien comparada puede ser lo más práctico.</p>
  <p className="text-sm text-muted-foreground">Fuentes consultadas el 30 de noviembre de 2026: Banco Mundial, CFPB, IRS, Banco Central de la República Dominicana y Superintendencia Financiera de Colombia.</p>
</>;

const EN = <>
  <p>If you send something every month to your mom in Santiago or your brother in Medellín, you already know the money leaving your pocket isn't the money that arrives. Between the transfer fee and the exchange rate, part of it gets lost along the way. Let's see how much, and how to compare before you send.</p>
  <h2>How much does a remittance really cost?</h2>
  <p>A remittance has <strong>two costs</strong>: the fee quoted at the counter and the margin hidden in the exchange rate. According to the <a href={WB} {...ext}>World Bank's Remittance Prices Worldwide report</a>, in Q3 2025 the global average cost of sending US$200 was <strong>6.36%</strong>; banks were the most expensive channel at <strong>14.99%</strong> on average, and digital services averaged <strong>4.59%</strong>.</p>
  <p>Put simply: at those averages, out of every $200 about $9 would be lost with a digital service, about $13 on the overall average and up to about $30 through a bank. These are global averages, not one Puerto Rico company's prices.</p>
  <CompareTable cols={["Channel", "Fee", "Exchange rate", "Time"]} rows={[
    { label: "Cash transfer agency", cells: ["Flat fee per transfer", "Margin over the official rate", "Minutes to 1 day"] },
    { label: "International bank wire", cells: ["Outgoing and intermediary bank fees", "Bank margin", "1 to 5 business days"] },
    { label: "Digital remittance app", cells: ["Lower fee or promo", "Variable margin", "Minutes to hours"] },
    { label: "Digital dollars on your phone", cells: ["Very low network cost", "No conversion if kept in dollars", "Seconds"] },
  ]} />
  <p>The table describes how each channel usually charges, not exact prices. Always ask for the final quote for your amount.</p>
  <h2>What the law gives you</h2>
  <p>The <a href={CFPB_EN} {...ext}>Consumer Financial Protection Bureau (CFPB)</a> explains that transfers over $15 sent abroad by a remittance provider carry federal protections: before you pay they must disclose fees, taxes and the exchange rate, and give you a receipt. You also have a short window to cancel and the right to dispute errors.</p>
  <p>Since January 1, 2026 there is a <a href={IRS} {...ext}>1% federal remittance tax</a>, but only when you pay the provider with cash, a money order, a cashier's check or a similar physical instrument. Transfers funded from a bank account or a US-issued debit or credit card are exempt. If you send from Puerto Rico, ask the provider whether it applies and how it shows on your receipt.</p>
  <h2>Dominican Republic: a country powered by remittances</h2>
  <p>The <a href={BCRD} {...ext}>Central Bank of the Dominican Republic</a> reported <strong>US$11,866.3 million</strong> in remittances in 2025, up 10.3% from 2024, with 80% of December's formal flows sent from the United States. If you receive dollars there, read <Link to="/en/blog/save-pesos-or-dollars-dominican-republic">pesos or dollars for each goal in the Dominican Republic?</Link></p>
  <h2>Colombia: choosing pesos or dollars on arrival</h2>
  <p>In Colombia the reference is the <a href={SFC} {...ext}>TRM published by the Financial Superintendence</a>. Compare it with each service's rate before sending: the gap is part of the cost. If your family wants to keep part in dollars, here's <Link to="/en/blog/saving-dollars-from-colombia">how to save in dollars from Colombia</Link>.</p>
  <Checklist title="Before sending" items={[
    "Ask for the total that arrives in the destination currency, not just the fee.",
    "Compare the offered rate with the official rate of the day.",
    "If you pay in cash, ask about the 1% tax.",
    "Keep the receipt and confirmation number.",
    "Be wary of anyone asking you to send \"urgently\" to someone you don't know.",
  ]} />
  <h2>Digital dollars: when they fit and when they don't</h2>
  <p>Sending digital dollars is fast and cheap, but the receiver needs an app and must know how to convert them to cash, which also has costs. See the <Link to="/en/guides/withdraw-to-coinbase">withdrawal guide</Link> to understand the full path. For the zero-fee step by step, read <Link to="/en/blog/cheapest-way-to-send-money-family-digital-dollars">the cheapest way to send money to family</Link>.</p>
  <p>For your family to convert to pesos, see how to move digital dollars to <Link to="/en/guides/withdraw-to-bitso">Bitso</Link> or <Link to="/en/guides/withdraw-to-binance">Binance</Link>, or to <Link to="/en/guides/withdraw-to-billetera">your own wallet</Link>. To compare the total cost, read <Link to="/en/blog/cheapest-way-to-send-money-family-digital-dollars">the cheapest way to send money to your family</Link>.</p>
  <Callout>Digital dollars are not an FDIC-insured deposit and can lose their peg to the dollar. Try a small amount first.</Callout>
  <p>They fit best for families who already use their phone for everything and want to keep part in dollars. For someone who needs cash today, a well-compared traditional remittance may be the most practical option.</p>
  <p className="text-sm text-muted-foreground">Sources consulted on November 30, 2026: World Bank, CFPB, IRS, Central Bank of the Dominican Republic and Colombia's Financial Superintendence.</p>
</>;
