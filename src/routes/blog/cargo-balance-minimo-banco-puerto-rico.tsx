import { createFileRoute, Link } from "@tanstack/react-router";
import { PostLayout, postHead } from "@/components/blog-layout";
import { Callout, Checklist, CompareTable } from "@/components/blog-visuals";

const P = "/blog/cargo-balance-minimo-banco-puerto-rico";
const REDDIT_FIVE = "https://www.reddit.com/r/PuertoRico/comments/1ubuvwa/banco_popular_te_cobra_un_cargo_de_5_mensuales/";
const REDDIT_COOP = "https://www.reddit.com/r/PuertoRico/comments/1wgnh1h/saben_donde_hay_cooperativas_en_guaynabo_o/";
const REDDIT_NOFEE = "https://www.reddit.com/r/PuertoRico/comments/1ai771g/banco_local_sin_cargos_por_servicio_mensual/";
const CFPB_FEE = "https://www.consumerfinance.gov/ask-cfpb/why-am-i-being-charged-a-monthly-maintenance-fee-for-my-bank-or-credit-union-account-en-2151/";
const CFPB_GUIDE = "https://files.consumerfinance.gov/f/documents/cfpb_adult-fin-ed_consumer-guide-to-managing-your-checking-account.pdf";
const POPULAR = "https://www.popular.com/cuentas-cheques/mi-cuenta/";
const COSSEC = "https://www.cossec.pr.gov/";

export const Route = createFileRoute("/blog/cargo-balance-minimo-banco-puerto-rico")({
  staticData: { sitemap: true }, head: () => postHead("es", P), component: Page,
});
export function Page() { return <PostLayout path={P} es={ES} enBody={EN} />; }

const ES = <>
  <p>Si tu banco te cobra todos los meses por no tener cierto balance, no es que estés haciendo algo mal. Es una condición de tu cuenta, y casi siempre tiene salida.</p>
  <h2>«Me cobraron $5 por tener poco dinero»</h2>
  <p>Es fin de mes en Bayamón. Abres el estado de cuenta y, entre la compra y la gasolina, aparece una línea pequeña: «cargo por servicio». No es mucho, pero duele, porque te lo cobraron justo el mes que la cuenta estaba más flaca.</p>
  <p>Lo marcas con lápiz y haces la cuenta: si pasa todos los meses, son chavitos que se van sin que compres nada.</p>
  <p><em>La escena es ilustrativa, pero la frustración es real: en Reddit, residentes de Puerto Rico han preguntado <a href={REDDIT_FIVE}>qué hacer cuando les cobran $5 mensuales por tener menos de $500</a> y han buscado <a href={REDDIT_COOP}>cuentas de ahorro que no penalicen bajar de ese balance</a>. Son experiencias individuales; las condiciones de cada cuenta pueden cambiar.</em></p>
  <p>Si el cargo te come lo poco que ahorras, lee <Link to="/blog/de-microprestamos-a-microahorro">de micropréstamos a microahorro</Link> y <Link to="/blog/fondo-de-emergencia-a-los-40-empezar-de-cero">cómo crear un fondo de emergencia desde $20</Link>.</p>
  <Callout>Un cargo de $5 al mes son $60 al año. En una cuenta con poco dinero, eso puede ser más de lo que te pagan en intereses.</Callout>
  <h2>Por qué te cobran y qué dice la ley</h2>
  <p>Según la <a href={CFPB_FEE}>Oficina para la Protección Financiera del Consumidor (CFPB)</a>, los bancos y cooperativas pueden cobrar un cargo mensual de mantenimiento, pero deben decirte desde el principio cuánto es y cómo evitarlo. Si luego cambian el cargo, tienen que avisarte por escrito.</p>
  <p>Muchas instituciones lo eliminan si cumples una condición: mantener un balance mínimo, recibir depósito directo o tener cierta edad. Por ejemplo, Popular informa en su página de <a href={POPULAR}>Mi Cuenta</a> que no cobra el cargo mensual si recibes depósito directo, mantienes un balance promedio combinado de $500 o tienes 25 años o menos. Confirma siempre las condiciones vigentes de tu propia cuenta.</p>
  <h2>1. Busca en tu estado de cuenta qué condición incumpliste</h2>
  <Checklist title="Lo que debes encontrar" items={["El nombre exacto del cargo y la cantidad.", "Si se calcula por balance mínimo diario o por balance promedio del mes.", "Qué otras condiciones lo eliminan: depósito directo, edad, transacciones.", "Si el cargo aplica a cheques, a ahorros o a ambas cuentas."]} />
  <p>Ojo al pillo con la diferencia entre <strong>balance mínimo</strong> y <strong>balance promedio</strong>: con el mínimo, un solo día por debajo puede activar el cargo; con el promedio, cuenta todo el mes.</p>
  <h2>2. Prueba primero la salida más fácil</h2>
  <p>Antes de cambiar de banco, pregunta qué opciones tienes dentro del mismo:</p>
  <Checklist title="Preguntas para tu banco o cooperativa" items={["¿Puedo eliminar el cargo con depósito directo de mi cheque o de mis beneficios?", "¿Tienen una cuenta básica, electrónica o para estudiantes sin cargo mensual?", "¿Puedo combinar balances de cheques y ahorros para cumplir el mínimo?", "Si me cobraron por error o por primera vez, ¿pueden reembolsarlo?"]} />
  <p>La <a href={CFPB_GUIDE}>guía de la CFPB para manejar tu cuenta de cheques</a> recomienda precisamente preguntar por estas cuentas y vigilar tu balance para no caer en cargos. En los foros, algunas personas cuentan que <a href={REDDIT_NOFEE}>una transferencia automática mensual les cumplió la condición</a> de su cuenta; verifica si tu producto acepta esa opción antes de depender de ella.</p>
  <h2>3. Compara lo que pagas con lo que recibes</h2>
  <p>Imagina una cuenta de ahorro con $400 que paga un interés anual de 0.10% y cobra $5 al mes cuando bajas de $500:</p>
  <CompareTable cols={["Concepto", "En un año"]} rows={[{ label: "Intereses aproximados", cells: ["$0.40"] }, { label: "Cargos ($5 × 12)", cells: ["$60.00"] }, { label: "Resultado", cells: ["−$59.60"] }]} />
  <p><strong>Las cifras son ilustrativas, no ofertas de una institución.</strong> En arroz y habichuelas: si la cuenta te cobra más de lo que te paga, tu ahorro está retrocediendo aunque no lo toques.</p>
  <p>Para comparar alternativas, lee <Link to="/blog/mejores-intereses-ahorro-puerto-rico">cómo comparar intereses de bancos y cooperativas en Puerto Rico</Link> y <Link to="/blog/ahorrar-en-cooperativa">cómo funciona ahorrar en una cooperativa</Link>. Algunas cooperativas ofrecen cuentas sin balance mínimo; confirma también su seguro con <a href={COSSEC}>COSSEC</a>.</p>
  <h2>4. Si te cambias, hazlo sin revolú</h2>
  <Checklist title="Antes de cerrar la cuenta vieja" items={["Abre la nueva y confirma que no tiene cargo mensual en tu caso.", "Mueve primero el depósito directo y los pagos automáticos.", "Comprueba si tu tarjeta nueva funciona con ATH Móvil, si lo usas.", "Deja pasar un ciclo completo antes de cerrar la cuenta anterior."]} />
  <p>Si te preocupa perder ATH Móvil al cambiar, aquí explicamos <Link to="/blog/ahorrar-sin-perder-ath-movil-puerto-rico">cómo ahorrar sin perder ATH Móvil en Puerto Rico</Link>.</p>
  <h2>¿Dónde entra Bóveda Market?</h2>
  <p>Bóveda Market no es un banco ni una cuenta asegurada, y no es la solución para el dinero de tus gastos o tu fondo de emergencia. Es una interfaz intermediaria para acceder a bóvedas inteligentes; no custodia tus fondos ni garantiza ganancias, y <strong>puedes perder capital</strong>.</p>
  <p>Si ya resolviste los cargos y tienes tus gastos cubiertos, puedes estudiar aparte si quieres dedicar una cantidad pequeña que puedas permitirte perder. Primero tapa el roto: dejar de pagar $60 al año por tener poco dinero es una ganancia segura.</p>
  <h2>Tu tarea de hoy</h2>
  <p>Busca en tu último estado de cuenta la línea del cargo, anota la cantidad y llama o escribe a tu institución con las preguntas de arriba. Diez minutos pueden ahorrarte un dinero que no tienes por qué estar regalando.</p>
  <p><em>Contenido educativo, no asesoría financiera personalizada. Verifica cargos, condiciones y cobertura directamente con cada institución.</em></p>
</>;

const EN = <>
  <p>If your bank charges you every month for not keeping a certain balance, you are not doing anything wrong. It is a condition of your account, and there is almost always a way out.</p>
  <h2>“They charged me $5 for having too little money”</h2>
  <p>It is the end of the month in Bayamón. You open your statement and, between groceries and gas, there is a small line: “service charge.” It is not much, but it stings, because it hit the month your account was thinnest.</p>
  <p>You circle it in pencil and do the math: if it happens every month, that is money leaving without buying anything.</p>
  <p><em>The scene is illustrative, but the frustration is real: on Reddit, Puerto Rico residents have asked <a href={REDDIT_FIVE}>what to do when they are charged $5 a month for keeping less than $500</a> and have looked for <a href={REDDIT_COOP}>savings accounts that do not penalize dropping below that balance</a>. These are individual experiences; account terms can change.</em></p>
  <p>If the fee eats what little you save, read <Link to="/en/blog/from-microloans-to-micro-savings">from microloans to micro-savings</Link> and <Link to="/en/blog/emergency-fund-at-40-starting-from-zero">how to build an emergency fund from $20</Link>.</p>
  <Callout>A $5 monthly fee is $60 a year. In an account with little money, that can be more than the interest it pays.</Callout>
  <h2>Why they charge you and what the rules say</h2>
  <p>According to the <a href={CFPB_FEE}>Consumer Financial Protection Bureau (CFPB)</a>, banks and credit unions may charge a monthly maintenance fee, but they must tell you up front how much it is and how to avoid it. If they change it later, they must notify you in writing.</p>
  <p>Many institutions waive it if you meet one condition: a minimum balance, direct deposit or a certain age. For example, Popular states on its <a href={POPULAR}>Mi Cuenta</a> page that the monthly fee is waived with direct deposit, a $500 combined average balance or being 25 or younger. Always confirm the current terms of your own account.</p>
  <h2>1. Find which condition you missed</h2>
  <Checklist title="What to look for" items={["The exact name and amount of the fee.", "Whether it uses the minimum daily balance or the monthly average.", "Other conditions that waive it: direct deposit, age, transactions.", "Whether it applies to checking, savings or both."]} />
  <p>Watch the difference between a <strong>minimum balance</strong> and an <strong>average balance</strong>: with a minimum, one day below can trigger the fee; with an average, the whole month counts.</p>
  <h2>2. Try the easiest fix first</h2>
  <Checklist title="Questions for your bank or cooperative" items={["Can direct deposit of my paycheck or benefits waive the fee?", "Do you offer a basic, electronic or student account with no monthly fee?", "Can I combine checking and savings balances to meet the minimum?", "If this was the first time or an error, can you refund it?"]} />
  <p>The <a href={CFPB_GUIDE}>CFPB guide to managing your checking account</a> recommends asking about these accounts and tracking your balance. In forums, some people say <a href={REDDIT_NOFEE}>a small monthly automatic transfer met their account’s condition</a>; check whether your product accepts that before relying on it.</p>
  <h2>3. Compare what you pay with what you earn</h2>
  <p>Imagine a savings account holding $400 that pays 0.10% a year and charges $5 a month below $500:</p>
  <CompareTable cols={["Item", "Over one year"]} rows={[{ label: "Approximate interest", cells: ["$0.40"] }, { label: "Fees ($5 × 12)", cells: ["$60.00"] }, { label: "Result", cells: ["−$59.60"] }]} />
  <p><strong>These figures are illustrative, not offers from any institution.</strong> Bottom line: if the account charges more than it pays, your savings shrink even when you do not touch them.</p>
  <p>To compare alternatives, read <Link to="/en/blog/best-savings-interest-puerto-rico">how to compare bank and cooperative savings rates in Puerto Rico</Link> and <Link to="/en/blog/how-saving-at-a-credit-union-works">how saving at a credit union works</Link>. Some cooperatives offer accounts with no minimum balance; also confirm their insurance with <a href={COSSEC}>COSSEC</a>.</p>
  <h2>4. If you switch, do it without a mess</h2>
  <Checklist title="Before closing the old account" items={["Open the new one and confirm it has no monthly fee in your case.", "Move direct deposit and automatic payments first.", "Check that your new card works with ATH Móvil, if you use it.", "Wait one full cycle before closing the old account."]} />
  <p>If you worry about losing ATH Móvil when switching, read <Link to="/en/blog/save-without-losing-ath-movil-puerto-rico">how to save without losing ATH Móvil in Puerto Rico</Link>.</p>
  <h2>Where does Bóveda Market fit?</h2>
  <p>Bóveda Market is not a bank or an insured account, and it is not the answer for your spending money or emergency fund. It is an intermediary interface to smart vaults; it does not custody your funds or guarantee earnings, and <strong>you can lose principal</strong>.</p>
  <p>Once the fees are solved and your expenses are covered, you can separately consider a small amount you can afford to lose. Fix the leak first: no longer paying $60 a year for having little money is a guaranteed gain.</p>
  <h2>Your task for today</h2>
  <p>Find the fee line on your latest statement, write down the amount and contact your institution with the questions above. Ten minutes can save you money you have no reason to give away.</p>
  <p><em>Educational content, not personalized financial advice. Verify fees, terms and coverage directly with each institution.</em></p>
</>;
