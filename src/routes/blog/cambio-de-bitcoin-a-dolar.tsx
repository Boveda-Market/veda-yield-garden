import { createFileRoute, Link } from "@tanstack/react-router";
import { PostLayout, postHead } from "@/components/blog-layout";
import { Callout, Checklist, CompareTable, SofiaTip } from "@/components/blog-visuals";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

const P = "/blog/cambio-de-bitcoin-a-dolar";
export const Route = createFileRoute("/blog/cambio-de-bitcoin-a-dolar")({ staticData: { sitemap: true }, head: () => postHead("es", P), component: Page });
export function Page() { return <PostLayout path={P} es={<Body en={false} />} enBody={<Body en />} />; }

function Body({ en }: { en: boolean }) { return <>
  <p><strong>{en ? "Short answer: the Bitcoin price moves second by second, but what you actually receive in dollars depends on the fee and the spread (the gap between the buy and sell price) charged by the place where you exchange." : "Respuesta corta: el precio del Bitcoin cambia segundo a segundo, pero lo que de verdad recibes en dólares depende de la comisión y del margen (la diferencia entre el precio de compra y el de venta) que cobra el lugar donde haces el cambio."}</strong></p>
  <Button asChild variant="outline" className="min-h-11"><Link to="/app">{en ? "See the Bitcoin Vault" : "Ver la Bóveda Bitcoin"}<ArrowRight aria-hidden /></Link></Button>

  <h2>{en ? "Quick math: how much is your Bitcoin in dollars?" : "Cálculo rápido: ¿cuánto vale tu Bitcoin en dólares?"}</h2>
  <p>{en ? "Multiply the amount of Bitcoin you have by the current price. Then subtract what the platform keeps. Illustrative example with a price of $90,000 per bitcoin:" : "Multiplica la cantidad de Bitcoin que tienes por el precio del momento. Luego resta lo que se queda la plataforma. Ejemplo ilustrativo con un precio de $90,000 por bitcoin:"}</p>
  <CompareTable cols={en ? ["You have", "Value at market price", "If they keep 3%"] : ["Tienes", "Valor a precio de mercado", "Si se quedan un 3%"]} rows={[
    { label: "0.001 BTC", cells: ["$90", "$87.30"] },
    { label: "0.01 BTC", cells: ["$900", "$873"] },
    { label: "0.05 BTC", cells: ["$4,500", "$4,365"] },
  ].map((r) => ({ label: r.label, cells: r.cells }))} />
  <p>{en ? "The numbers are only an example, not today's price. Always check the final amount the app shows before confirming." : "Las cifras son solo un ejemplo, no el precio de hoy. Revisa siempre la cantidad final que te muestra la app antes de confirmar."}</p>

  <h2>{en ? "Where the money gets lost" : "Dónde se pierde el dinero"}</h2>
  <ul>
    <li>{en ? <>Bitcoin ATMs: convenient, but usually the most expensive option, with high markups over the market price. <Link to="/en/blog/bitcoin-atms-expensive-risky">Why Bitcoin ATMs are expensive and risky</Link>.</> : <>Cajeros Bitcoin: cómodos, pero suelen ser la opción más cara, con márgenes altos sobre el precio de mercado. <Link to="/blog/bitcoin-atms-forma-cara-riesgosa">Por qué los cajeros Bitcoin son caros y riesgosos</Link>.</>}</li>
    <li>{en ? "Popular apps and exchanges: they may combine a visible fee with a spread built into the price. Coinbase, for example, explains that its price includes a spread." : "Apps y casas de cambio populares: pueden combinar una comisión visible con un margen incluido en el precio. Coinbase, por ejemplo, explica que su precio incluye un margen."} <a href="https://help.coinbase.com/en/coinbase/trading-and-funding/pricing-and-fees/fees" target="_blank" rel="noopener noreferrer">{en ? "Coinbase pricing and fees" : "Precios y comisiones de Coinbase"}</a>.</li>
    <li>{en ? <>Withdrawing to Cash App or your bank: each hop can add its own fee. <Link to="/en/blog/withdraw-bitcoin-to-cash-app">How to withdraw Bitcoin to Cash App</Link>.</> : <>Pasar a Cash App o al banco: cada salto puede sumar su propia comisión. <Link to="/blog/retirar-bitcoin-a-cash-app">Cómo retirar Bitcoin a tu Cash App</Link>.</>}</li>
  </ul>

  <h2>{en ? "Options side by side" : "Opciones lado a lado"}</h2>
  <CompareTable cols={en ? ["Bitcoin ATM", "Exchange or app", "Digital dollars in your wallet"] : ["Cajero Bitcoin", "Exchange o app", "Dólares digitales en tu billetera"]} rows={en ? [
    { label: "Typical cost", cells: ["High markup", "Fee + spread", "Small exchange fee; Bóveda adds no swap fee"] },
    { label: "Speed", cells: ["Immediate cash", "Minutes to days to reach the bank", "Seconds"] },
    { label: "Control", cells: ["You hand over the coins", "The platform holds the funds", "Your wallet keeps control"] },
    { label: "Best for", cells: ["Rarely recommended", "Sending to the bank", "Locking in gains without leaving"] },
  ] : [
    { label: "Costo típico", cells: ["Margen alto", "Comisión + margen", "Cargo pequeño del intercambio; Bóveda no añade comisión por cambio"] },
    { label: "Rapidez", cells: ["Efectivo al momento", "De minutos a días para llegar al banco", "Segundos"] },
    { label: "Control", cells: ["Entregas tus monedas", "La plataforma guarda los fondos", "Tu billetera conserva el control"] },
    { label: "Ideal para", cells: ["Poco recomendable", "Mandar al banco", "Asegurar ganancias sin salir"] },
  ]} />

  <h2>{en ? "Option 1: lock in your gains in digital dollars" : "Opción 1: asegura tus ganancias en dólares digitales"}</h2>
  <p>{en ? "If you only want to stop the swings, you don't need to send money to the bank. In Bóveda Market you can exchange Bitcoin for digital dollars (USDC) in seconds, inside your own wallet, and keep them ready for when you do need them. Digital dollars are issued by a private company and are not a bank deposit." : "Si solo quieres frenar los vaivenes, no necesitas mandar el dinero al banco. En Bóveda Market puedes cambiar Bitcoin por dólares digitales (USDC) en segundos, dentro de tu propia billetera, y tenerlos listos para cuando sí los necesites. Los dólares digitales los emite una empresa privada y no son un depósito bancario."} <Link to={en ? "/en/blog/save-in-bitcoin-or-digital-dollars" : "/blog/ahorrar-en-bitcoin-o-dolares-digitales"}>{en ? "Save in Bitcoin or digital dollars?" : "¿Ahorrar en Bitcoin o en dólares digitales?"}</Link></p>

  <h2>{en ? "Option 2: don't sell, be the exchange house" : "Opción 2: no vendas, sé la casa de cambio"}</h2>
  <p>{en ? "If you're afraid of selling and watching the price keep rising, you can place part of your Bitcoin in the Bitcoin Vault. The vault facilitates exchanges between Bitcoin and dollars, like an exchange house, and receives a variable share of each exchange's fee." : "Si te da miedo vender y ver que el precio siga subiendo, puedes poner una parte de tu Bitcoin en la Bóveda Bitcoin. La bóveda facilita intercambios entre Bitcoin y dólares, como una casa de cambio, y recibe una parte variable del cargo de cada intercambio."} <Link to={en ? "/en/blog/earn-interest-on-bitcoin" : "/blog/generar-intereses-con-bitcoin"}>{en ? "How to earn interest on Bitcoin" : "Cómo generar intereses con Bitcoin"}</Link></p>
  <Callout>{en ? "The Bitcoin Vault uses Coinbase Bitcoin (cbBTC), backed by BTC in Coinbase's custody, not native BTC. Your mix of Bitcoin and dollars changes with the price, earnings are variable and may be zero, and your vault can be worth less than simply holding. There is no FDIC or COSSEC insurance." : "La Bóveda Bitcoin usa Coinbase Bitcoin (cbBTC), respaldado por BTC bajo custodia de Coinbase, no BTC nativo. Tu mezcla de Bitcoin y dólares cambia con el precio, las ganancias son variables y pueden ser cero, y tu bóveda puede valer menos que simplemente guardar. No tiene seguro de la FDIC ni de COSSEC."}</Callout>
  <SofiaTip kicker={en ? "Sofía's take" : "El consejo de Sofía"}>{en ? "When the price jumps, don't rush. Compare the final amount on two platforms before selling; a 3% gap on $1,000 is $30 that stays with you." : "Cuando el precio brinca, no te apures. Compara la cantidad final en dos plataformas antes de vender; un 3% de diferencia en $1,000 son $30 que se quedan contigo."}</SofiaTip>

  <h2>{en ? "Exchange without overpaying in 3 steps" : "Cambia sin pagar de más en 3 pasos"}</h2>
  <Checklist title={en ? "Before you confirm" : "Antes de confirmar"} items={en ? [
    "Look at the final amount in dollars, not just the Bitcoin price.",
    "Decide whether you need cash in the bank or just stability in digital dollars.",
    "If you don't want to sell, consider putting part of it to work in the Bitcoin Vault and review the live quote.",
  ] : [
    "Mira la cantidad final en dólares, no solo el precio del Bitcoin.",
    "Decide si necesitas efectivo en el banco o solo estabilidad en dólares digitales.",
    "Si no quieres vender, considera poner una parte a trabajar en la Bóveda Bitcoin y revisa la cotización actual.",
  ]} />
  <p>{en ? <>Related: <Link to="/en/blog/high-yield-savings-puerto-rico">High-yield savings in Puerto Rico</Link> · <Link to="/en/blog/from-gold-reserve-to-bitcoin-reserve">From gold reserves to a Bitcoin reserve</Link></> : <>Relacionado: <Link to="/blog/cuentas-alto-rendimiento-puerto-rico">Cuentas de alto rendimiento en Puerto Rico</Link> · <Link to="/blog/de-reserva-de-oro-a-reserva-de-bitcoin">De la reserva de oro a la reserva de Bitcoin</Link></>}</p>
  <Button asChild className="min-h-11"><Link to="/app">{en ? "Open the Bitcoin Vault" : "Abrir la Bóveda Bitcoin"}<ArrowRight aria-hidden /></Link></Button>
</>; }
