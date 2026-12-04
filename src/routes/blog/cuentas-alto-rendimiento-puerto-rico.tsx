import { createFileRoute, Link } from "@tanstack/react-router";
import { PostLayout, postHead } from "@/components/blog-layout";
import { Callout, CompareTable, SofiaTip } from "@/components/blog-visuals";

const P = "/blog/cuentas-alto-rendimiento-puerto-rico";
export const Route = createFileRoute("/blog/cuentas-alto-rendimiento-puerto-rico")({ staticData: { sitemap: true }, head: () => postHead("es", P), component: Page });
export function Page() { return <PostLayout path={P} es={<Body en={false} />} enBody={<Body en />} />; }

function Body({ en }: { en: boolean }) { return <>
  <p><strong>{en ? "Many traditional savings accounts pay very little, and some charge you for keeping a low balance." : "Muchas cuentas de ahorro tradicionales pagan muy poco, y algunas te cobran por tener un balance bajo."}</strong> {en ? "Digital dollars offer another option: variable earnings from trading fees, without lock-up periods or minimum balances, but also without bank deposit insurance." : "Los dólares digitales ofrecen otra opción: ganancias variables por comisiones de intercambio, sin plazos forzados ni balance mínimo, pero también sin el seguro de depósitos de un banco."}</p>

  <h2>{en ? "The reality of saving on the island" : "La realidad del ahorro en la isla"}</h2>
  <p>{en ? "Stretching a dollar in Puerto Rico has become an Olympic sport: groceries go up and the power bill does not forgive. When you finally save, the account often pays below inflation. The FDIC publishes the national average savings rate; compare it with the APY your own bank shows before deciding " : "Estirar el peso en Puerto Rico se ha vuelto un deporte olímpico: la compra sube y la factura de la luz no perdona. Cuando por fin ahorras, la cuenta a menudo paga menos que la inflación. La FDIC publica la tasa promedio nacional de ahorro; compárala con el APY que muestra tu banco antes de decidir "}(<a href="https://www.fdic.gov/national-rates-and-rate-caps" target="_blank" rel="noopener noreferrer">FDIC</a>).</p>
  <p>{en ? <>Some accounts also charge a monthly fee when your balance drops below a limit; here is <Link to="/en/blog/minimum-balance-fee-bank-puerto-rico">how to avoid the minimum balance fee</Link>. And certificates of deposit pay more only if you lock your money for months or years.</> : <>Algunas cuentas además cobran un cargo mensual si tu balance baja de cierto límite; aquí te contamos <Link to="/blog/cargo-balance-minimo-banco-puerto-rico">cómo evitar el cargo por balance mínimo</Link>. Y los certificados de depósito pagan más solo si amarras tu dinero por meses o años.</>}</p>

  <h2>{en ? "What is a digital-dollar vault, plain and simple?" : "¿Qué es una bóveda de dólares digitales, en arroz y habichuelas?"}</h2>
  <p>{en ? "Your vault uses USDC, digital dollars that the issuer Circle says are backed by cash and short-term U.S. Treasury reserves. Instead of lending your money to a bank, you place it in an exchange pool: every time people trade, they pay a small fee, and part of it goes to the people who provide that liquidity." : "Tu bóveda usa USDC, dólares digitales que su emisor, Circle, dice que están respaldados por efectivo y bonos de corto plazo del Tesoro de EE. UU. En vez de prestarle tu dinero a un banco, lo colocas en una piscina de intercambio: cada vez que alguien intercambia, paga una pequeña comisión, y parte de ella va a quienes aportan esa liquidez."} <a href="https://www.circle.com/usdc" target="_blank" rel="noopener noreferrer">Circle: USDC</a>.</p>
  <CompareTable
    cols={en ? ["", "Traditional savings", "Digital-dollar vault"] : ["", "Ahorro tradicional", "Bóveda de dólares digitales"]}
    rows={en ? [
      { label: "Earnings", cells: ["Fixed APY set by the bank", "Variable, from trading fees"] },
      { label: "Minimum to start", cells: ["Depends on the bank", "From $20"] },
      { label: "Lock-up", cells: ["None in savings; CDs lock", "None; withdraw when you decide"] },
      { label: "Deposit insurance", cells: ["FDIC, within limits", "No"] },
    ] : [
      { label: "Ganancias", cells: ["APY fijo que pone el banco", "Variables, por comisiones de intercambio"] },
      { label: "Mínimo para empezar", cells: ["Depende del banco", "Desde $20"] },
      { label: "Plazo forzado", cells: ["No en ahorro; sí en certificados", "No; retiras cuando decides"] },
      { label: "Seguro de depósitos", cells: ["FDIC, dentro de límites", "No"] },
    ]}
  />
  <Callout>{en ? "Vault earnings change every day and can be zero. The estimated rate shown in the app is a simple annualized estimate from the last 24 hours, not a promise. Price moves between coins can also reduce your capital." : "Las ganancias de una bóveda cambian cada día y pueden ser cero. La tasa estimada que ves en la app es un cálculo anual simple con las últimas 24 horas, no una promesa. Los movimientos de precio entre monedas también pueden reducir tu capital."}</Callout>
  <SofiaTip kicker={en ? "Sofía’s tip" : "Consejo de Sofía"}>{en ? <>Keep your emergency money where you can reach it easily, and only put into a vault what you can leave working. You can still move funds to <Link to="/en/blog/save-without-losing-ath-movil-puerto-rico">ATH Móvil or your bank</Link> when needed.</> : <>Deja tu dinero de emergencia donde lo alcances fácil, y pon en una bóveda solo lo que puedes dejar trabajando. Igual puedes mover fondos a <Link to="/blog/ahorrar-sin-perder-ath-movil-puerto-rico">ATH Móvil o tu banco</Link> cuando haga falta.</>}</SofiaTip>
  <p>{en ? <>Compare more options in <Link to="/en/blog/best-savings-interest-puerto-rico">the best savings rates in Puerto Rico</Link>, or see how to <Link to="/en/get-started">start earning in dollars</Link>.</> : <>Compara más opciones en <Link to="/blog/mejores-intereses-ahorro-puerto-rico">los mejores intereses de ahorro en Puerto Rico</Link>, o mira cómo <Link to="/empezar">empezar a generar intereses en dólares</Link>.</>}</p>
  <p className="text-sm text-muted-foreground">{en ? "Sources reviewed December 4, 2026: FDIC and Circle. Educational content, not financial advice." : "Fuentes revisadas el 4 de diciembre de 2026: FDIC y Circle. Contenido educativo, no asesoría financiera."}</p>
</>; }
