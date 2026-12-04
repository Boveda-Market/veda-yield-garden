import { createFileRoute, Link } from "@tanstack/react-router";
import { PostLayout, postHead } from "@/components/blog-layout";
import { Callout, Checklist, SofiaTip } from "@/components/blog-visuals";

const P = "/blog/retirar-bitcoin-a-cash-app";
export const Route = createFileRoute("/blog/retirar-bitcoin-a-cash-app")({ staticData: { sitemap: true }, head: () => postHead("es", P), component: Page });
export function Page() { return <PostLayout path={P} es={<Body en={false} />} enBody={<Body en />} />; }

function Body({ en }: { en: boolean }) { return <>
  <p><strong>{en ? "Yes: you can send your digital dollars to your Cash App as Bitcoin, usually within minutes." : "Sí: puedes enviar tus dólares digitales a tu Cash App como Bitcoin, normalmente en minutos."}</strong> {en ? "You see the Bitcoin you will receive and every charge before approving, so there are no surprises after you confirm." : "Ves el Bitcoin que recibirás y cada cargo antes de aprobar, así que no hay sorpresas después de confirmar."}</p>

  <h2>{en ? "The headache of getting paid today" : "El dolor de cabeza de cobrar tu dinero hoy"}</h2>
  <p>{en ? "If you have ever tried to move money from a digital platform to your bank in Puerto Rico, you know the story: transfers stuck over the weekend, blocked transactions and fees to speed things up. That is why many people use Cash App as their everyday bridge. If you are also wondering what Cash App charges to move money to your bank, read " : "Si alguna vez has intentado pasar dinero de una plataforma digital a tu banco en Puerto Rico, conoces la historia: transferencias detenidas por el fin de semana, transacciones bloqueadas y cargos para acelerar el envío. Por eso mucha gente usa Cash App como su puente diario. Si además te preguntas cuánto cobra Cash App por pasar el dinero a tu banco, lee "}<Link to={en ? "/en/blog/cash-app-transfer-fee-to-bank" : "/blog/comision-transferir-cash-app-al-banco"}>{en ? "our breakdown of Cash App transfer fees" : "nuestro desglose de comisiones de Cash App"}</Link>.</p>

  <h2>{en ? "How it works in Bóveda Market, in 3 steps" : "Cómo funciona en Bóveda Market, en 3 pasos"}</h2>
  <ol>
    <li>{en ? <>Open <Link to="/wallet">Wallet</Link>, tap <strong>Withdraw</strong> and choose <strong>Cash App</strong>.</> : <>Abre <Link to="/wallet">Billetera</Link>, toca <strong>Retirar</strong> y elige <strong>Cash App</strong>.</>}</li>
    <li>{en ? "Paste your Cash App Bitcoin address (in Cash App: Bitcoin → Deposit) and enter the amount in dollars." : "Pega tu dirección de Bitcoin de Cash App (en Cash App: Bitcoin → Depositar) y escribe el monto en dólares."}</li>
    <li>{en ? "Review the quote and approve once with your fingerprint or Face ID. The Bitcoin arrives in your Cash App, usually within minutes." : "Revisa la cotización y aprueba una sola vez con tu huella o Face ID. El Bitcoin llega a tu Cash App, normalmente en minutos."}</li>
  </ol>
  <Callout>{en ? "There is a minimum amount so Bitcoin network costs do not eat your withdrawal. Times depend on the Bitcoin network and the exchange provider, so “minutes” is typical, not guaranteed." : "Existe un monto mínimo para que los costos de la red Bitcoin no se coman tu retiro. Los tiempos dependen de la red Bitcoin y del proveedor de cambio, así que «minutos» es lo habitual, no una garantía."}</Callout>

  <h2>{en ? "Watch out for hidden fees" : "Ojo al pillo con las comisiones"}</h2>
  <p>{en ? "Some services call a withdrawal “free” and hide the cost in an inflated exchange rate. Before you approve in Bóveda Market you see the Bitcoin network cost, the exchange rate and the platform fee, which depends on the amount. If the numbers do not convince you, you simply close the quote and nothing moves." : "Algunos servicios llaman «gratis» a un retiro y esconden el costo en un tipo de cambio inflado. Antes de aprobar en Bóveda Market ves el costo de la red Bitcoin, el tipo de cambio y la comisión de la plataforma, que depende del monto. Si los números no te convencen, cierras la cotización y no se mueve nada."}</p>
  <Checklist title={en ? "Before your first withdrawal" : "Antes de tu primer retiro"} items={en ? [
    "Copy the address from Cash App’s Bitcoin section, not a dollar cashtag.",
    "Send a small amount first and confirm it arrives.",
    "Remember that Bitcoin’s price moves once it lands in Cash App.",
  ] : [
    "Copia la dirección de la sección Bitcoin de Cash App, no un cashtag de dólares.",
    "Envía primero un monto pequeño y confirma que llega.",
    "Recuerda que el precio del Bitcoin se mueve una vez llega a Cash App.",
  ]} />
  <SofiaTip kicker={en ? "Sofía’s tip" : "Consejo de Sofía"}>{en ? "A Bitcoin transfer cannot be reversed. Check the first and last characters of the address before approving." : "Un envío de Bitcoin no se puede revertir. Revisa los primeros y últimos caracteres de la dirección antes de aprobar."}</SofiaTip>
  <p>{en ? <>For the full route, including selling Bitcoin inside Cash App, follow <Link to="/en/guides/withdraw-to-cash-app-bitcoin">the Cash App withdrawal guide</Link>. When you are ready, try it from your <Link to="/wallet">Wallet</Link>.</> : <>Para la ruta completa, incluida la venta de Bitcoin dentro de Cash App, sigue <Link to="/guias/retirar-cash-app-bitcoin">la guía de retiro a Cash App</Link>. Cuando estés listo, pruébalo desde tu <Link to="/wallet">Billetera</Link>.</>}</p>
  <p className="text-sm text-muted-foreground">{en ? "Cash App sets its own limits and verification rules, which may change. Educational content, not financial advice." : "Cash App fija sus propios límites y reglas de verificación, que pueden cambiar. Contenido educativo, no asesoría financiera."}</p>
</>; }
