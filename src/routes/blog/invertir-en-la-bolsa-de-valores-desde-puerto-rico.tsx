import { createFileRoute, Link } from "@tanstack/react-router";
import { PostLayout, postHead } from "@/components/blog-layout";
import { Callout, CompareTable } from "@/components/blog-visuals";

const P = "/blog/invertir-en-la-bolsa-de-valores-desde-puerto-rico";
export const Route = createFileRoute("/blog/invertir-en-la-bolsa-de-valores-desde-puerto-rico")({
  staticData: { sitemap: true }, head: () => postHead("es", P), component: Page,
});
export function Page() { return <PostLayout path={P} es={ES} enBody={EN} />; }

const ES = <>
  <p><strong>Respuesta corta:</strong> sí, desde Puerto Rico puedes invertir en la bolsa de valores con una cuenta en una casa de corretaje regulada. Pero, si vas a empezar con poco dinero, las comisiones fijas, los mínimos y los nervios de ver tu dinero subir y bajar pueden jugar en tu contra. Aquí te explicamos cómo funciona, cuánto necesitas y qué otras opciones tienes.</p>
  <h2>¿Qué es la bolsa de valores, en palabras sencillas?</h2>
  <p>La bolsa es un mercado donde se compran y venden pedacitos de empresas (acciones) o canastas de muchas empresas (fondos indexados o ETF). Si a la empresa le va bien, tu pedacito puede valer más; si le va mal, puede valer menos. Nadie te garantiza ganancias.</p>
  <h2>Cómo empezar en 3 pasos</h2>
  <ol>
    <li><strong>Elige una casa de corretaje regulada.</strong> Comprueba que esté registrada ante la SEC y que sea miembro de FINRA y SIPC. Fíjate bien en las mensualidades, los mínimos y las comisiones de retiro.</li>
    <li><strong>Abre y verifica tu cuenta.</strong> Normalmente te pedirán identificación, seguro social y una cuenta de banco para transferir el dinero.</li>
    <li><strong>Compra con calma.</strong> Para principiantes, un fondo indexado amplio suele ser más sencillo que escoger acciones sueltas. Piensa a largo plazo y no inviertas dinero que vayas a necesitar pronto.</li>
  </ol>
  <p>Antes de abrir nada, repasa <Link to="/guias/invertir-sin-estafas">cómo invertir sin caer en estafas</Link>.</p>
  <h2>El problema de empezar con poco: las comisiones fijas</h2>
  <p>Una mensualidad fija pesa mucho cuando tu cuenta es pequeña. Por ejemplo, si pagas $3 al mes por una inversión de $50, son $36 al año: más del 70% de lo que invertiste, antes de ganar un solo centavo. Haz esa cuenta antes de escoger plataforma.</p>
  <h2>Comparativa honesta</h2>
  <CompareTable cols={["", "Cuenta de ahorro en banco", "Bolsa de valores", "Bóveda inteligente en dólares digitales"]} rows={[
    { label: "Para empezar", cells: ["Bajo", "Varía según la plataforma", "Desde $20"] },
    { label: "Mensualidad", cells: ["Depende del banco", "Algunas plataformas la cobran", "Sin mensualidad"] },
    { label: "De dónde viene la ganancia", cells: ["Intereses del banco, a menudo bajos", "Que suba el precio de las empresas o los dividendos", "Comisiones por uso, variables"] },
    { label: "Riesgo", cells: ["Bajo, asegurado hasta los límites de la FDIC", "El precio sube y baja", "Variable, sin garantía ni seguro de la FDIC"] },
    { label: "Retiro", cells: ["Inmediato", "Unos días hábiles", "Cuando quieras"] },
  ]} />
  <p>Si quieres profundizar, compara <Link to="/blog/acciones-etf-o-cuenta-de-ahorro">acciones, ETF o cuenta de ahorro</Link>.</p>
  <h2>Otra opción: poner a trabajar tus dólares digitales</h2>
  <p>En Bóveda Market depositas <Link to="/guias/que-es-usdc">dólares digitales</Link> en una bóveda inteligente que puede generar comisiones por uso. No dependes de que una empresa suba en Wall Street. Depositar no cuesta nada; al abrir tu primera bóveda pagas una activación única.</p>
  <p><Link to="/portfolio"><strong>Empieza desde $20 →</strong></Link></p>
  <p>Antes de invertir, asegúrate de tener un colchón: lee <Link to="/blog/ahorrar-vs-invertir">ahorrar vs. invertir</Link> y <Link to="/blog/fondo-de-emergencia-a-los-40-empezar-de-cero">cómo crear un fondo de emergencia</Link>. Si prefieres empezar a generar intereses sin abrir una cuenta de corretaje, puedes <Link to="/portfolio">comenzar con Sofía desde $20</Link>.</p>
  <Callout>Los dólares digitales no son depósitos asegurados, los rendimientos varían, no están garantizados y puedes perder dinero. Prueba primero con una cantidad pequeña.</Callout>
  <h2>Preguntas frecuentes</h2>
  <p><strong>¿Necesito mucho dinero para invertir en la bolsa?</strong> No. Muchas plataformas permiten comprar fracciones de acciones, pero revisa las comisiones.</p>
  <p><strong>¿Tengo que declarar mis ganancias?</strong> Por lo general, sí. En Puerto Rico aplican reglas de Hacienda y del IRS, así que consulta tu caso con un contador.</p>
  <p><strong>¿Qué es más seguro, la bolsa o el banco?</strong> La cuenta en el banco está asegurada hasta los límites de la FDIC. La bolsa no te protege de las pérdidas del mercado.</p>
  <p><strong>¿Puedo hacer ambas cosas?</strong> Claro. Mucha gente separa un fondo de emergencia, una inversión a largo plazo y una parte para probar alternativas.</p>
  <h2>En resumen</h2>
  <p>La bolsa es una herramienta poderosa a largo plazo, pero empezar con poco y pagando mensualidades sale caro. Compara costos, empieza con lo que puedas aguantar y, si quieres otra forma de poner a trabajar tus chavos, la puerta está abierta.</p>
  <p>Lee también: <Link to="/blog/adios-dinero-en-efectivo-ley-centavo-puerto-rico">¿Adiós al dinero en efectivo? La nueva ley del centavo en Puerto Rico</Link>.</p>
  <p className="text-sm text-muted-foreground">Este contenido es educativo y no es asesoría financiera ni contributiva. El ejemplo de $3 al mes es ilustrativo y no corresponde a ninguna plataforma en particular.</p>
</>;

const EN = <>
  <p><strong>Short answer:</strong> yes, from Puerto Rico you can invest in the stock market with an account at a regulated brokerage. But if you're starting with little money, fixed fees, minimums and the stress of watching your money go up and down can work against you. Here's how it works, how much you need and what other options you have.</p>
  <h2>What is the stock market, in plain words?</h2>
  <p>The stock market is where people buy and sell small pieces of companies (stocks) or baskets of many companies (index funds or ETFs). If the company does well, your piece may be worth more; if it does badly, it may be worth less. Nobody guarantees gains.</p>
  <h2>How to start in 3 steps</h2>
  <ol>
    <li><strong>Pick a regulated brokerage.</strong> Check that it's registered with the SEC and is a FINRA and SIPC member. Look closely at monthly fees, minimums and withdrawal fees.</li>
    <li><strong>Open and verify your account.</strong> You'll usually need ID, a Social Security number and a bank account to transfer money.</li>
    <li><strong>Buy calmly.</strong> For beginners, a broad index fund is often simpler than picking single stocks. Think long term and don't invest money you'll need soon.</li>
  </ol>
  <p>Before opening anything, review <Link to="/en/guides/avoid-investment-scams">how to avoid investment scams</Link>.</p>
  <h2>The problem with starting small: fixed fees</h2>
  <p>A fixed monthly fee weighs a lot on a small account. For example, paying $3 a month on a $50 investment is $36 a year: more than 70% of what you invested, before earning a single cent. Run that math before choosing a platform.</p>
  <h2>An honest comparison</h2>
  <CompareTable cols={["", "Bank savings account", "Stock market", "Smart vault in digital dollars"]} rows={[
    { label: "To start", cells: ["Low", "Depends on the platform", "From $20"] },
    { label: "Monthly fee", cells: ["Depends on the bank", "Some platforms charge one", "No monthly fee"] },
    { label: "Where gains come from", cells: ["Bank interest, often low", "Rising share prices or dividends", "Usage fees, variable"] },
    { label: "Risk", cells: ["Low, insured up to FDIC limits", "Prices go up and down", "Variable, no guarantee or FDIC insurance"] },
    { label: "Withdrawal", cells: ["Immediate", "A few business days", "Whenever you want"] },
  ]} />
  <p>To dig deeper, compare <Link to="/en/blog/stocks-etfs-or-a-savings-account">stocks, ETFs or a savings account</Link>.</p>
  <h2>Another option: put your digital dollars to work</h2>
  <p>With Bóveda Market you deposit <Link to="/en/guides/what-is-usdc">digital dollars</Link> into a smart vault that can earn usage fees. You don't depend on a company rising on Wall Street. Depositing is free; opening your first vault has a one-time activation fee.</p>
  <p><Link to="/portfolio"><strong>Start from $20 →</strong></Link></p>
  <p>Before investing, make sure you have a cushion: read <Link to="/en/blog/saving-vs-investing">saving vs. investing</Link> and <Link to="/en/blog/emergency-fund-at-40-starting-from-zero">how to build an emergency fund</Link>. If you'd rather start earning interest without a brokerage account, you can <Link to="/portfolio">start with Sofía from $20</Link>.</p>
  <Callout>Digital dollars are not insured deposits; yields vary, are not guaranteed and you can lose money. Try a small amount first.</Callout>
  <h2>Frequently asked questions</h2>
  <p><strong>Do I need a lot of money to invest in stocks?</strong> No. Many platforms let you buy fractional shares, but check the fees.</p>
  <p><strong>Do I have to report my gains?</strong> Generally, yes. In Puerto Rico both Hacienda and IRS rules apply, so check your case with an accountant.</p>
  <p><strong>Which is safer, the stock market or the bank?</strong> A bank account is insured up to FDIC limits. The stock market doesn't protect you from market losses.</p>
  <p><strong>Can I do both?</strong> Of course. Many people keep an emergency fund, a long-term investment and a small part to try alternatives.</p>
  <h2>Bottom line</h2>
  <p>The stock market is a powerful long-term tool, but starting small while paying monthly fees gets expensive. Compare costs, start with what you can afford and, if you want another way to put your <em>chavos</em> (money, in Puerto Rican slang) to work, the door is open.</p>
  <p>Read also: <Link to="/en/blog/goodbye-cash-puerto-rico-penny-law">Goodbye to Cash? Puerto Rico's New Penny Law</Link>.</p>
  <p className="text-sm text-muted-foreground">This content is educational and is not financial or tax advice. The $3-a-month example is illustrative and does not refer to any specific platform.</p>
</>;
