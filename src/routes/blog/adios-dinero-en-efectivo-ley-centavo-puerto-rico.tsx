import { createFileRoute, Link } from "@tanstack/react-router";
import { PostLayout, postHead } from "@/components/blog-layout";
import { Callout, CompareTable } from "@/components/blog-visuals";

const P = "/blog/adios-dinero-en-efectivo-ley-centavo-puerto-rico";
export const Route = createFileRoute("/blog/adios-dinero-en-efectivo-ley-centavo-puerto-rico")({
  staticData: { sitemap: true }, head: () => postHead("es", P), component: Page,
});
export function Page() { return <PostLayout path={P} es={ES} enBody={EN} />; }

const SRC = "https://www.elvocero.com/gobierno/adi-s-al-centavo-en-las-compras-nueva-ley-establece-el-redondeo-de-pagos-en/article_585ac48a-aba0-4766-9b0c-9fbc302c02d5.html";
const ext = { target: "_blank", rel: "noopener noreferrer" } as const;

const ES = <>
  <p>Si pagas en <strong>efectivo</strong> en un comercio de Puerto Rico, el total ahora se redondea a los 5 centavos más cercanos. Así lo establece la <strong>Ley 242-2026</strong>, que salió del Proyecto del Senado 1288 y firmó la gobernadora Jenniffer González Colón, según <a href={SRC} {...ext}>reportó El Vocero</a>.</p>
  <h2>El cambio en la caja registradora</h2>
  <CompareTable cols={["Si el total termina en…", "Se redondea a…"]} rows={[
    { label: "1 o 2 centavos", cells: ["0 (baja)"] },
    { label: "3 o 4 centavos", cells: ["5 (sube)"] },
    { label: "6 o 7 centavos", cells: ["5 (baja)"] },
    { label: "8 o 9 centavos", cells: ["10 (sube)"] },
  ]} />
  <p>La diferencia nunca pasa de <strong>2 centavos por compra</strong>, y a veces te favorece a ti y a veces al comercio.</p>
  <p><strong>Lo más importante:</strong> los pagos con tarjeta, ATH Móvil y otros métodos digitales <strong>no se redondean</strong>. Pagas el total exacto, centavo por centavo. Los centavos que ya tienes siguen valiendo, así que puedes seguir usándolos.</p>
  <h2>¿Por qué desaparece el centavo?</h2>
  <p>La Casa de la Moneda de EE. UU. dejó de fabricar el <em>penny</em> porque hacer cada moneda de $0.01 cuesta cerca de 3 centavos. Fabricarla cuesta más de lo que vale.</p>
  <p>Esto refleja algo que todos notamos en la compra: con los años, el dinero compra menos. Lo explicamos con números en <Link to="/blog/cuanto-pierden-tus-ahorros-por-inflacion">cuánto pierden tus ahorros por la inflación</Link>. El dinero en efectivo guardado en la gaveta no crece y pierde valor poco a poco.</p>
  <h2>Efectivo o digital: dónde rinde cada centavo</h2>
  <CompareTable cols={["", "Efectivo", "Dólares digitales"]} rows={[
    { label: "Total al pagar", cells: ["Redondeado a 5 centavos", "Exacto"] },
    { label: "Rendimiento", cells: ["Ninguno", "Variable, no garantizado"] },
    { label: "Si se pierde", cells: ["No se recupera", "Protegido con tu cuenta y tu llave"] },
    { label: "Disponibilidad", cells: ["Solo en persona", "Desde el celular, a cualquier hora"] },
  ]} />
  <p>Si ya usas pagos digitales, te puede interesar <Link to="/blog/ath-movil-o-dolares-digitales">ATH Móvil o dólares digitales</Link> y <Link to="/blog/ahorrar-sin-perder-ath-movil-puerto-rico">cómo ahorrar sin dejar ATH Móvil</Link>. Para comparar opciones en la isla, lee <Link to="/blog/cuentas-alto-rendimiento-puerto-rico">las cuentas de alto rendimiento en Puerto Rico</Link>.</p>
  <h2>Paso práctico: pon a trabajar una parte</h2>
  <ol>
    <li>Separa lo que no vas a gastar esta semana.</li>
    <li>Pásalo a <Link to="/blog/dolares-digitales-en-el-celular">dólares digitales en el celular</Link>.</li>
    <li>Abre una bóveda desde <strong>$20</strong> y mira cómo se mueve tu saldo.</li>
  </ol>
  <p>Esos centavos de redondeo pueden ser el comienzo de un hábito: mira <Link to="/blog/de-microprestamos-a-microahorro">de micropréstamos a microahorro</Link> y <Link to="/blog/fondo-de-emergencia-a-los-40-empezar-de-cero">cómo crear un fondo de emergencia aunque empieces de cero</Link>.</p>
  <Callout>Los dólares digitales no son depósitos asegurados, los rendimientos varían y puedes perder dinero. Prueba primero con una cantidad pequeña.</Callout>
  <p>Al final, la ley no te quita dinero de un golpe, pero es un buen momento para revisar dónde tienes tus chavos guardados.</p>
  <p className="text-sm text-muted-foreground">Fuente consultada el 7 de diciembre de 2026: El Vocero, «Adiós al centavo en las compras: nueva ley establece el redondeo de pagos en efectivo». Bóveda Market no está afiliada al Gobierno de Puerto Rico ni a la Casa de la Moneda de EE. UU.</p>
</>;

const EN = <>
  <p>If you pay in <strong>cash</strong> at a business in Puerto Rico, the total now rounds to the nearest 5 cents. That's what <strong>Act 242-2026</strong> sets out. It came from Senate Bill 1288 and was signed by Governor Jenniffer González Colón, as <a href={SRC} {...ext}>El Vocero reported</a>.</p>
  <h2>What changes at the register</h2>
  <CompareTable cols={["If the total ends in…", "It rounds to…"]} rows={[
    { label: "1 or 2 cents", cells: ["0 (down)"] },
    { label: "3 or 4 cents", cells: ["5 (up)"] },
    { label: "6 or 7 cents", cells: ["5 (down)"] },
    { label: "8 or 9 cents", cells: ["10 (up)"] },
  ]} />
  <p>The difference is never more than <strong>2 cents per purchase</strong>, and it sometimes favors you and sometimes the store.</p>
  <p><strong>Most important:</strong> card, ATH Móvil and other digital payments <strong>are not rounded</strong>. You pay the exact total, down to the cent. The pennies you already have are still legal tender, so you can keep using them.</p>
  <h2>Why is the penny going away?</h2>
  <p>The U.S. Mint stopped making the penny because each $0.01 coin costs about 3 cents to produce. Making it costs more than it's worth.</p>
  <p>It reflects something we all notice at the store: over the years, money buys less. We run the numbers in <Link to="/en/blog/how-much-savings-lose-to-inflation">how much your savings lose to inflation</Link>. Cash kept in a drawer doesn't grow and slowly loses value.</p>
  <h2>Cash or digital: where each cent works</h2>
  <CompareTable cols={["", "Cash", "Digital dollars"]} rows={[
    { label: "Total you pay", cells: ["Rounded to 5 cents", "Exact"] },
    { label: "Yield", cells: ["None", "Variable, not guaranteed"] },
    { label: "If lost", cells: ["Gone for good", "Protected by your account and key"] },
    { label: "Availability", cells: ["In person only", "From your phone, anytime"] },
  ]} />
  <p>If you already pay digitally, see <Link to="/en/blog/ath-movil-or-digital-dollars">ATH Móvil or digital dollars</Link> and <Link to="/en/blog/save-without-losing-ath-movil-puerto-rico">how to save without giving up ATH Móvil</Link>. To compare options on the island, read <Link to="/en/blog/high-yield-savings-puerto-rico">high-yield savings in Puerto Rico</Link>.</p>
  <h2>Practical step: put part of it to work</h2>
  <ol>
    <li>Set aside what you won't spend this week.</li>
    <li>Move it to <Link to="/en/blog/digital-dollars-on-your-phone">digital dollars on your phone</Link>.</li>
    <li>Open a vault from <strong>$20</strong> and watch how your balance moves.</li>
  </ol>
  <p>Those rounding cents can start a habit: see <Link to="/en/blog/from-microloans-to-micro-savings">from microloans to micro-savings</Link> and <Link to="/en/blog/emergency-fund-at-40-starting-from-zero">how to build an emergency fund from zero</Link>.</p>
  <Callout>Digital dollars are not insured deposits, yields vary and you can lose money. Try a small amount first.</Callout>
  <p>In the end, the law won't take your money overnight, but it's a good moment to check where your <em>chavos</em> (cash, in Puerto Rican slang) are kept.</p>
  <p className="text-sm text-muted-foreground">Source consulted on December 7, 2026: El Vocero, "Goodbye to the penny in purchases: new law sets rounding for cash payments." Bóveda Market is not affiliated with the Government of Puerto Rico or the U.S. Mint.</p>
</>;
