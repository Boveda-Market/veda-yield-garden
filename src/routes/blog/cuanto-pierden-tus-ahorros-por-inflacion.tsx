import { createFileRoute, Link } from "@tanstack/react-router";
import { PostLayout, postHead } from "@/components/blog-layout";
import { Callout, CompareTable } from "@/components/blog-visuals";

const P = "/blog/cuanto-pierden-tus-ahorros-por-inflacion";
export const Route = createFileRoute("/blog/cuanto-pierden-tus-ahorros-por-inflacion")({
  staticData: { sitemap: true }, head: () => postHead("es", P), component: Page,
});
export function Page() { return <PostLayout path={P} es={ES} enBody={EN} />; }

const DANE = "https://www.dane.gov.co/index.php/estadisticas-por-tema/precios-y-costos/indice-de-precios-al-consumidor-ipc";
const BCRD = "https://cdn.bancentral.gov.do/documents/publicaciones-economicas/indice-de-precios-al-consumidor-informe-mensual/documents/Informe-IPC-2026-10.pdf";
const ext = { target: "_blank", rel: "noopener noreferrer" } as const;

const ES = <>
  <p>Guardas plata debajo del colchón o en la cuenta de ahorro y, al año, el número sigue igual. Pero el mercado, el arriendo y el pasaje ya cuestan más. Eso es la inflación: tu dinero no desaparece, pero compra menos. Vamos a ponerle números.</p>
  <h2>Los datos oficiales</h2>
  <p>En Colombia, el <a href={DANE} {...ext}>DANE</a> informó que la inflación anual a octubre de 2026 fue <strong>6.30%</strong>. En República Dominicana, el <a href={BCRD} {...ext}>Banco Central</a> reportó una inflación interanual de <strong>5.14%</strong> en octubre de 2026. Son datos de ese período, no una predicción.</p>
  <h2>Ejemplo con números redondos</h2>
  <CompareTable cols={["Ahorro sin intereses", "Inflación anual", "Lo que compraría en un año", "Poder de compra perdido"]} rows={[
    { label: "$1,000,000 COP", cells: ["6.30%", "Unos $940,700 COP de hoy", "Unos $59,300 COP"] },
    { label: "RD$50,000", cells: ["5.14%", "Unos RD$47,550 de hoy", "Unos RD$2,450"] },
  ]} />
  <p>Cálculo: ahorro ÷ (1 + inflación). Es ilustrativo: tu canasta personal puede subir más o menos que el promedio.</p>
  <h2>¿Entonces hay que pasarlo todo a dólares?</h2>
  <p>No. Los dólares también pierden poder de compra con la inflación de Estados Unidos, y la tasa de cambio puede moverse en tu contra. Lo útil es que cada ahorro tenga su trabajo: los gastos del mes y las emergencias, en tu moneda y disponibles; las metas en dólares, en dólares; y el ahorro de largo plazo, comparado con calma.</p>
  <p>Lee <Link to="/blog/ahorrar-pesos-o-dolares-republica-dominicana">¿pesos o dólares para cada meta en República Dominicana?</Link> y <Link to="/blog/ahorrar-en-dolares-desde-colombia">ahorrar en dólares desde Colombia</Link>.</p>
  <h2>Cómo ganarle (o empatarle) a la inflación</h2>
  <p>Compara el rendimiento neto de tu ahorro con la inflación: si tu cuenta paga 2% y la inflación es 6.30%, sigues perdiendo poder de compra. Revisa <Link to="/blog/ahorrar-vs-invertir">ahorrar o invertir</Link> para separar emergencias de metas, y si te interesa guardar una parte en dólares, mira <Link to="/blog/dolares-en-el-celular-sin-cuenta-en-estados-unidos">cómo tener dólares en el celular</Link>.</p>
  <p>¿Quieres empezar sin enredos? Lee <Link to="/blog/bitcoin-sin-saber-de-cripto-reserva-desde-20">cómo crear tu reserva de Bitcoin desde $20 sin saber de cripto</Link>.</p>
  <Callout>Los dólares digitales con rendimiento no están garantizados ni asegurados; puedes perder dinero.</Callout>
  <p className="text-sm text-muted-foreground">Fuentes consultadas el 30 de noviembre de 2026: DANE (IPC) y Banco Central de la República Dominicana (informe IPC de octubre de 2026).</p>
</>;

const EN = <>
  <p>You keep money under the mattress or in a savings account and, a year later, the number is the same. But groceries, rent and bus fare already cost more. That's inflation: your money doesn't vanish, it just buys less. Let's put numbers on it.</p>
  <h2>The official data</h2>
  <p>In Colombia, <a href={DANE} {...ext}>DANE</a> reported annual inflation of <strong>6.30%</strong> through October 2026. In the Dominican Republic, the <a href={BCRD} {...ext}>Central Bank</a> reported <strong>5.14%</strong> year-over-year inflation in October 2026. These are figures for that period, not a forecast.</p>
  <h2>Round-number example</h2>
  <CompareTable cols={["Savings without interest", "Annual inflation", "What it would buy in a year", "Buying power lost"]} rows={[
    { label: "COP 1,000,000", cells: ["6.30%", "About COP 940,700 in today's money", "About COP 59,300"] },
    { label: "RD$50,000", cells: ["5.14%", "About RD$47,550 in today's money", "About RD$2,450"] },
  ]} />
  <p>Formula: savings ÷ (1 + inflation). Illustrative: your personal basket may rise more or less than the average.</p>
  <h2>So should you move everything to dollars?</h2>
  <p>No. Dollars also lose buying power to U.S. inflation, and the exchange rate can move against you. Give each savings pot a job: monthly expenses and emergencies in your currency and accessible; dollar goals in dollars; long-term savings compared calmly.</p>
  <p>Read <Link to="/en/blog/save-pesos-or-dollars-dominican-republic">pesos or dollars for each goal in the Dominican Republic?</Link> and <Link to="/en/blog/saving-dollars-from-colombia">saving dollars from Colombia</Link>.</p>
  <h2>Beating (or matching) inflation</h2>
  <p>Compare your savings' net yield with inflation: if your account pays 2% and inflation is 6.30%, you're still losing buying power. See <Link to="/en/blog/saving-vs-investing">saving vs. investing</Link> to separate emergencies from goals, and if you want to keep part in dollars, see <Link to="/en/blog/dollars-on-your-phone-without-us-bank-account">how to hold dollars on your phone</Link>.</p>
  <p>Want to start without the tech headaches? Read <Link to="/en/blog/bitcoin-without-crypto-know-how-reserve-from-20">how to build your Bitcoin reserve from $20 without crypto know-how</Link>.</p>
  <Callout>Digital dollars with yield are not guaranteed or insured; you can lose money.</Callout>
  <p className="text-sm text-muted-foreground">Sources consulted on November 30, 2026: DANE (CPI) and Central Bank of the Dominican Republic (October 2026 CPI report).</p>
</>;
