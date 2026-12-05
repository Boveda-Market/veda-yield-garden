import { createFileRoute, Link } from "@tanstack/react-router";
import { PostLayout, postHead } from "@/components/blog-layout";
import { Callout, SofiaTip } from "@/components/blog-visuals";

const P = "/blog/por-que-el-apr-es-tan-alto";
export const Route = createFileRoute("/blog/por-que-el-apr-es-tan-alto")({ staticData: { sitemap: true }, head: () => postHead("es", P), component: Page });
export function Page() { return <PostLayout path={P} es={<Body en={false} />} enBody={<Body en />} />; }

function Body({ en }: { en: boolean }) { return <>
  <p><strong>{en ? "It is not a promised rate or invented money: it is today’s real fees projected over a year." : "No es una tasa prometida ni dinero inventado: es el volumen de comisiones reales de hoy proyectado al año."}</strong> {en ? "When the market moves fast, there are more trades and you earn more fees; when it calms down, the percentage goes back to its usual pace." : "Cuando el mercado se mueve rápido, hay más intercambios y ganas más comisiones; cuando se calma, el porcentaje vuelve a su ritmo habitual."}</p>

  <h2>{en ? "Your money works like an automatic exchange booth" : "Tu dinero trabaja como una casa de cambio automática"}</h2>
  <p>{en ? "Providing liquidity means your money makes it possible for others to buy and sell. It is as if you were buying and selling the coin automatically: every time someone trades, they pay a small fee, and part of it goes to your position." : "Proveer liquidez significa que tu dinero hace posible que otros compren y vendan. Es como si estuvieras comprando y vendiendo la moneda automáticamente: cada vez que alguien hace un intercambio, paga una pequeña comisión, y parte de ella va a tu posición."}</p>

  <h2>{en ? "Volatility works in your favor" : "La volatilidad juega a tu favor"}</h2>
  <ul>
    <li>{en ? "If the price rises fast, your position gradually sells along the way and gathers digital dollars." : "Si el precio sube rápido, tu posición vende poco a poco en el camino y junta dólares digitales."}</li>
    <li>{en ? "If the price drops fast, your position buys at lower prices and accumulates more coins: more Bitcoin or more TRUMP." : "Si el precio baja rápido, tu posición compra a precios más bajos y acumula más monedas: más Bitcoin o más TRUMP."}</li>
    <li>{en ? "Either way, the rush of trades raises the volume, and with it the variable APR." : "En ambos casos, la prisa de intercambios sube el volumen, y con él el APR variable."}</li>
  </ul>

  <h2>{en ? "Why the number looks so big" : "Por qué el número se ve tan grande"}</h2>
  <p>{en ? "The app takes the fees the vault generated in the last 24 hours, divides them by the money deposited and multiplies by 365. If one busy day produced 2% in fees, at that pace a year would represent more than 700%. It is a live snapshot of today’s activity, backed by real trades." : "La app toma las comisiones que generó la bóveda en las últimas 24 horas, las divide entre el dinero depositado y las multiplica por 365. Si un día de mucho movimiento produjo 2% en comisiones, a ese ritmo un año representaría más de 700%. Es una foto en vivo de la actividad de hoy, respaldada por intercambios reales."}</p>
  <Callout>{en ? "Because it changes every day, the APR is an estimate, not a guarantee. The mix of your coins changes with the price, and your reserve can be worth less than simply holding." : "Como cambia cada día, el APR es un estimado, no una garantía. La mezcla de tus monedas cambia con el precio, y tu reserva puede valer menos que solo guardar."} {en ? <Link to="/en/blog/defi-safety-impermanent-loss-wallet-keys">Learn about impermanent loss</Link> : <Link to="/blog/seguridad-defi-perdida-impermanente-llaves">Conoce la pérdida impermanente</Link>}.</Callout>
  <p>{en ? <>Read <Link to="/en/blog/earn-interest-on-bitcoin">how to earn interest on your Bitcoin</Link> and follow <Link to="/en/guides/how-to-bring-bitcoin">how to bring Bitcoin</Link> or <Link to="/en/guides/get-bitcoin-back">how to exit and recover it</Link>.</> : <>Lee <Link to="/blog/generar-intereses-con-bitcoin">cómo generar intereses con tu Bitcoin</Link> y sigue <Link to="/guias/como-traer-bitcoin">cómo traer Bitcoin</Link> o <Link to="/guias/salir-y-recuperar-bitcoin">cómo salir y recuperarlo</Link>.</>}</p>
  <SofiaTip kicker={en ? "Sofía’s tip" : "Consejo de Sofía"}>{en ? <>A high APR means the market is busy and your reserve is collecting fees. Start with an amount you are comfortable with in the <Link to="/app">Bitcoin Vault</Link>.</> : <>Un APR alto significa que el mercado está activo y tu reserva está cobrando comisiones. Empieza con una cantidad cómoda en la <Link to="/app">Bóveda Bitcoin</Link>.</>}</SofiaTip>
  <p className="text-sm text-muted-foreground">{en ? "Estimated simple APR from the last 24 hours of fees over current deposits. Earnings are variable and not guaranteed. Educational content, not investment advice." : "APR simple estimado con las comisiones de las últimas 24 horas sobre el dinero depositado actual. Las ganancias son variables y no están garantizadas. Contenido educativo, no recomendación de inversión."}</p>
</>; }
