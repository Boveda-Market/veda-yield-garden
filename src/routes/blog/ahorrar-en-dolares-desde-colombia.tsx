import { createFileRoute, Link } from "@tanstack/react-router";
import { PostLayout, postHead } from "@/components/blog-layout";
import { Callout, Checklist, CompareTable, ProsCons, StatCards } from "@/components/blog-visuals";

const P = "/blog/ahorrar-en-dolares-desde-colombia";

export const Route = createFileRoute("/blog/ahorrar-en-dolares-desde-colombia")({
  staticData: { sitemap: true },
  head: () => postHead("es", P),
  component: Page,
});

const SFC_NO_AVALA = "https://www.superfinanciera.gov.co/publicaciones/10115249/la-superintendencia-financiera-no-regula-ni-supervisa-ni-avala-operaciones-o-modelos-de-negocio-basados-en-las-denominadas-criptomonedas/";
const SFC_DOLARES = "https://www.superfinanciera.gov.co/publicaciones/10114430/sala-de-prensacomunicados-de-prensa-comunicados-de-prensa-evalue-las-ofertas-de-inversion-antes-de-entregar-sus-recursos-10114430/";
const SFC_TIPS = "https://www.superfinanciera.gov.co/publicaciones/10115326/tips-para-no-caer-en-enganos-con-criptoactivos-o-forex/";
const SFC_TRM = "https://www.superfinanciera.gov.co/publicaciones/60819/informes-y-cifrascifrasestablecimientos-de-creditoinformacion-periodicadiariatasa-de-cambio-representativa-del-mercado-trm-60819/";
const BR_TRM = "https://www.banrep.gov.co/sites/default/files/publicaciones/archivos/amv-estudio-metodologico-de-trm-noviembre-2026.pdf";
const FOGAFIN = "https://www.fogafin.gov.co/que-es-el-seguro-de-depositos";
const FOGAFIN_CALC = "https://www.fogafin.gov.co/calculadora";
const FOGACOOP = "https://www.fogacoop.gov.co/seguro-para-su-ahorro/montos-cubiertos";
const FOGACOOP_DEP = "https://www.fogacoop.gov.co/seguro-para-su-ahorro/depositos-garantizados";
const DIAN = "https://www.dian.gov.co/normatividad/Documents/100202208-1621-Concepto-Unificado-Criptoactivos-17102023.pdf";
const UIAF = "https://www.uiaf.gov.co/Reportes-a-proveedores-de-activos-virtuales";
const TRENDS = "https://trends.google.com/trends/explore?geo=CO&q=ahorrar%20en%20d%C3%B3lares";
const YAHOO = "https://finance.yahoo.com/topic/personal-finance/";

const S = ({ href, children }: { href: string; children: string }) => <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>;

export function Page() { return <PostLayout path={P} es={ES} enBody={EN} />; }

const ES = <>
  <p>En Bogotá, el sueldo llega en pesos. El arriendo, el mercado y el transporte se pagan en pesos. Y, aun así, cada vez más personas buscan cómo separar una parte en dólares: para darle un piso firme al ahorro, para una meta que queda lejos o para no empezar cada mes desde cero.</p>
  <p>La intención es legítima. Lo que no puede quedarse suelto es el camino: cómo salen los pesos, quién los convierte, dónde quedan y cómo vuelven cuando los necesites. Este artículo ordena ese recorrido con la información oficial colombiana a la vista.</p>

  <section><h2>La búsqueda pide pasos; la información oficial pone límites</h2>
    <p>Quien escribe «ahorrar en dólares desde Colombia» normalmente quiere una guía práctica: por dónde empezar, cuánto separar, qué aplicación usar. Las noticias de finanzas personales, en cambio, suelen hablar de mercados y de precios. El titular te dice qué está pasando; no te dice qué hacer con tu plata. Vale la pena mirar los dos lados: las búsquedas en <S href={TRENDS}>Google Trends para Colombia</S> sobre «ahorrar en dólares» y los titulares de <S href={YAHOO}>Yahoo Finance Personal Finance</S>.</p>
    <p>El primer límite lo pone la Superintendencia Financiera de Colombia: ese organismo <strong>no regula, no supervisa, no vigila, no avala y no otorga permisos</strong> para realizar transacciones o desarrollar modelos de negocio basados en activos virtuales, y ha reiterado que las negociaciones con criptoactivos <strong>no hacen parte del sistema financiero</strong> <S href={SFC_NO_AVALA}>comunicado oficial de la SFC</S>. La misma entidad recuerda que en Colombia la única moneda de curso legal es el peso y que los criptoactivos no constituyen una moneda de curso legal ni tienen equivalencia con el peso <S href={SFC_DOLARES}>advertencia de la SFC sobre «dólares digitales»</S>.</p>
    <p>Eso no significa que no puedas hacerlo. Significa que <strong>ninguna autoridad te está cuidando la espalda aquí</strong> y que la protección depende de lo que tú verifiques antes de mover la plata.</p>
    <p>Para pasar tus dólares digitales a pesos, mira la guía para <Link to="/guias/retirar-bitso">mover dólares a Bitso</Link> o <Link to="/guias/retirar-binance">a Binance</Link>.</p>
  <Callout>No dar papaya: la Superintendencia Financiera advierte que quien te promete una utilidad fija a cambio de tu dinero puede estar montando un engaño o un esquema de captación ilegal de recursos <S href={SFC_TIPS}>tips de la SFC para no caer en engaños</S>. Si alguien te ofrece «rendimientos garantizados», ahí no vas a ahorrar.</Callout>
  </section>

  <section><h2>Primero decide para qué quieres los dólares</h2>
    <p>Antes de mirar tasas, comisiones o aplicaciones, define para qué es ese dinero. Si es para una meta con fecha, un colchón de emergencias o una reserva que no puedes perder, está en la canasta de ahorro. Si puedes aguantar que baje un 30 % y no lo necesitas en meses, puede ser capital de riesgo. Son decisiones distintas y merecen reglas distintas; la <Link to="/blog/ahorrar-vs-invertir">diferencia entre ahorrar e invertir</Link> explica por qué.</p>
    <p>Una forma simple de separarlo es imaginar tres sobres: uno para gastos corrientes, otro para emergencias y otro para una meta que sí admite volatilidad. La plata que sale de tu cuenta hacia dólares digitales debería salir, casi siempre, del tercer sobre.</p>
  </section>

  <section><h2>De pesos a dólares digitales: revisa cada tramo</h2>
    <p>El recorrido completo tiene varios tramos, y cada uno puede costar dinero, tiempo o control. Conviene dibujarlo antes de empezar: pesos en tu banco → proveedor que los recibe → dólares digitales → billetera → bóveda, y luego la vuelta.</p>
    <Checklist title="Los cinco tramos que deberías escribir antes de mover plata" items={[
      "Salida: qué banco o plataforma recibe tus pesos, qué método usa (transferencia, tarjeta, PSE) y cuánto cobra por hacerlo.",
      "Conversión: qué tasa te aplican de verdad, no la que aparece en el anuncio.",
      "Guardado: dónde quedan los dólares digitales y de quién es la llave de esa cuenta.",
      "Rendimiento: si decides usar una bóveda, qué riesgo asumes y qué pasa si el mercado se mueve en contra.",
      "Regreso: cuánto tardas y cuánto cuesta volver a pesos disponibles en tu banco.",
    ]} />
    <p>Si un proveedor no te explica alguno de esos tramos con claridad, todavía no estás listo para darle tu plata.</p>
  </section>

  <section><h2>El costo no termina en la tasa de cambio</h2>
    <p>La conversión casi nunca es gratuita. Puede haber una comisión fija, un porcentaje, una tasa menos favorable o un costo de red por mover el saldo. En Colombia existe una referencia pública: la <strong>Tasa de Cambio Representativa del Mercado, TRM</strong>, que la Superintendencia Financiera calcula y certifica cada día hábil con la metodología que fija el Banco de la República <S href={SFC_TRM}>TRM diaria en la SFC</S> <S href={BR_TRM}>estudio metodológico del Banco de la República</S>.</p>
    <p>Ojo con un detalle: la TRM es un promedio de referencia del mercado, <strong>no la tasa que te van a aplicar</strong>. Los intermediarios publican sus propias tasas de compra y venta, y el precio final que pagas puede quedar por encima o por debajo de la TRM. Compara siempre contra lo que te ofrecen a ti, no contra el número del boletín.</p>
    <CompareTable cols={["Tramo", "Qué puede costar", "Cómo revisarlo"]} rows={[
      { label: "Peso → proveedor", cells: ["Transferencia, PSE o tarjeta", "Tarifario del banco y del proveedor"] },
      { label: "Proveedor → dólares digitales", cells: ["Comisión o margen sobre la tasa", "Tu cotización del día, no la TRM del boletín"] },
      { label: "Dólares digitales → billetera", cells: ["Costo de red y tiempo", "Cotización y tiempo de confirmación"] },
      { label: "Billetera → bóveda", cells: ["Riesgo del protocolo o del mercado", "Términos, historial y capacidad de pérdida"] },
      { label: "Bóveda → dólares digitales", cells: ["Demora, comisiones o restricciones", "Prueba primero con un monto pequeño"] },
      { label: "Dólares digitales → banco", cells: ["Conversión y costos del proveedor", "Tiempo total y monto neto recibido"] },
    ]} />
    <p>Un ejercicio útil: anota cuánto entró en pesos y cuánto salió en pesos. Esa diferencia, no la sensación, es tu costo real.</p>
  </section>

  <section><h2>Lo que la normativa colombiana ya dice</h2>
    <p>No hace falta esperar una ley nueva para saber a qué atenerte. Hoy ya hay reglas claras sobre protección de depósitos, referencia cambiaria, trazabilidad y declaración ante la DIAN.</p>
    <StatCards items={[
      { value: "$50,000,000", label: "COP por persona y por entidad: tope del seguro de depósitos de Fogafín y del seguro de Fogacoop" },
      { value: "No aplica", label: "Ese seguro no cubre dólares digitales ni activos virtuales: no hacen parte del sistema financiero" },
      { value: "$150", label: "USD: desde ese monto, las transacciones individuales de activos virtuales se reportan a la UIAF" },
      { value: "2023", label: "Año del Concepto Unificado de la DIAN sobre el tratamiento tributario de los criptoactivos" },
    ]} />
    <p><strong>Protección de depósitos.</strong> Fogafín protege tus ahorros hasta $50,000,000 por persona en cada entidad inscrita, y cubre productos como cuentas de ahorro, cuentas corrientes, CDT y depósitos de bajo monto en bancos, corporaciones financieras, compañías de financiamiento y SEDPES <S href={FOGAFIN}>qué es el seguro de depósitos de Fogafín</S>. Puedes verificar si tu entidad y tu producto están cubiertos en su <S href={FOGAFIN_CALC}>calculadora</S>. Si te mueves a una cooperativa, el seguro es de Fogacoop, con el mismo tope de $50,000,000 por persona, y cubre los depósitos a la vista, ahorrativos, a término y de largo plazo de las cooperativas inscritas <S href={FOGACOOP}>montos cubiertos por Fogacoop</S> <S href={FOGACOOP_DEP}>depósitos garantizados</S>. Un detalle que sorprende a muchos: <strong>los aportes sociales no están cubiertos</strong>, porque hacen parte del patrimonio de la cooperativa, no son un depósito.</p>
    <p><strong>Referencia cambiaria.</strong> La TRM la calcula y certifica la Superintendencia Financiera con base en las operaciones de compra y venta de dólares, con la metodología del Banco de la República <S href={SFC_TRM}>TRM en la SFC</S>. Es una referencia: nadie está obligado a comprarte o venderte dólares a ese precio.</p>
    <p><strong>Trazabilidad.</strong> Desde la Resolución 314 de 2021, quienes proveen servicios de activos virtuales en Colombia deben reportar a la UIAF las operaciones sospechosas y, cada mes, las transacciones individuales iguales o superiores a $150 y las múltiples que sumen $450 o más <S href={UIAF}>reportes a proveedores de activos virtuales, UIAF</S>. Que exista trazabilidad es una señal de que el proveedor debe poder explicarte de dónde viene tu plata.</p>
    <p><strong>Declaración ante la DIAN.</strong> En su Concepto Unificado sobre criptoactivos, la DIAN trata estos activos como bienes intangibles que se declaran dentro del patrimonio, y el formulario 210 es donde se declaran los bienes y las rentas <S href={DIAN}>Concepto Unificado 100202208-1621 de 2023</S>. No hay un impuesto por «tener» dólares digitales, pero sí puede haber impuesto sobre la ganancia que obtengas, y el tratamiento depende de cuánto tiempo hayas tenido el activo. Los topes para estar obligado a declarar renta cambian cada año y se calculan en UVT. Antes de la declaración, consulta la DIAN o un contador con experiencia en criptoactivos.</p>
  </section>

  <section><h2>Qué protege tu plata y qué no</h2>
    <CompareTable cols={["Dónde pones la plata", "Quién responde", "Protección oficial"]} rows={[
      { label: "Cuenta de ahorros o CDT en un banco", cells: ["El banco, y Fogafín hasta $50,000,000", "Sí, si la entidad y el producto están inscritos"] },
      { label: "Depósito en una cooperativa inscrita", cells: ["La cooperativa, y Fogacoop hasta $50,000,000", "Sí, para depósitos; los aportes sociales no"] },
      { label: "Dólares digitales en una billetera", cells: ["Tú, según cómo guardes la llave", "No hay seguro de depósitos"] },
      { label: "Dólares digitales en una bóveda", cells: ["Tú, el mercado y el protocolo", "No hay seguro de depósitos"] },
    ]} />
    <p>Si una cooperativa te ofrece «rendimientos altos con seguro», pregunta si es un depósito o un aporte social: el seguro cubre el depósito, no el aporte. Y verifica siempre que la entidad esté inscrita en Fogacoop o en el registro de Fogafín antes de consignar. Si quieres comparar esa opción con guardar dólares, la guía de <Link to="/blog/ahorrar-en-cooperativa">ahorrar en una cooperativa</Link> y la comparación entre <Link to="/blog/dolares-o-plazo-fijo">dólares o plazo fijo</Link> te dan los números de cada lado.</p>
  </section>

  <section><h2>Tener dólares digitales y usar una bóveda son decisiones distintas</h2>
    <p>Guardar dólares digitales no es lo mismo que ponerlos a trabajar. Una bóveda puede generar rendimientos, pero también puede quedarse fuera de su rango, perder valor o quedar sujeta a las condiciones del mercado. El rendimiento que viste ayer no es el que te van a pagar mañana.</p>
    <p>Y hay un efecto que se olvida fácil: si el peso se fortalece, tus dólares valen menos en pesos. Ahorrar en dólares no te vuelve inmune al riesgo cambiario; te cambia de riesgo.</p>
    <ProsCons prosTitle="A favor de separar dólares" consTitle="Lo que no debes olvidar" pros={[
      "Pones un piso en una moneda distinta a la de tu sueldo.",
      "Separas la plata de la meta antes de gastarla.",
      "Aprendes a comparar tasas, comisiones y tiempos con números tuyos.",
    ]} cons={[
      "La conversión de entrada y de salida cuesta: puede comerse el interés de meses.",
      "Nadie te garantiza el rendimiento de una bóveda.",
      "Si el peso sube, tu saldo medido en pesos baja.",
    ]} />
  </section>

  <section><h2>Cómo encaja Bóveda Market</h2>
    <p>Bóveda Market es una bóveda de dólares digitales, no un banco, no una cooperativa y no una cuenta de ahorros. No sustituye la protección de Fogafín ni la de Fogacoop, y no promete rendimientos.</p>
    <p>Antes de usarla, verifica dos cosas. Primera: que el servicio esté disponible para tu país y tu situación, y que entiendas cómo entrar y cómo salir. Segunda: que controles la llave de tu cuenta; abrir la app con Google no demuestra que puedas recuperar tus dólares sin depender de nadie. Y un punto que suele generar confusión: una «billetera» no es una bóveda. Una bóveda toma una decisión de mercado; una billetera guarda. Si quieres entender esa diferencia, empieza por la <Link to="/blog/autocustodia-llave-inteligente">guía de autocustodia</Link> y por <Link to="/blog/dolares-digitales-en-el-celular">guardar dólares digitales en el celular</Link>.</p>
  </section>

  <section><h2>Empieza pequeño, pero con el recorrido claro</h2>
    <p>La forma más barata de aprender es con un monto pequeño. Mueve una cantidad que no te duela, cronometra cada paso y anota cuánto entró en pesos y cuánto salió en pesos. Con esos números decides si el recorrido vale la pena, o si te conviene dejar la plata en un depósito protegido mientras aprendes.</p>
    <Checklist title="Lo que deberías tener escrito antes de la primera transferencia" items={[
      "La meta: para qué es esta plata, cuándo la necesitas y cuánto toleras perder.",
      "El recorrido: entrada, conversión, guardado, rendimiento y salida, con costos y tiempos.",
      "La comparación: qué te daría hoy un depósito con seguro de Fogafín o Fogacoop por el mismo monto.",
    ]} />
    <p>La protección financiera no llega de un titular. Llega de saber dónde está tu plata, quién responde por ella y qué pasa si algo falla. Si el recorrido te queda claro, el monto pequeño se vuelve hábito; y un hábito claro, hecho a hormiga, rinde más que una sorpresa grande que no entiendes.</p>
  </section>
</>;

const EN = <>
  <p>In Bogotá, the paycheck arrives in pesos. Rent, groceries and transport are paid in pesos. And still, more and more people look for a way to set part of it aside in dollars: to give their savings a firm floor, for a goal that sits far away, or just to stop starting every month from zero.</p>
  <p>The intention is legitimate. What can&apos;t stay vague is the route: how the pesos leave, who converts them, where they end up and how they come back when you need them. This article puts that route in order with the Colombian official information in plain sight.</p>

  <section><h2>Your search asks for steps; official information sets the limits</h2>
    <p>Someone typing &quot;how to save in dollars from Colombia&quot; usually wants a practical guide: where to start, how much to set aside, which app to use. Personal finance news, on the other hand, tends to talk about markets and prices. The headline tells you what is happening; it does not tell you what to do with your money. It&apos;s worth looking at both sides: <S href={TRENDS}>Google Trends for Colombia</S> searches for &quot;ahorrar en dólares&quot; and the headlines in <S href={YAHOO}>Yahoo Finance Personal Finance</S>.</p>
    <p>The first limit comes from Colombia&apos;s financial watchdog, the Superintendencia Financiera: that agency <strong>does not regulate, supervise, oversee, endorse or grant permits</strong> for transactions or business models based on virtual assets, and has repeated that trading digital assets <strong>is not part of the financial system</strong> <S href={SFC_NO_AVALA}>official SFC statement</S>. The same agency notes that the peso is the only legal tender in Colombia and that cryptoassets are not legal tender and have no equivalence with the peso <S href={SFC_DOLARES}>SFC warning on &quot;digital dollars&quot;</S>.</p>
    <p>That does not mean you can&apos;t do it. It means <strong>no authority has your back here</strong>, and the protection depends on what you verify before you move your money.</p>
    <p>To turn your digital dollars into pesos, see the guide to <Link to="/en/guides/withdraw-to-bitso">move dollars to Bitso</Link> or <Link to="/en/guides/withdraw-to-binance">to Binance</Link>.</p>
  <Callout>Don&apos;t make yourself an easy target: the Superintendencia Financiera warns that someone promising you a fixed profit in exchange for your money may be running a scam or an illegal deposit-taking scheme <S href={SFC_TIPS}>SFC tips to avoid scams</S>. If somebody offers you &quot;guaranteed returns&quot;, that is not where your savings go.</Callout>
  </section>

  <section><h2>First decide what the dollars are for</h2>
    <p>Before you look at rates, fees or apps, define what that money is for. If it is for a dated goal, an emergency cushion or a reserve you cannot afford to lose, it belongs in the savings basket. If you can stomach a 30% drop and don&apos;t need it for months, it may be risk capital. Those are different decisions and deserve different rules; the <Link to="/en/blog/saving-vs-investing">difference between saving and investing</Link> explains why.</p>
    <p>A simple way to split it is to imagine three envelopes: one for everyday spending, one for emergencies and one for a goal that does accept volatility. Money that leaves your account toward digital dollars should almost always come from the third envelope.</p>
  </section>

  <section><h2>From pesos to digital dollars: check every leg</h2>
    <p>The full route has several legs, and each one can cost money, time or control. It is worth drawing it before you start: pesos in your bank → a provider that receives them → digital dollars → wallet → vault, and then the way back.</p>
    <Checklist title="The five legs you should write down before moving money" items={[
      "Exit: which bank or platform takes your pesos, which method it uses (transfer, card, PSE) and what it charges.",
      "Conversion: which rate you actually get, not the one in the ad.",
      "Custody: where the digital dollars sit and who holds the key to that account.",
      "Yield: if you decide to use a vault, which risk you take and what happens if the market moves against you.",
      "Return: how long it takes and what it costs to get back to pesos available in your bank.",
    ]} />
    <p>If a provider cannot explain one of those legs clearly, you are not ready to hand it your money yet.</p>
  </section>

  <section><h2>The cost does not end at the exchange rate</h2>
    <p>Conversion is almost never free. There may be a flat fee, a percentage, a less favorable rate, or a network cost to move the balance. Colombia has a public reference: the <strong>Tasa de Cambio Representativa del Mercado, TRM</strong>, which the Superintendencia Financiera calculates and certifies every business day using the methodology set by the Banco de la República <S href={SFC_TRM}>daily TRM at the SFC</S> <S href={BR_TRM}>Banco de la República methodology study</S>.</p>
    <p>Watch one detail: the TRM is a market reference average, <strong>not the rate you will be given</strong>. Intermediaries publish their own buy and sell rates, and the final price you pay can sit above or below the TRM. Always compare against what is offered to you, not against the number in the bulletin.</p>
    <CompareTable cols={["Leg", "What it can cost", "How to check it"]} rows={[
      { label: "Peso → provider", cells: ["Transfer, PSE or card", "Your bank&apos;s fee schedule and the provider&apos;s"] },
      { label: "Provider → digital dollars", cells: ["Fee or margin on top of the rate", "Your quote for the day, not the TRM in the bulletin"] },
      { label: "Digital dollars → wallet", cells: ["Network cost and time", "Quote and confirmation time"] },
      { label: "Wallet → vault", cells: ["Protocol or market risk", "Terms, history and your capacity to lose"] },
      { label: "Vault → digital dollars", cells: ["Delay, fees or restrictions", "Test with a small amount first"] },
      { label: "Digital dollars → bank", cells: ["Conversion and provider costs", "Total time and net amount received"] },
    ]} />
    <p>A useful exercise: write down how many pesos went in and how many came out. That difference, not the feeling, is your real cost.</p>
  </section>

  <section><h2>What Colombian rules already say</h2>
    <p>You don&apos;t need to wait for a new law to know where you stand. There are already clear rules on deposit protection, the exchange reference, traceability and what you declare to the DIAN.</p>
    <StatCards items={[
      { value: "$50,000,000", label: "COP per person per entity: the cap of Fogafín&apos;s deposit insurance and of Fogacoop&apos;s insurance" },
      { value: "Not covered", label: "That insurance does not cover digital dollars or virtual assets: they are not part of the financial system" },
      { value: "$150", label: "USD: from this amount, individual virtual-asset transactions are reported to the UIAF" },
      { value: "2023", label: "Year of the DIAN&apos;s Unified Concept on the tax treatment of cryptoassets" },
    ]} />
    <p><strong>Deposit protection.</strong> Fogafín protects your savings up to $50,000,000 per person at each enrolled entity, covering products such as savings accounts, checking accounts, term deposits and low-amount deposits at banks, financial corporations, financing companies and SEDPES <S href={FOGAFIN}>what Fogafín&apos;s deposit insurance is</S>. You can check whether your entity and your product are covered in its <S href={FOGAFIN_CALC}>calculator</S>. If you move to a cooperative, the insurance comes from Fogacoop, with the same $50,000,000 per-person cap, and it covers demand, savings, term and long-term deposits at enrolled cooperatives <S href={FOGACOOP}>amounts covered by Fogacoop</S> <S href={FOGACOOP_DEP}>guaranteed deposits</S>. A detail that surprises many people: <strong>social contributions are not covered</strong>, because they are part of the cooperative&apos;s equity, not a deposit.</p>
    <p><strong>Exchange reference.</strong> The TRM is calculated and certified by the Superintendencia Financiera based on dollar buy and sell operations, using the Banco de la República methodology <S href={SFC_TRM}>TRM at the SFC</S>. It is a reference: nobody is obliged to buy dollars from you or sell them to you at that price.</p>
    <p><strong>Traceability.</strong> Since Resolution 314 of 2021, providers of virtual-asset services in Colombia must report suspicious operations to the UIAF and, every month, individual transactions of $150 or more and multiple transactions adding up to $450 or more <S href={UIAF}>UIAF reporting for virtual-asset providers</S>. Traceability existing at all is a sign the provider should be able to tell you where your money came from.</p>
    <p><strong>Declaring to the DIAN.</strong> In its Unified Concept on cryptoassets, the DIAN treats these assets as intangible goods declared within your equity, and form 210 is where assets and income are declared <S href={DIAN}>Unified Concept 100202208-1621 of 2023</S>. There is no tax for merely &quot;holding&quot; digital dollars, but there may be tax on the profit you make, and the treatment depends on how long you held the asset. The thresholds that make you obliged to file an income return change every year and are calculated in UVT. Before filing, check with the DIAN or an accountant experienced with cryptoassets.</p>
  </section>

  <section><h2>What protects your money and what does not</h2>
    <CompareTable cols={["Where you put the money", "Who answers for it", "Official protection"]} rows={[
      { label: "Savings account or term deposit at a bank", cells: ["The bank, and Fogafín up to $50,000,000", "Yes, if the entity and the product are enrolled"] },
      { label: "Deposit at an enrolled cooperative", cells: ["The cooperative, and Fogacoop up to $50,000,000", "Yes for deposits; social contributions are not covered"] },
      { label: "Digital dollars in a wallet", cells: ["You, depending on how you keep the key", "No deposit insurance"] },
      { label: "Digital dollars in a vault", cells: ["You, the market and the protocol", "No deposit insurance"] },
    ]} />
    <p>If a cooperative offers you &quot;high returns with insurance&quot;, ask whether it is a deposit or a social contribution: the insurance covers the deposit, not the contribution. And always verify the entity is enrolled with Fogacoop or in Fogafín&apos;s registry before you deposit. To compare that option with holding dollars, read <Link to="/en/blog/how-saving-at-a-credit-union-works">how saving at a cooperative works</Link> and the comparison of <Link to="/en/blog/dollars-or-fixed-term-deposit">dollars or a fixed-term deposit</Link>.</p>
  </section>

  <section><h2>Having digital dollars and using a vault are different decisions</h2>
    <p>Keeping digital dollars is not the same as putting them to work. A vault can generate returns, but it can also fall outside its range, lose value or end up subject to market conditions. The return you saw yesterday is not the one you will be paid tomorrow.</p>
    <p>And there is an effect people forget easily: if the peso strengthens, your dollars are worth fewer pesos. Saving in dollars does not make you immune to currency risk; it swaps one risk for another.</p>
    <ProsCons prosTitle="In favor of setting dollars aside" consTitle="What you should not forget" pros={[
      "You put a floor in a currency different from your paycheck.",
      "You separate the goal money before you spend it.",
      "You learn to compare rates, fees and timings with your own numbers.",
    ]} cons={[
      "Converting in and out costs money: it can eat months of interest.",
      "Nobody guarantees a vault&apos;s return.",
      "If the peso rises, your balance measured in pesos falls.",
    ]} />
  </section>

  <section><h2>Where Bóveda Market fits</h2>
    <p>Bóveda Market is a digital-dollar vault, not a bank, not a cooperative and not a savings account. It does not replace Fogafín&apos;s or Fogacoop&apos;s protection, and it does not promise returns.</p>
    <p>Before using it, verify two things. First, that the service is available for your country and your situation, and that you understand how to get in and how to get out. Second, that you control the key to your account: signing in with Google does not prove you can recover your dollars without depending on anyone. And one point that often causes confusion: a &quot;wallet&quot; is not a vault. A vault takes a market decision; a wallet stores. If you want that difference explained, start with the <Link to="/en/blog/what-is-self-custody-crypto">self-custody guide</Link> and with <Link to="/en/blog/digital-dollars-on-your-phone">keeping digital dollars on your phone</Link>.</p>
  </section>

  <section><h2>Start small, but with the route clear</h2>
    <p>The cheapest way to learn is with a small amount. Move an amount that will not hurt, time each step and write down how many pesos went in and how many came out. With those numbers you decide whether the route is worth it, or whether you would rather leave the money in a protected deposit while you learn.</p>
    <Checklist title="What you should have written down before the first transfer" items={[
      "The goal: what this money is for, when you need it and how much you can tolerate losing.",
      "The route: entry, conversion, custody, yield and exit, with costs and times.",
      "The comparison: what a Fogafín- or Fogacoop-insured deposit would pay you today for the same amount.",
    ]} />
    <p>Financial protection does not arrive in a headline. It arrives from knowing where your money is, who answers for it and what happens if something fails. If the route is clear to you, the small amount becomes a habit; and a clear habit, done little by little, yields more than a big surprise you don&apos;t understand.</p>
  </section>
</>;
