import { createFileRoute, Link } from "@tanstack/react-router";
import { PostLayout, postHead } from "@/components/blog-layout";
import { Callout, Checklist, CompareTable } from "@/components/blog-visuals";

const P = "/blog/acciones-etf-o-cuenta-de-ahorro";
const STOCKS = "https://www.investor.gov/introduction-investing/investing-basics/investment-products/stocks";
const ETFS = "https://www.investor.gov/introduction-investing/investing-basics/investment-products/mutual-funds-and-exchange-traded-2";
const RISK = "https://www.investor.gov/introduction-investing/investing-basics/what-risk";
const ALLOC = "https://www.investor.gov/introduction-investing/getting-started/asset-allocation";
const FEES = "https://www.investor.gov/introduction-investing/general-resources/news-alerts/alerts-bulletins/investor-bulletins/mutual-fund-and-etf-fees-and-expenses-investor-bulletin";
const FDIC = "https://www.fdic.gov/consumer-resource-center/2024-06/banking-third-party-apps";
const BANKFIND = "https://banks.data.fdic.gov/bankfind-suite/bankfind";
const COSSEC = "https://www.cossec.pr.gov/";
const NCUA = "https://ncua.gov/consumers/share-insurance-coverage";
const REUTERS = "https://www.investing.com/news/stock-market-news/uslisted-etfs-on-course-for-record-annual-inflows-state-street-says-4930147";
const INNEWS = "https://www.investmentnews.com/etfs/etf-market-surges-past-15-trillion-in-a-selloff-driven-week/269168";
const BENZINGA = "https://www.benzinga.com/etfs/broad-u-s-equity-etfs/26/11/63668947/voo-qqq-record-inflows-november-dip-buying";

export const Route = createFileRoute("/blog/acciones-etf-o-cuenta-de-ahorro")({
  staticData: { sitemap: true }, head: () => postHead("es", P), component: Page,
});
export function Page() { return <PostLayout path={P} es={ES} enBody={EN} />; }

const ES = <>
  <p>Imagina la escena en Carolina: terminas de trabajar, miras lo que queda del cheque y consigues separar unos chavitos. Quieres que ese esfuerzo rinda para algo más que aguantar el revolú de fin de mes.</p>
  <p>Abres el buscador y escribes <strong>«share vs etf»</strong>. Vista desde afuera parece una pregunta de expertos. Traducida a la mesa de la cocina es bien concreta: <strong>¿compro una acción, compro un ETF o dejo el dinero en una cuenta por si se daña el carro?</strong> La escena es ilustrativa; la duda, muy común.</p>

  <h2>Del titular a la pregunta que importa</h2>
  <p>Los titulares de dinero suelen hablar de qué subió y qué bajó. Este año hablaron, además, de ETFs: según los datos de State Street Investment Management recogidos por <a href={REUTERS}>Reuters</a>, los ETFs listados en Estados Unidos acumularon hasta finales de septiembre más de 1,540 mil millones de dólares en entradas nuevas, por encima de todo lo que había entrado en un año completo hasta entonces.</p>
  <p>Y ese dinero récord no borró las pérdidas. En la semana que terminó el 20 de noviembre, los ETFs absorbieron $33.9 mil millones mientras el S&amp;P 500 caía 8.6% y el Nasdaq-100, 10.5%, según el reporte semanal de TD Securities citado por <a href={INNEWS}>InvestmentNews</a>. Ese mismo mes, dos de los ETFs más grandes sumaron $63.6 mil millones de aportes entre el 2 y el 25 de noviembre, con uno de ellos bajando 8.2% en el mes, reportó <a href={BENZINGA}>Benzinga</a>.</p>
  <p>La lección no es «cómpralos todos». Es más simple y más incómoda: <strong>que entre mucho dinero no significa que no puedas perder</strong>. La búsqueda «share vs etf» no pregunta si sube o baja; pregunta qué estás comprando.</p>

  <h2>Una acción es una pieza; un ETF puede ser una canasta</h2>
  <p>Una acción —en inglés <em>share</em> o <em>stock</em>— es una participación en una empresa. <a href={STOCKS}>Investor.gov</a>, la página educativa de la SEC, describe las acciones como un pedazo de propiedad en la compañía, y explica que la gente las compra para beneficiarse si el precio sube, si la empresa reparte dividendos o para poder votar.</p>
  <p>Un ETF es otra cosa: un producto que cotiza en bolsa y que, según <a href={ETFS}>la explicación oficial de Investor.gov</a>, junta el dinero de muchas personas e invierte en acciones, bonos, instrumentos del mercado monetario u otros activos. Al comprar una participación del ETF, compras una porción de esa cartera.</p>
  <p>En arroz y habichuelas: piensa en la compra de la semana. Una acción individual es llenar la bolsa con un solo alimento. Un ETF amplio se parece más a una canasta con varios. Si uno sale malo, no pierdes toda la compra.</p>
  <p>Pero revisa la canasta. El mismo documento de la SEC advierte que <strong>no todos los ETFs están ampliamente diversificados</strong>: algunos tienen pocas posiciones o incluso siguen el desempeño de una sola acción. Y diversificar no es un seguro contra pérdidas. En <a href={RISK}>«What is Risk?»</a>, Investor.gov recuerda que con una acción compras un pedazo de una empresa y que, si esta quiebra, el accionista común es el último en la fila y puede no recibir nada; también que las acciones de empresas grandes han perdido dinero, en promedio, cerca de un año de cada tres.</p>

  <CompareTable cols={["Qué tienes", "Qué puede aportar", "Riesgo o límite principal"]} rows={[
    { label: "Acción individual", cells: ["Una participación en una empresa", "Posible apreciación y dividendos si la empresa los declara", "Concentración: te va con una sola compañía"] },
    { label: "ETF", cells: ["Una porción de la cartera de un fondo", "Exposición a una cartera o estrategia, con diversificación variable", "Pérdidas de mercado; hay ETFs poco diversificados"] },
    { label: "Cuenta de ahorro", cells: ["Un depósito en una entidad financiera", "Acceso al dinero e intereses según el contrato", "Tasa variable, cargos y pérdida de poder adquisitivo"] },
    { label: "Dólares digitales en bóvedas", cells: ["Criptoactivos que se usan en una estrategia", "Intereses variables según la actividad del mercado", "Riesgos del activo, de los contratos, de la estrategia y de liquidez"] },
  ]} />
  <p>La tabla no ordena de mejor a peor ni equipara riesgos. Y ojo al pillo: que algo se llame «dólares digitales» no lo convierte en depósito bancario ni protege lo que aportaste.</p>

  <h2>La cuenta de ahorro tiene otro trabajo</h2>
  <p>Una cuenta de ahorro no te hace dueño de nada. Es un depósito sujeto a las condiciones de una entidad: intereses, cargos, requisitos y reglas para sacar el dinero. Si vives en Puerto Rico, conviene comparar banca local y cooperativas <strong>por el producto concreto</strong>, no solo por el nombre de la institución. Pregunta por el rendimiento porcentual anual, si puede cambiar, el balance mínimo y los cargos que podrían comerse parte de lo ganado.</p>
  <p>Distingue también el depósito de ahorro de las aportaciones de socio u otros productos de una cooperativa: no asumas que todos tienen las mismas condiciones ni la misma protección. Para entender esa otra forma de ahorrar, lee <Link to="/blog/ahorrar-en-cooperativa">cómo funciona ahorrar en una cooperativa</Link>.</p>
  <p>Y verifica quién asegura el saldo. En bancos participantes, la cobertura se comprueba con la <a href={FDIC}>FDIC</a> y el nombre legal de la institución en <a href={BANKFIND}>BankFind Suite</a>. En una cooperativa de ahorro y crédito puertorriqueña bajo la Ley 255-2002, corresponde <a href={COSSEC}>COSSEC</a>, que administra el Fondo del Seguro de Acciones y Depósitos. Si es una cooperativa federada, aplica el seguro de la <a href={NCUA}>NCUA</a>, que protege las cuentas de socio hasta $250,000 por dueño, por institución y por categoría de titularidad. Importan la entidad, el producto y a nombre de quién está.</p>
  <Callout>El seguro de depósitos no cubre las pérdidas de mercado de acciones, ETF o criptoactivos. Tenerlos dentro de una app o comprarlos por medio de un banco no los convierte en depósitos asegurados.</Callout>
  <p>Si quieres ver cómo se aplica esa distinción a una app que muestra saldos en dólares, tenemos el paso a paso en <Link to="/blog/app-seguro-depositos-puerto-rico">cómo verificar si tu saldo tiene seguro de depósitos</Link>.</p>

  <h2>Primero la fecha; después el rendimiento</h2>
  <p>Antes de comparar productos, compara plazos. La página de <a href={ALLOC}>distribución de activos de Investor.gov</a> explica que la decisión depende de dos cosas: tu horizonte (cuántos meses o años planeas esperar) y tu tolerancia al riesgo (cuánto estás dispuesto a perder a cambio de una ganancia mayor). Lo mismo, en criollo: no le asignes al dinero del mecánico el mismo trabajo que al dinero de dentro de muchos años.</p>
  <p>Divídelo en tres montones:</p>
  <ul>
    <li><strong>Gastos próximos y emergencias:</strong> prioridad a la disponibilidad, la estabilidad y la protección que puedas comprobar. Que puedas vender una inversión no significa que recuperes lo aportado.</li>
    <li><strong>Metas lejanas:</strong> una inversión diversificada puede formar parte del plan si aguantas caídas sin vender para pagar lo esencial.</li>
    <li><strong>Dinero para experimentar:</strong> sepáralo de las obligaciones y del fondo de emergencia, y define cuánto podrías perder sin que te duela.</li>
  </ul>
  <p>Para ese primer montón, la pregunta práctica suele ser <Link to="/blog/dolares-o-plazo-fijo">dólares o plazo fijo</Link>, y para todo lo que dependa de poder usarlo hoy, <Link to="/blog/que-es-liquidez-dolares-cuenta-app">qué es la liquidez y cuándo puedes usar tus dólares</Link>.</p>

  <h2>Lo que se come la ganancia: comisiones y gastos</h2>
  <p>Antes de comprar acciones o ETFs, revisa comisiones, gastos del fondo, la diferencia entre precio de compra y venta, horarios del mercado y tiempos de liquidación. Vender y tener efectivo disponible para retirar no siempre ocurre el mismo día.</p>
  <p>El <a href={FEES}>boletín oficial sobre comisiones y gastos de fondos</a> de la SEC lo dice sin rodeos: los gastos reducen el rendimiento, y un fondo con costos más altos tiene que comportarse mejor que uno barato para darte lo mismo. Esos gastos aparecen en la tabla de comisiones del prospecto, expresados como porcentaje anual.</p>
  <p>Y un detalle bien nosso: no copies automáticamente una explicación contributiva escrita para residentes de un estado. La residencia fiscal, el tipo de ingreso y la cuenta que uses pueden cambiar el tratamiento. Confírmalo con Hacienda y con un profesional que conozca tu caso.</p>

  <h2>Dónde encaja Bóveda Market</h2>
  <p>Bóveda Market es una interfaz sin custodia para manejar dólares digitales, Bitcoin y estrategias con bóvedas inteligentes, con Piloto automático y acceso con cuenta de Google. Eso describe funciones, no garantías.</p>
  <p><strong>Los intereses son variables y no están garantizados.</strong> La autocustodia no elimina errores, fallos de contratos inteligentes ni riesgos de la estrategia. Un dólar digital puede perder su referencia al dólar y Bitcoin puede caer con fuerza. Nada de esto es un depósito asegurado por FDIC, COSSEC o NCUA, y tampoco debe asumirse que un retiro será inmediato o sin costo. Antes de usar una bóveda, revisa costos, disponibilidad de liquidez y los pasos para convertir el saldo en dinero utilizable aquí.</p>
  <p>Si te interesa la mecánica detrás de esos intereses variables, explica <Link to="/blog/piscina-de-liquidez-explicada">cómo funciona una piscina de liquidez</Link>, y si lo que quieres es decidir entre ahorrar e invertir, empieza por <Link to="/blog/ahorrar-vs-invertir">ahorrar vs. invertir sin enredos</Link>. Para comparar rendimientos de cuentas, mira <Link to="/blog/mejores-intereses-ahorro-puerto-rico">qué banco o cooperativa paga mejores intereses</Link>. Y para lo que pasaría si Bóveda desapareciera, lee <Link to="/blog/que-pasa-con-mi-dinero-si-boveda-desaparece">qué pasa con tu dinero si Bóveda desaparece</Link> y los <Link to="/terminos">términos vigentes</Link>.</p>

  <Checklist title="Antes de decidir" items={[
    "Sé qué estoy comprando: una empresa, una canasta o un depósito.",
    "Sé cuándo necesito el dinero y cuánto podría perder sin comprometer lo esencial.",
    "Comprobé quién asegura el saldo, si aplica, y leí comisiones, plazos y forma de retirar.",
  ]} />

  <h2>Que cada dólar tenga su tarea</h2>
  <p>La respuesta a «share vs etf» empieza por distinguir una empresa de un fondo. La decisión sobre tu cheque empieza antes: cuándo vas a necesitar ese dinero y qué pérdida puedes asumir.</p>
  <p>No hace falta tirarse de pecho. Separar el dinero por propósito ya es un buen primer paso, y con eso la próxima búsqueda deja de ser adivinanza.</p>

  <p className="text-sm text-muted-foreground">Fuentes consultadas el 30 de noviembre de 2026: Investor.gov (SEC), FDIC, COSSEC y NCUA enlazadas en el texto; los datos de entradas a ETFs provienen de Reuters, InvestmentNews y Benzinga, citados con enlace. Escena ilustrativa y contenido educativo: no es asesoría personalizada ni sustituye los términos de tu cuenta o del producto que evalúes.</p>
</>;

const EN = <>
  <p>Picture the scene in Carolina: you get home from work, check what is left of your paycheck, and manage to set a little money aside. You want that effort to do more than carry you through another end-of-month scramble.</p>
  <p>You open a search engine and type <strong>“share vs etf.”</strong> From the outside it looks like an expert question. Translated to the kitchen table it is very concrete: <strong>should I buy a stock, buy an ETF, or keep the money in an account in case my car breaks down?</strong> The scene is illustrative; the doubt is common.</p>

  <h2>From the headline to the question that matters</h2>
  <p>Financial headlines usually talk about what went up and what went down. This year they also talked about ETFs: according to State Street Investment Management data reported by <a href={REUTERS}>Reuters</a>, U.S.-listed ETFs had taken in more than $1.54 trillion in new money by the end of September, above anything that had flowed into them in a full year before.</p>
  <p>That record money did not erase losses. In the week ending November 20, ETFs absorbed $33.9 billion while the S&amp;P 500 fell 8.6% and the Nasdaq-100 fell 10.5%, according to the TD Securities weekly report cited by <a href={INNEWS}>InvestmentNews</a>. That same month, two of the largest ETFs together took in $63.6 billion between November 2 and 25, with one of them down 8.2% for the month, <a href={BENZINGA}>Benzinga</a> reported.</p>
  <p>The lesson is not “buy them all.” It is simpler and less comfortable: <strong>a lot of money coming in does not mean you cannot lose</strong>. The search “share vs etf” does not ask whether prices rise or fall; it asks what you are buying.</p>

  <h2>A stock is one piece; an ETF can be a basket</h2>
  <p>A share (also called a stock) is an ownership interest in a company. <a href={STOCKS}>Investor.gov</a>, the SEC’s education site, describes stocks as a piece of ownership in a company and explains that people buy them for price appreciation, for dividends the company declares, or to vote.</p>
  <p>An ETF is something else: a product that trades on an exchange and, per <a href={ETFS}>Investor.gov’s official explanation</a>, pools money from many investors and invests it in stocks, bonds, money-market instruments or other assets. When you buy an ETF share, you buy a portion of that portfolio.</p>
  <p>In plain terms: think about the week’s grocery run. One individual stock is like filling your bag with a single food. A broad ETF looks more like a basket with several. If one item goes bad, you do not lose the whole haul.</p>
  <p>But check the basket. The same SEC page warns that <strong>not every ETF is broadly diversified</strong>: some hold few positions or even track the performance of a single stock. And diversifying is not insurance against losses. In <a href={RISK}>“What is Risk?”</a>, Investor.gov notes that a stock makes you an owner of a piece of a company and that if the company fails, common stockholders are last in line and may receive nothing; it also notes that large-company stocks have lost money, on average, roughly one year in three.</p>

  <CompareTable cols={["What you hold", "What it may offer", "Main risk or limitation"]} rows={[
    { label: "Individual stock", cells: ["An ownership interest in a company", "Possible appreciation and dividends if the company declares them", "Concentration: you ride with one company"] },
    { label: "ETF", cells: ["A portion of a fund’s portfolio", "Exposure to a portfolio or strategy, with varying diversification", "Market losses; some ETFs are little diversified"] },
    { label: "Savings account", cells: ["A deposit with a financial institution", "Access to your money and interest under its terms", "Variable rate, fees and lost purchasing power"] },
    { label: "Digital dollars in vaults", cells: ["Cryptoassets used in a strategy", "Variable interest depending on market activity", "Asset, contract, strategy and liquidity risks"] },
  ]} />
  <p>This table does not rank products from best to worst, and it does not treat their risks as equal. And a warning worth repeating: something called “digital dollars” is not a bank deposit and does not protect what you put in.</p>

  <h2>A savings account has a different job</h2>
  <p>A savings account does not make you an owner of anything. It is a deposit governed by an institution’s terms: interest, fees, requirements and rules for getting your money out. If you live in Puerto Rico, compare local banks and cooperatives <strong>by the specific product</strong>, not just by the institution’s name. Ask about the annual percentage yield, whether it can change, the minimum balance, and the fees that could eat part of what you earn.</p>
  <p>Also separate a savings deposit from member contributions or other products a cooperative offers: do not assume identical terms or protection. To understand that other way of saving, read <Link to="/en/blog/how-saving-at-a-credit-union-works">how saving at a credit union works</Link>.</p>
  <p>Then check who insures the balance. For participating banks, coverage is verified with the <a href={FDIC}>FDIC</a> and the institution’s legal name in <a href={BANKFIND}>BankFind Suite</a>. For a Puerto Rican savings and credit cooperative operating under Law 255-2002, <a href={COSSEC}>COSSEC</a> administers the Share and Deposit Insurance Fund. For a federally insured credit union, <a href={NCUA}>NCUA</a> share insurance covers member accounts up to $250,000 per owner, per institution, per ownership category. The institution, the product and whose name is on the account all matter.</p>
  <Callout>Deposit insurance does not cover market losses on stocks, ETFs or cryptoassets. Holding them in an app or buying them through a bank does not turn them into insured deposits.</Callout>
  <p>If you want to see how that distinction applies to an app showing dollar balances, we walk through it in <Link to="/en/blog/app-deposit-insurance-puerto-rico">how to check whether your balance has deposit insurance</Link>.</p>

  <h2>First the timeline, then the return</h2>
  <p>Before comparing products, compare time frames. Investor.gov’s page on <a href={ALLOC}>asset allocation and diversification</a> explains that the decision depends on two things: your time horizon (how many months or years you plan to wait) and your risk tolerance (how much you are willing to lose in exchange for a larger gain). In plain terms: do not give your car-repair money the same job as money you will not need for many years.</p>
  <p>Split it into three piles:</p>
  <ul>
    <li><strong>Upcoming expenses and emergencies:</strong> prioritize availability, stability and protection you can verify. Being able to sell an investment does not mean recovering what you put in.</li>
    <li><strong>Long-term goals:</strong> a diversified investment may belong in the plan if you can withstand declines without selling to pay for essentials.</li>
    <li><strong>Money for experimenting:</strong> keep it separate from obligations and from your emergency fund, and decide how much you could lose without it hurting.</li>
  </ul>
  <p>For that first pile the practical question is often <Link to="/en/blog/dollars-or-fixed-term-deposit">dollars or a fixed-term deposit</Link>, and for anything that depends on using the money today, <Link to="/en/blog/what-is-liquidity-bank-account-app">what liquidity is and when you can use your dollars</Link>.</p>

  <h2>What eats the gain: commissions and expenses</h2>
  <p>Before buying stocks or ETFs, review commissions, fund expenses, the difference between buying and selling prices, market hours and settlement times. Selling and having cash available to withdraw do not always happen on the same day.</p>
  <p>The SEC’s <a href={FEES}>official bulletin on mutual fund and ETF fees and expenses</a> puts it bluntly: expenses reduce returns, and a fund with higher costs must perform better than a cheaper one to give you the same result. Those costs appear in the prospectus fee table as an annual percentage.</p>
  <p>One more local detail: do not automatically follow tax guidance written for residents of a U.S. state. Tax residency, income type and the account structure can change the treatment. Confirm your situation with Hacienda and with a professional who knows your case.</p>

  <h2>Where Bóveda Market fits</h2>
  <p>Bóveda Market is a noncustodial interface for managing digital dollars, Bitcoin and smart-vault strategies, with Autopilot and Google account sign-in. That describes features, not guarantees.</p>
  <p><strong>Interest is variable and not guaranteed.</strong> Self-custody does not remove mistakes, smart-contract failures or strategy risks. A digital dollar can lose its dollar reference and Bitcoin can fall sharply. None of this is a deposit insured by FDIC, COSSEC or NCUA, and do not assume a withdrawal will be instant or free. Before using a vault, review costs, available liquidity and the steps to turn the balance into money you can spend here.</p>
  <p>If the mechanics behind that variable interest interest you, we explain <Link to="/en/blog/crypto-liquidity-pool-explained">how a liquidity pool works</Link>, and if you are deciding between saving and investing, start with <Link to="/en/blog/saving-vs-investing">saving vs. investing made simple</Link>. To compare account returns, see <Link to="/en/blog/best-savings-interest-puerto-rico">which bank or cooperative pays better interest</Link>. And for what would happen if Bóveda were gone, read <Link to="/en/blog/what-happens-to-my-money-if-boveda-disappears">what happens to your money if Bóveda disappears</Link> and the <Link to="/en/terms">current terms</Link>.</p>

  <Checklist title="Before you decide" items={[
    "I know what I am buying: a company, a basket, or a deposit.",
    "I know when I need the money and how much I could lose without jeopardizing essentials.",
    "I checked who insures the balance, if anyone, and read the fees, time frames and withdrawal path.",
  ]} />

  <h2>Give every dollar a job</h2>
  <p>The answer to “share vs etf” starts with telling a company apart from a fund. The decision about your paycheck starts earlier: when you will need that money, and what loss you can live with.</p>
  <p>You do not have to jump in headfirst. Separating your money by purpose is already a good first step, and after that the next search stops being a guess.</p>

  <p className="text-sm text-muted-foreground">Sources checked November 30, 2026: Investor.gov (SEC), FDIC, COSSEC and NCUA, linked in the text; ETF inflow figures come from Reuters, InvestmentNews and Benzinga, cited with links. Illustrative scene and educational content: not personal advice, and it does not replace the terms of your account or of the product you are evaluating.</p>
</>;
