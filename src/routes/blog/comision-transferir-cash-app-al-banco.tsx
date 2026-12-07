import { createFileRoute, Link } from "@tanstack/react-router";
import { PostLayout, postHead } from "@/components/blog-layout";
import { Callout, Checklist, CompareTable } from "@/components/blog-visuals";

const P = "/blog/comision-transferir-cash-app-al-banco";
const CASH_SPEED = "https://cash.app/help/us/en-US/3073-withdrawal-transfer-speed-options";
const CASH_FEES = "https://cash.app/bank/no-fees";
const REDDIT_FEE = "https://www.reddit.com/r/CashApp/comments/1nwknfg/cashapp_to_bank/";
const REDDIT_PR = "https://www.reddit.com/r/PuertoRico/comments/ts37o0/do_you_think_its_time_to_get_cashapp_working_in/";
const REDDIT_APPS = "https://www.reddit.com/r/PuertoRico/comments/v74zhs/do_money_apps_not_work_in_pr/";

export const Route = createFileRoute("/blog/comision-transferir-cash-app-al-banco")({
  staticData: { sitemap: true }, head: () => postHead("es", P), component: Page,
});
export function Page() { return <PostLayout path={P} es={ES} enBody={EN} />; }

const ES = <>
  <p>Mover dinero de Cash App a tu banco puede salirte gratis o costarte varios dólares. La diferencia está en un solo botón: cuánta prisa tienes.</p>
  <h2>«¿Por qué me cobraron por sacar mi propio dinero?»</h2>
  <p>Es domingo en el Viejo San Juan. Tu prima en Orlando te mandó por Cash App tu parte del regalo de mami. Vas a pasarlo al banco y la app te pregunta: ¿al instante o estándar?</p>
  <p>Le das a «instantáneo» sin pensarlo. Luego miras el recibo y ves que llegó un poco menos de lo que te enviaron.</p>
  <p><em>La escena es ilustrativa, pero la duda es común: en Reddit, usuarios han preguntado <a href={REDDIT_FEE}>cómo evitar pagar una comisión de $21 por una transferencia instantánea</a>. En Puerto Rico, además, varias personas han contado <a href={REDDIT_PR}>problemas para registrar direcciones o cuentas locales</a> y <a href={REDDIT_APPS}>tarjetas rechazadas al vincularlas</a>. Son experiencias individuales: confirma en la app si tu cuenta es elegible.</em></p>
  <Callout>La transferencia estándar no tiene costo. Pagas solo si escoges recibir el dinero al instante.</Callout>
  <h2>Lo que cobra Cash App, según su ayuda oficial</h2>
  <p>La <a href={CASH_SPEED}>página de ayuda de Cash App</a> explica dos opciones para pasar tu balance a una cuenta externa:</p>
  <CompareTable cols={["Opción", "Cuándo llega", "Costo"]} rows={[{ label: "Estándar", cells: ["Usualmente 1 a 3 días laborables", "Gratis"] }, { label: "Instantánea", cells: ["Usualmente de inmediato, a tu tarjeta de débito", "0.5% a 2.5% (mínimo $0.25–$1, máximo $75)"] }]} />
  <p>La app muestra la comisión exacta antes de que confirmes. Ese es el momento de leer con calma, no de tirarse de pecho.</p>
  <h2>Cuánto se va en un envío típico</h2>
  <p>Supongamos que pasas $400 al banco. Con el rango oficial, la comisión instantánea estaría entre:</p>
  <CompareTable cols={["Tasa aplicada", "Comisión", "Te llega"]} rows={[{ label: "0.5%", cells: ["$2.00", "$398.00"] }, { label: "2.5%", cells: ["$10.00", "$390.00"] }, { label: "Estándar", cells: ["$0.00", "$400.00"] }]} />
  <p><strong>Es un ejemplo con el rango publicado; la tasa exacta la muestra la app.</strong> Si lo haces cada semana, $10 por envío serían más de $500 al año. Eso es estirar el peso al revés.</p>
  <h2>Cómo evitar la comisión</h2>
  <Checklist title="Hábitos que ayudan" items={["Escoge «estándar» cuando el dinero no se necesita hoy mismo.", "Mueve el dinero unos días antes de la fecha de pago, no el mismo día.", "Agrupa: una transferencia grande en vez de varias pequeñas, si la comisión mínima te afecta.", "Revisa el recibo de cada retiro en la pestaña de actividad.", "Si el dinero no llega en el tiempo indicado, pide a tu banco que lo localice con el número de referencia del recibo."]} />
  <p>Cash App también indica en su página de <a href={CASH_FEES}>cargos</a> que cobra $2.50 por retiro en cajeros, salvo ciertas condiciones de depósito directo o compras. Cada app tiene su letra pequeña: léela antes de escoger dónde recibes el dinero.</p>
  <h2>¿Y si en Puerto Rico usas otra app?</h2>
  <p>Para pagos dentro de la isla, muchas personas usan ATH Móvil. Si recibes dinero de familia en Estados Unidos o en otro país, compara costos y tiempos en <Link to="/blog/enviar-dinero-puerto-rico-republica-dominicana-colombia">cómo enviar dinero entre Puerto Rico, República Dominicana y Colombia</Link> y en <Link to="/blog/ath-movil-o-dolares-digitales">ATH Móvil o dólares digitales: cuándo conviene cada uno</Link>.</p>
  <p>Y si tu banco te cobra por mantener poco balance después de recibir el dinero, lee <Link to="/blog/cargo-balance-minimo-banco-puerto-rico">cómo evitar el cargo por balance mínimo</Link>.</p>
  <h2>¿Dónde entra Bóveda Market?</h2>
  <p>Bóveda Market no se conecta con Cash App ni es un banco o una cuenta asegurada. Es una interfaz intermediaria para acceder a bóvedas inteligentes en dólares digitales; no custodia tus fondos ni garantiza ganancias, y <strong>puedes perder capital</strong>.</p>
  <p>Si ya tienes tus gastos cubiertos y quieres explorar, primero entiende <Link to="/blog/dolares-en-el-celular-sin-cuenta-en-estados-unidos">cómo funcionan los dólares en el celular sin cuenta en Estados Unidos</Link>. El dinero de la renta o de la luz no va ahí.</p>
  <h2>La regla corta</h2>
  <p>Antes de tocar «confirmar», pregúntate: ¿necesito este dinero hoy? Si la respuesta es no, escoge estándar y deja esos chavitos en tu bolsillo.</p>
  <p><em>Contenido educativo, no asesoría financiera. Las comisiones y la disponibilidad de Cash App pueden cambiar; verifica en la app y en su ayuda oficial.</em></p>
  <p>¿Usas otras apps de pago? También tenemos guías para mover tus dólares a <Link to="/guias/retirar-venmo">Venmo</Link>, <Link to="/guias/retirar-paypal">PayPal</Link>, <Link to="/guias/retirar-strike">Strike</Link> o <Link to="/guias/retirar-robinhood">Robinhood</Link>.</p>
</>;

const EN = <>
  <p>Moving money from Cash App to your bank can be free or cost you several dollars. The difference is one button: how much of a hurry you are in.</p>
  <h2>“Why was I charged to move my own money?”</h2>
  <p>It is Sunday in Old San Juan. Your cousin in Orlando sent your share of Mom’s gift through Cash App. You go to move it to the bank and the app asks: instant or standard?</p>
  <p>You tap “instant” without thinking. Then you check the receipt and see a little less arrived than was sent.</p>
  <p><em>The scene is illustrative, but the question is common: on Reddit, users have asked <a href={REDDIT_FEE}>how to avoid a $21 instant transfer fee</a>. In Puerto Rico, several people have also described <a href={REDDIT_PR}>trouble registering local addresses or accounts</a> and <a href={REDDIT_APPS}>cards declined when linking them</a>. These are individual experiences: check in the app whether your account is eligible.</em></p>
  <Callout>Standard transfers are free. You pay only if you choose to get the money instantly.</Callout>
  <h2>What Cash App charges, per its official help</h2>
  <p>The <a href={CASH_SPEED}>Cash App help page</a> describes two ways to move your balance to an external account:</p>
  <CompareTable cols={["Option", "Arrival", "Cost"]} rows={[{ label: "Standard", cells: ["Usually 1–3 business days", "Free"] }, { label: "Instant", cells: ["Usually immediately, to your debit card", "0.5%–2.5% (min $0.25–$1, max $75)"] }]} />
  <p>The app shows the exact fee before you confirm. That is the moment to read calmly, not to rush.</p>
  <h2>How much goes on a typical transfer</h2>
  <p>Say you move $400 to the bank. With the official range, the instant fee would be between:</p>
  <CompareTable cols={["Rate applied", "Fee", "You receive"]} rows={[{ label: "0.5%", cells: ["$2.00", "$398.00"] }, { label: "2.5%", cells: ["$10.00", "$390.00"] }, { label: "Standard", cells: ["$0.00", "$400.00"] }]} />
  <p><strong>This example uses the published range; the app shows the exact rate.</strong> Weekly, $10 per transfer would be more than $500 a year.</p>
  <h2>How to avoid the fee</h2>
  <Checklist title="Helpful habits" items={["Choose standard when you do not need the money today.", "Move money a few days before a bill is due, not the same day.", "Batch: one larger transfer instead of several small ones, if the minimum fee affects you.", "Check each withdrawal receipt in the activity tab.", "If money does not arrive on time, ask your bank to trace it using the receipt’s reference number."]} />
  <p>Cash App also states on its <a href={CASH_FEES}>fees page</a> that ATM withdrawals cost $2.50, except under certain direct-deposit or spending conditions. Every app has fine print: read it before choosing where to receive money.</p>
  <h2>What if you use another app in Puerto Rico?</h2>
  <p>For payments on the island, many people use ATH Móvil. If you receive money from family in the U.S. or abroad, compare costs and timing in <Link to="/en/blog/send-money-puerto-rico-dominican-republic-colombia">how to send money between Puerto Rico, the Dominican Republic and Colombia</Link> and <Link to="/en/blog/ath-movil-or-digital-dollars">ATH Móvil or digital dollars: when each one makes sense</Link>.</p>
  <p>And if your bank charges you for keeping a low balance, read <Link to="/en/blog/minimum-balance-fee-bank-puerto-rico">how to avoid a minimum balance fee</Link>.</p>
  <h2>Where does Bóveda Market fit?</h2>
  <p>Bóveda Market does not connect to Cash App and is not a bank or an insured account. It is an intermediary interface to smart vaults in digital dollars; it does not custody your funds or guarantee earnings, and <strong>you can lose principal</strong>.</p>
  <p>If your expenses are covered and you want to explore, first understand <Link to="/en/blog/dollars-on-your-phone-without-us-bank-account">how dollars on your phone work without a U.S. bank account</Link>. Rent or electricity money does not belong there.</p>
  <h2>The short rule</h2>
  <p>Before tapping “confirm,” ask yourself: do I need this money today? If not, choose standard and keep that money in your pocket.</p>
  <p><em>Educational content, not financial advice. Cash App fees and availability can change; check the app and its official help.</em></p>
  <p>Use other payment apps? We also have guides to move your dollars to <Link to="/en/guides/withdraw-to-venmo">Venmo</Link>, <Link to="/en/guides/withdraw-to-paypal">PayPal</Link>, <Link to="/en/guides/withdraw-to-strike">Strike</Link> or <Link to="/en/guides/withdraw-to-robinhood">Robinhood</Link>.</p>
</>;
