import { Link } from "@tanstack/react-router";
import { PostLayout, postHead } from "@/components/blog-layout";
import { Callout, Checklist, CompareTable } from "@/components/blog-visuals";

const P = "/blog/forma-mas-barata-enviar-dinero-familia-dolares-digitales";

export function Page() { return <PostLayout path={P} es={ES} enBody={EN} />; }

const WB = "https://remittanceprices.worldbank.org/sites/default/files/2026-04/RPW_main_report_and_annex_Q325.pdf";
const IRS = "https://www.irs.gov/newsroom/treasury-irs-issue-proposed-regulations-on-the-new-remittance-transfer-tax-established-under-the-one-big-beautiful-bill";
const ext = { target: "_blank", rel: "noopener noreferrer" } as const;

const ES = <>
  <Callout><strong>Respuesta corta:</strong> sí, mandar dólares digitales de celular a celular suele ser la forma más barata. En Bóveda, transferir dólares digitales no tiene comisión de Bóveda: llegan completos en segundos y tu familiar decide si cambia una parte a su moneda o deja el resto generando intereses.</Callout>
  <h2>El peaje invisible de mandar dinero a casa</h2>
  <p>Si cada quincena le mandas algo a mami en Santo Domingo o a tu hermano en Medellín, ya sabes que los $200 que salen de tu bolsillo no son los $200 que llegan. Se pierde dinero en tres sitios: el cargo por envío, el margen escondido en la tasa de cambio y, si pagas en efectivo, el <a href={IRS} {...ext}>impuesto federal de 1% sobre remesas</a> que rige desde enero de 2026.</p>
  <p>Según el <a href={WB} {...ext}>informe Remittance Prices Worldwide del Banco Mundial</a>, enviar US$200 costó en promedio <strong>6.36%</strong> en el mundo, y por banco llegó a <strong>14.99%</strong>. En un año de envíos regulares, eso son cientos de dólares para intermediarios.</p>
  <h2>¿Cuánto llega de tus $200?</h2>
  <CompareTable cols={["Costo promedio", "Llega aprox.", "Tiempo"]} rows={[
    { label: "Banco tradicional", cells: ["~15%", "~$170", "1 a 5 días"] },
    { label: "Promedio mundial", cells: ["~6.4%", "~$187", "Minutos a días"] },
    { label: "Servicio digital de remesas", cells: ["~4.6%", "~$191", "Minutos a horas"] },
    { label: "Dólares digitales en Bóveda", cells: ["$0 de comisión de Bóveda", "$200 en dólares", "Segundos"] },
  ]} />
  <p className="text-sm text-muted-foreground">Las tres primeras filas usan promedios mundiales del Banco Mundial, no precios de una empresa. Si tu familiar luego cambia a pesos, ese paso tiene su propio costo.</p>
  <h2>El secreto: no cambies todo a pesos de golpe</h2>
  <p>El error más común es cambiar toda la remesa a moneda local el mismo día. Con dólares digitales tu familia puede:</p>
  <ul>
    <li><strong>Guardar en dólares</strong> lo que no necesita hoy, como protección frente a la devaluación del peso.</li>
    <li><strong>Cambiar solo lo del día:</strong> si hacen falta $50 para la compra, se cambian esos $50 y el resto sigue en dólares.</li>
    <li><strong>Ponerlos a trabajar:</strong> desde $20, una bóveda inteligente puede generar intereses diarios con lo que sobra. Los intereses no están garantizados.</li>
  </ul>
  <h2>Cómo transferir en 3 pasos</h2>
  <Checklist title="Paso a paso" items={[
    "Abre tu cuenta en Bóveda con Google o correo y añade dólares digitales a tu Billetera.",
    "Toca Enviar, pega o escanea la dirección de tu familiar y confirma. Llega en segundos, sin comisión de Bóveda.",
    "Tu familiar decide: retira lo que necesita a su moneda o empieza su reserva con Sofía desde $20.",
  ]} />
  <p>Para el camino de salida, mira la <Link to="/guias/retirar-coinbase">guía de retiro</Link>. Si comparas con apps locales, lee <Link to="/blog/ath-movil-o-dolares-digitales">ATH Móvil o dólares digitales</Link>, y para las comisiones de las remesas tradicionales, <Link to="/blog/enviar-dinero-puerto-rico-republica-dominicana-colombia">enviar dinero a República Dominicana o Colombia</Link>.</p>
  <p>Antes de guardar lo recibido, compara <Link to="/blog/ahorrar-en-bitcoin-o-dolares-digitales">Bitcoin y dólares digitales</Link> y aprende <Link to="/blog/como-boveda-genera-rendimiento-usdc">de dónde sale el rendimiento con USDC</Link>.</p>
  <h2>Preguntas frecuentes</h2>
  <h3>¿Qué necesita mi familiar para recibir?</h3>
  <p>Un celular con internet y una billetera de dólares digitales. Puede abrir la suya en Bóveda con su correo o su cuenta de Google, sin papeleo bancario.</p>
  <h3>¿Cómo lo convierte en efectivo?</h3>
  <p>Con una plataforma autorizada en su país que acepte dólares digitales y los pase a su cuenta bancaria. Ese paso sí puede tener costo; compáralo antes.</p>
  <h3>¿Por qué Bóveda no cobra por transferir?</h3>
  <p>Porque los dólares digitales viajan de persona a persona sin una cadena de bancos que cobre en cada parada. Solo se usa una pequeña reserva de operaciones de la red.</p>
  <p>¿Tu familiar ya usa otra app? Tenemos guías paso a paso para recibir y mover dólares digitales hacia <Link to="/guias/retirar-bitso">Bitso</Link>, <Link to="/guias/retirar-binance">Binance</Link>, <Link to="/guias/retirar-revolut">Revolut</Link>, <Link to="/guias/retirar-strike">Strike</Link> o <Link to="/guias/retirar-paypal">PayPal</Link>. Si es su primera vez, empieza por <Link to="/guias/que-es-usdc">qué son los dólares digitales</Link>.</p>
  <Callout>Los dólares digitales no son un depósito asegurado por la FDIC y pueden perder su paridad con el dólar. Revisa bien la dirección antes de enviar: una transferencia enviada no se puede reversar. Prueba primero con poco.</Callout>
  <p>¿Te llegó dinero y quieres guardar una parte? Mira <Link to="/blog/bitcoin-sin-saber-de-cripto-reserva-desde-20">cómo crear tu reserva de Bitcoin desde $20</Link>.</p>
  <p><Link to="/portfolio" className="font-semibold text-primary underline">Empieza tu reserva con Sofía desde $20 →</Link></p>
  <p className="text-sm text-muted-foreground">Fuentes consultadas el 7 de diciembre de 2026: Banco Mundial e IRS.</p>
</>;

const EN = <>
  <Callout><strong>Short answer:</strong> yes, sending digital dollars phone to phone is usually the cheapest way. In Bóveda, transferring digital dollars carries no Bóveda fee: they arrive in full within seconds and your relative decides whether to convert part to local currency or keep the rest earning interest.</Callout>
  <h2>The invisible toll of sending money home</h2>
  <p>If you send something to your mom in Santo Domingo or your brother in Medellín every payday, you know the $200 leaving your pocket isn't the $200 that arrives. Money leaks in three places: the transfer fee, the margin hidden in the exchange rate and, if you pay cash, the <a href={IRS} {...ext}>1% federal remittance tax</a> in effect since January 2026.</p>
  <p>According to the <a href={WB} {...ext}>World Bank's Remittance Prices Worldwide report</a>, sending US$200 cost <strong>6.36%</strong> on average worldwide, and <strong>14.99%</strong> through banks. Over a year of regular transfers, that's hundreds of dollars to middlemen.</p>
  <h2>How much of your $200 arrives?</h2>
  <CompareTable cols={["Average cost", "Arrives approx.", "Time"]} rows={[
    { label: "Traditional bank", cells: ["~15%", "~$170", "1 to 5 days"] },
    { label: "Global average", cells: ["~6.4%", "~$187", "Minutes to days"] },
    { label: "Digital remittance service", cells: ["~4.6%", "~$191", "Minutes to hours"] },
    { label: "Digital dollars in Bóveda", cells: ["$0 Bóveda fee", "$200 in dollars", "Seconds"] },
  ]} />
  <p className="text-sm text-muted-foreground">The first three rows use World Bank global averages, not any company's prices. If your relative later converts to pesos, that step has its own cost.</p>
  <h2>The secret: don't convert it all to pesos at once</h2>
  <p>The most common mistake is converting the whole remittance to local currency on day one. With digital dollars your family can:</p>
  <ul>
    <li><strong>Keep in dollars</strong> what they don't need today, as protection against peso devaluation.</li>
    <li><strong>Convert only what's needed:</strong> if groceries cost $50, convert $50 and keep the rest in dollars.</li>
    <li><strong>Put it to work:</strong> from $20, a smart vault can earn daily interest on what's left. Interest is not guaranteed.</li>
  </ul>
  <h2>How to transfer in 3 steps</h2>
  <Checklist title="Step by step" items={[
    "Open your Bóveda account with Google or email and add digital dollars to your Wallet.",
    "Tap Send, paste or scan your relative's address and confirm. It arrives in seconds, with no Bóveda fee.",
    "Your relative decides: withdraw what they need to local currency or start a reserve with Sofía from $20.",
  ]} />
  <p>For the way out, see the <Link to="/en/guides/withdraw-to-coinbase">withdrawal guide</Link>. Comparing with local apps? Read <Link to="/en/blog/ath-movil-or-digital-dollars">ATH Móvil or digital dollars</Link>, and for traditional remittance fees, <Link to="/en/blog/send-money-puerto-rico-dominican-republic-colombia">sending money to the Dominican Republic or Colombia</Link>.</p>
  <p>Before setting aside what you receive, compare <Link to="/en/blog/save-in-bitcoin-or-digital-dollars">Bitcoin and digital dollars</Link> and learn <Link to="/en/blog/how-boveda-generates-usdc-yield">where USDC yield comes from</Link>.</p>
  <h2>Frequently asked questions</h2>
  <h3>What does my relative need to receive it?</h3>
  <p>A phone with internet and a digital-dollar wallet. They can open one in Bóveda with their email or Google account, no bank paperwork.</p>
  <h3>How do they turn it into cash?</h3>
  <p>Through an authorized platform in their country that accepts digital dollars and moves them to their bank account. That step can cost something; compare first.</p>
  <h3>Why doesn't Bóveda charge to transfer?</h3>
  <p>Because digital dollars travel person to person without a chain of banks charging at every stop. Only a small network operations reserve is used.</p>
  <p>Does your relative already use another app? We have step-by-step guides to receive and move digital dollars to <Link to="/en/guides/withdraw-to-bitso">Bitso</Link>, <Link to="/en/guides/withdraw-to-binance">Binance</Link>, <Link to="/en/guides/withdraw-to-revolut">Revolut</Link>, <Link to="/en/guides/withdraw-to-strike">Strike</Link> or <Link to="/en/guides/withdraw-to-paypal">PayPal</Link>. If it's their first time, start with <Link to="/en/guides/what-is-usdc">what digital dollars are</Link>.</p>
  <Callout>Digital dollars are not an FDIC-insured deposit and can lose their peg to the dollar. Double-check the address before sending: a sent transfer can't be reversed. Try a small amount first.</Callout>
  <p>Received money and want to keep part of it? See <Link to="/en/blog/bitcoin-without-crypto-know-how-reserve-from-20">how to start your Bitcoin reserve from $20</Link>.</p>
  <p><Link to="/portfolio" className="font-semibold text-primary underline">Start your reserve with Sofía from $20 →</Link></p>
  <p className="text-sm text-muted-foreground">Sources consulted on December 7, 2026: World Bank and IRS.</p>
</>;
