import { Link } from "@tanstack/react-router";
import { PostLayout, postHead } from "@/components/blog-layout";
import { Callout, Checklist, CompareTable } from "@/components/blog-visuals";

const P = "/blog/dolares-en-el-celular-sin-cuenta-en-estados-unidos";

export function Page() { return <PostLayout path={P} es={ES} enBody={EN} />; }

const SFC = "https://www.superfinanciera.gov.co/publicaciones/10115324/que-son-los-activos-digitales-o-criptoactivos/";
const BCRD = "https://www.bancentral.gov.do/a/d/5196-comunicado-sobre-criptomonedas-y-monedas-y-activos-virtuales";
const ext = { target: "_blank", rel: "noopener noreferrer" } as const;

const ES = <>
  <p>Mucha gente en Bogotá, Santo Domingo o Monterrey quiere guardar una parte de su plata en dólares, pero abrir una cuenta en Estados Unidos suele pedir viajar, papeles o un número de seguro social. Hoy existe otra vía: los dólares digitales en el celular. Vamos a ver qué son, cómo se empieza y qué riesgos tienen, sin rodeos.</p>
  <h2>Dólares digitales o cuenta bancaria en EE. UU.</h2>
  <CompareTable cols={["Opción", "Qué necesitas", "Ventaja", "Cuidado"]} rows={[
    { label: "Efectivo en dólares", cells: ["Comprarlos en una casa de cambio", "Lo tienes en la mano", "Robo, pérdida, no genera nada"] },
    { label: "Cuenta en dólares en tu país", cells: ["Los requisitos de tu banco", "Supervisión local", "Disponibilidad y cargos varían"] },
    { label: "Cuenta en Estados Unidos", cells: ["A menudo viajar o documentos de EE. UU.", "Protección de la FDIC", "Difícil de abrir desde fuera"] },
    { label: "Dólares digitales en una app", cells: ["Celular y correo o Google", "Rápido, desde casa", "Sin seguro de depósitos"] },
  ]} />
  <p>Si te interesa una cuenta en dólares en tu país, pregúntale directamente a tu banco si la ofrece a personas naturales, con qué requisitos y qué cargos tiene: cambia de entidad a entidad.</p>
  <h2>Qué son los dólares digitales</h2>
  <p>Son monedas digitales diseñadas para valer un dólar, como USDC, que se guardan en una billetera digital en tu celular. No son billetes ni un depósito bancario: su valor depende de que el emisor mantenga reservas, y pueden perder la paridad. Lo básico está en <Link to="/blog/dolares-digitales-en-el-celular">dólares digitales en el celular</Link>; aquí nos enfocamos en cómo empezar desde Latinoamérica.</p>
  <h2>Cómo tener USDC sin cuenta bancaria en EE. UU.</h2>
  <ol className="list-decimal space-y-1 pl-6">
    <li>Entras a una app con tu correo o tu cuenta de Google.</li>
    <li>La app crea una billetera digital a tu nombre.</li>
    <li>Compras dólares digitales con un proveedor autorizado o los recibes de un familiar.</li>
    <li>Decides si los dejas quietos o los pones en una bóveda con rendimiento variable.</li>
    <li>Cuando los necesites, los conviertes a tu moneda con un proveedor de retiro.</li>
  </ol>
  <h2>Lo que dicen las autoridades</h2>
  <p>En Colombia, la <a href={SFC} {...ext}>Superintendencia Financiera</a> explica que los criptoactivos no son moneda ni dinero reconocido legalmente, que su negociación no está regulada ni supervisada por una autoridad estatal y que puedes perder tus recursos. Si ahorras desde allá, lee <Link to="/blog/ahorrar-en-dolares-desde-colombia">ahorrar en dólares desde Colombia</Link>, que incluye lo que toca declarar.</p>
  <p>En República Dominicana, el <a href={BCRD} {...ext}>Banco Central</a> ha comunicado que las criptomonedas y activos virtuales no tienen curso legal, no cuentan con su respaldo y que quien los adquiere lo hace a su propio riesgo.</p>
  <Callout>Los dólares digitales no son depósitos asegurados y puedes perder dinero. Desconfía de cualquiera que te prometa ganancias fijas.</Callout>
  <Checklist title="Antes de empezar" items={[
    "Nunca compartas tu código de acceso.",
    "Prueba primero con una cantidad pequeña.",
    "Confirma cuánto cuesta convertir de vuelta a tu moneda.",
    "Deja tu fondo de emergencia en tu moneda y disponible.",
  ]} />
  <p>Para decidir cuánto poner en dólares, mira <Link to="/blog/cuanto-pierden-tus-ahorros-por-inflacion">cuánto poder de compra pierden tus ahorros por la inflación</Link>.</p>
  <p className="text-sm text-muted-foreground">Fuentes consultadas el 30 de noviembre de 2026: Superintendencia Financiera de Colombia y Banco Central de la República Dominicana.</p>
  <section><h2>Preguntas frecuentes sobre dólares digitales</h2>
    <h3>¿Necesito una cuenta bancaria estadounidense?</h3><p>No para tener USDC en una billetera. Para comprarlo o retirarlo, el proveedor puede pedir identificación y un método de pago disponible en tu país.</p>
    <h3>¿USDC es un depósito bancario?</h3><p>No. Es una stablecoin diseñada para mantener el valor de un dólar, con riesgos de emisor y de pérdida de paridad; no tiene seguro de depósitos.</p>
    <h3>¿Cómo convierto de vuelta a mi moneda?</h3><p>Revisa un proveedor compatible con tu cuenta, la red, el importe final y los tiempos. Sigue la <Link to="/guias/retirar-coinbase">guía para retirar con Coinbase</Link>.</p>
  </section>

</>;

const EN = <>
  <p>Many people in Bogotá, Santo Domingo or Monterrey want to keep part of their money in dollars, but opening a U.S. account usually requires travel, paperwork or a Social Security number. Today there's another route: digital dollars on your phone. Here's what they are, how to start and what the risks are.</p>
  <h2>Digital dollars or a US bank account</h2>
  <CompareTable cols={["Option", "What you need", "Advantage", "Watch out"]} rows={[
    { label: "Cash dollars", cells: ["Buy them at an exchange house", "In your hand", "Theft, loss, earns nothing"] },
    { label: "Dollar account in your country", cells: ["Your bank's requirements", "Local supervision", "Availability and fees vary"] },
    { label: "U.S. account", cells: ["Often travel or U.S. documents", "FDIC protection", "Hard to open from abroad"] },
    { label: "Digital dollars in an app", cells: ["Phone and email or Google", "Fast, from home", "No deposit insurance"] },
  ]} />
  <p>If you want a dollar account in your country, ask your bank directly whether it offers one to individuals, the requirements and the fees: it varies by institution.</p>
  <h2>What digital dollars are</h2>
  <p>They are digital coins designed to be worth one dollar, like USDC, kept in a digital wallet on your phone. They are not cash or a bank deposit: their value depends on the issuer keeping reserves, and they can lose their peg. The basics are in <Link to="/en/blog/digital-dollars-on-your-phone">digital dollars on your phone</Link>; here we focus on getting started from Latin America.</p>
  <h2>How to hold USDC without a US bank account</h2>
  <ol className="list-decimal space-y-1 pl-6">
    <li>Sign in to an app with your email or Google account.</li>
    <li>The app creates a digital wallet in your name.</li>
    <li>Buy digital dollars from an authorized provider or receive them from family.</li>
    <li>Decide whether to leave them or use a vault with variable yield.</li>
    <li>When you need them, convert them to your currency through a withdrawal provider.</li>
  </ol>
  <h2>What authorities say</h2>
  <p>In Colombia, the <a href={SFC} {...ext}>Financial Superintendence</a> explains that crypto-assets are not legally recognized money, their trading isn't regulated or supervised by a state authority, and you can lose your funds. If you save from there, read <Link to="/en/blog/saving-dollars-from-colombia">saving dollars from Colombia</Link>, including what to report.</p>
  <p>In the Dominican Republic, the <a href={BCRD} {...ext}>Central Bank</a> has stated that cryptocurrencies and virtual assets are not legal tender, are not backed by it, and that buyers acquire them at their own risk.</p>
  <Callout>Digital dollars are not insured deposits and you can lose money. Be wary of anyone promising fixed gains.</Callout>
  <Checklist title="Before you start" items={[
    "Never share your access code.",
    "Try a small amount first.",
    "Check how much it costs to convert back to your currency.",
    "Keep your emergency fund in your currency and accessible.",
  ]} />
  <p>To decide how much to keep in dollars, see <Link to="/en/blog/how-much-savings-lose-to-inflation">how much buying power your savings lose to inflation</Link>.</p>
  <p className="text-sm text-muted-foreground">Sources consulted on November 30, 2026: Financial Superintendence of Colombia and Central Bank of the Dominican Republic.</p>
  <section><h2>Digital dollars FAQ</h2>
    <h3>Do I need a US bank account?</h3><p>Not to hold USDC in a wallet. Buying or withdrawing through a provider may require identification and a payment method available in your country.</p>
    <h3>Is USDC a bank deposit?</h3><p>No. It is a stablecoin designed to track one dollar, with issuer and depegging risks; it is not an insured bank deposit.</p>
    <h3>How do I convert back to my currency?</h3><p>Check a provider compatible with your account, the network, final amount and timing. Follow the <Link to="/en/guides/withdraw-to-coinbase">Coinbase withdrawal guide</Link>.</p>
  </section>

</>;
