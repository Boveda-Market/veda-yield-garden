import { Link } from "@tanstack/react-router";
import { PostLayout, postHead } from "@/components/blog-layout";
import { Callout, Checklist, SofiaTip } from "@/components/blog-visuals";

const P = "/blog/generar-intereses-con-bitcoin";

export function Page() { return <PostLayout path={P} es={<Body en={false} />} enBody={<Body en />} />; }

function Body({ en }: { en: boolean }) { return <>
  <p><strong>{en ? "You do not have to sell your Bitcoin or leave it idle to put it to work." : "No tienes que vender tu Bitcoin ni dejarlo quieto para ponerlo a trabajar."}</strong> {en ? "In the Bitcoin Vault, your coins help others trade and earn a share of those fees, in dollars and Bitcoin. That is where Bitcoin yield comes from: trading fees, not fixed interest. Earnings are variable and the mix of your coins changes with the price." : "En la Bóveda Bitcoin, tus monedas facilitan intercambios y reciben parte de esas comisiones, en dólares y Bitcoin. De ahí sale el rendimiento con Bitcoin: de comisiones por intercambios, no de un interés fijo. Las ganancias son variables y la mezcla de tus monedas cambia con el precio."}</p>

  <h2>{en ? "The Bitcoin holder’s dilemma" : "El dilema de quien guarda Bitcoin"}</h2>
  <p>{en ? "Most people buy Bitcoin, move it to a wallet and wait. It is a respectable strategy, but the capital produces no cash flow while the market moves sideways. In the past, many tried to earn interest by handing their coins to opaque companies that promised magic returns and then went bankrupt with customers’ funds." : "La mayoría compra Bitcoin, lo pasa a una billetera y espera. Es una estrategia respetable, pero ese capital no produce flujo de caja mientras el mercado va de lado. En el pasado, muchos intentaron ganar intereses entregándole sus monedas a compañías opacas que prometían rendimientos mágicos y luego quebraron con los fondos de la gente."}</p>

  <h2>{en ? "How Bitcoin yield works with cbBTC, without handing over your keys" : "Cómo generar rendimiento con Bitcoin y cbBTC sin entregar tus llaves"}</h2>
  <ol>
    <li>{en ? "You deposit into the Bitcoin Vault using cbBTC, Bitcoin that Coinbase says is backed 1:1 by BTC in its custody. You can bring it from Coinbase or your usual wallet." : "Depositas en la Bóveda Bitcoin con cbBTC, Bitcoin que Coinbase dice que está respaldado 1:1 por BTC bajo su custodia. Puedes traerlo desde Coinbase o tu billetera habitual."} <a href="https://www.coinbase.com/cbbtc" target="_blank" rel="noopener noreferrer">Coinbase: cbBTC</a>.</li>
    <li>{en ? "Your deposit joins an exchange pool next to digital dollars, inside a price range." : "Tu depósito entra a una piscina de intercambio junto a dólares digitales, dentro de un rango de precio."}</li>
    <li>{en ? "Each trade within your range pays a fee, and part of it is credited to your position." : "Cada intercambio dentro de tu rango paga una comisión, y parte de ella se acredita a tu posición."}</li>
    <li>{en ? "If the price leaves your range, Autopilot can recenter it so it keeps earning, only if you authorize it." : "Si el precio sale de tu rango, el Piloto automático puede recentrarlo para que siga generando, solo si tú lo autorizas."}</li>
  </ol>
  {en ? <p>Want to start without the tech headaches? Read <Link to="/en/blog/bitcoin-without-crypto-know-how-reserve-from-20">how to build your Bitcoin reserve from $20 without crypto know-how</Link>.</p> : <p>¿Quieres empezar sin enredos? Lee <Link to="/blog/bitcoin-sin-saber-de-cripto-reserva-desde-20">cómo crear tu reserva de Bitcoin desde $20 sin saber de cripto</Link>.</p>}
  <Callout>{en ? "Bóveda Market never holds your funds: you approve every operation from your own account. Even so, a liquidity position changes its mix of Bitcoin and dollars when the price moves, and it can end up worth less than simply holding, even counting earnings." : "Bóveda Market nunca guarda tus fondos: tú apruebas cada operación desde tu propia cuenta. Aun así, una posición de liquidez cambia su mezcla de Bitcoin y dólares cuando el precio se mueve, y puede terminar valiendo menos que solo guardar, incluso contando las ganancias."}</Callout>
  <Checklist title={en ? "Before you start" : "Antes de empezar"} items={en ? [
    "Decide how much Bitcoin you are willing to see partly converted into dollars.",
    "Know your exit before entering: you can withdraw and recover Bitcoin.",
    "Understand what cbBTC adds compared with native Bitcoin.",
  ] : [
    "Decide cuánto Bitcoin aceptas ver convertido en parte a dólares.",
    "Conoce tu salida antes de entrar: puedes retirar y recuperar Bitcoin.",
    "Entiende qué añade cbBTC frente al Bitcoin nativo.",
  ]} />
  <p>{en ? <>Read <Link to="/en/blog/bitcoin-vs-cbbtc-quantum-security">the security differences between Bitcoin and cbBTC</Link>, follow <Link to="/en/guides/how-to-bring-bitcoin">how to bring Bitcoin</Link> and <Link to="/en/guides/get-bitcoin-back">how to exit and recover Bitcoin</Link>.</> : <>Lee <Link to="/blog/bitcoin-vs-cbbtc-seguridad-cuantica">las diferencias de seguridad entre Bitcoin y cbBTC</Link>, sigue <Link to="/guias/como-traer-bitcoin">cómo traer Bitcoin</Link> y <Link to="/guias/salir-y-recuperar-bitcoin">cómo salir y recuperar Bitcoin</Link>.</>}</p>
  <SofiaTip kicker={en ? "Sofía’s tip" : "Consejo de Sofía"}>{en ? <>Start small and watch your harvested earnings for a few weeks before adding more. Explore the <Link to="/app">Bitcoin Vault</Link> when you are ready.</> : <>Empieza con poco y mira tus ganancias cosechadas por unas semanas antes de añadir más. Explora la <Link to="/app">Bóveda Bitcoin</Link> cuando estés listo.</>}</SofiaTip>
  <h2>{en ? "Bitcoin yield FAQ" : "Preguntas frecuentes sobre el rendimiento con Bitcoin"}</h2>
  <h3 className="font-semibold">{en ? "Does Bitcoin earn interest on its own?" : "¿Bitcoin genera intereses por sí solo?"}</h3>
  <p>{en ? <>No. Bitcoin sitting in a wallet pays nothing. Income appears only when it facilitates trades, and it comes as variable fees, not fixed interest.</> : <>No. El Bitcoin guardado en una billetera no paga nada. El ingreso aparece solo cuando facilita intercambios, y llega como comisiones variables, no como un interés fijo.</>}</p>
  <h3 className="font-semibold">{en ? "Where do the fees come from?" : "¿De dónde salen las comisiones?"}</h3>
  <p>{en ? <>From people swapping Bitcoin and dollars in the pool while the price is inside your range. Read <Link to="/en/blog/how-bitcoin-vault-works">how the Bitcoin Vault works</Link>.</> : <>De quienes intercambian Bitcoin y dólares en el pool mientras el precio está dentro de tu rango. Lee <Link to="/blog/como-funciona-boveda-bitcoin">cómo funciona la Bóveda Bitcoin</Link>.</>}</p>
  <h3 className="font-semibold">{en ? "Can I get Bitcoin back when I exit?" : "¿Puedo recuperar Bitcoin al salir?"}</h3>
  <p>{en ? <>Yes, but the amount may differ from what you deposited, because your mix of Bitcoin and dollars changes with the price. Compare both paths in <Link to="/en/blog/hold-or-provide-liquidity">hold Bitcoin or provide liquidity</Link>.</> : <>Sí, pero la cantidad puede ser distinta de la que depositaste, porque tu mezcla de Bitcoin y dólares cambia con el precio. Compara ambos caminos en <Link to="/blog/holdear-o-proveer-liquidez">holdear Bitcoin o proveer liquidez</Link>.</>}</p>
  <p className="text-sm text-muted-foreground">{en ? "Sources reviewed December 24, 2026: Coinbase. Earnings are variable and not guaranteed. Educational content, not investment advice." : "Fuentes revisadas el 24 de diciembre de 2026: Coinbase. Las ganancias son variables y no están garantizadas. Contenido educativo, no recomendación de inversión."}</p>
</>; }
