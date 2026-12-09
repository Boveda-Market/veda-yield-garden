import { Link } from "@tanstack/react-router";
import { PostLayout } from "@/components/blog-layout";
import { Callout, Checklist, CompareTable, SofiaTip } from "@/components/blog-visuals";

const P = "/blog/de-cash-app-a-dolares-digitales-intereses";
const CASH_INTEREST = "https://cash.app/help/us/en-US/31072-a-look-into-cash-apps-bitcoin-operations";

export function Page() { return <PostLayout path={P} es={<Body en={false} />} enBody={<Body en />} />; }

function Body({ en }: { en: boolean }) { return <>
  <p><strong>{en ? "Short answer: yes, but there is no direct button from Cash App to a vault." : "Respuesta corta: sí, pero no hay un botón directo de Cash App a una bóveda."}</strong> {en ? "Cash App does not send digital dollars (USDC), so the money takes a short route. Here are the three steps, what each one costs and how to bring the money back." : "Cash App no envía dólares digitales (USDC), así que el dinero toma una ruta corta. Aquí tienes los tres pasos, lo que cuesta cada uno y cómo regresar el dinero."}</p>
  <p>{en ? "Javier gets paid through Cash App every Friday. The balance just sits there: it does not earn anything, and moving it to the bank costs extra if he wants it fast. He wants part of it to work for him without lines or paperwork." : "A Javier le pagan por Cash App todos los viernes. El balance se queda ahí: no genera nada y, si lo quiere pasar rápido al banco, le cobran. Quiere que una parte trabaje para él sin filas ni papeleo."}</p>

  <h2>{en ? "Why the money doesn't earn inside Cash App" : "Por qué el dinero no genera dentro de Cash App"}</h2>
  <p>{en ? "Your regular Cash App balance is for paying and receiving. Cash App itself explains that it does not lend out the Bitcoin you keep there or pay interest on it." : "Tu balance normal de Cash App es para pagar y recibir. La propia Cash App explica que no presta el Bitcoin que guardas allí ni paga intereses por él."} <a href={CASH_INTEREST} target="_blank" rel="noopener noreferrer">{en ? "Cash App’s explanation" : "Explicación de Cash App"}</a>.</p>

  <h2>{en ? "The route in 3 steps" : "La ruta en 3 pasos"}</h2>
  <Checklist title={en ? "From Cash App to a dollar vault" : "De Cash App a una bóveda en dólares"} items={en ? [
    "Sign in to Bóveda with Google. Your wallet is created in seconds; nothing to download.",
    "Add dollars: in Wallet → Add funds, pay with a debit card (many people use their Cash Card if it is accepted) or follow the Bitcoin route through Coinbase.",
    "Open a vault: choose an amount from $20, review the quote and confirm. Earnings come from trading fees and show up in My Portfolio.",
  ] : [
    "Entra a Bóveda con Google. Tu billetera se crea en segundos; no hay que descargar nada.",
    "Recarga dólares: en Billetera → Añadir fondos, paga con tarjeta de débito (mucha gente usa su Cash Card si la aceptan) o sigue la ruta de Bitcoin por Coinbase.",
    "Abre una bóveda: escoge un importe desde $20, revisa la cotización y confirma. Las ganancias vienen de comisiones de intercambio y se ven en Mi Portafolio.",
  ]} />
  <Callout>{en ? <>Never send Bitcoin from Cash App straight to your Bóveda address: it is a different network and the transfer can be lost for good. If you go the Bitcoin way, follow <Link to="/en/guides/cash-app-bitcoin-to-vault">the Cash App → Bitcoin Vault guide</Link> step by step.</> : <>Nunca envíes Bitcoin desde Cash App directo a tu dirección de Bóveda: es otra red y el envío se puede perder para siempre. Si vas por la vía de Bitcoin, sigue <Link to="/guias/bitcoin-cash-app-boveda">la guía de Cash App a la Bóveda Bitcoin</Link> paso a paso.</>}</Callout>

  <h2>{en ? "What it costs" : "Lo que cuesta"}</h2>
  <CompareTable cols={en ? ["Cost"] : ["Costo"]} rows={en ? [
    { label: "Card top-up", cells: ["Card processor fee, shown before you pay"] },
    { label: "First vault activation", cells: ["$5 once; $2 for each additional vault"] },
    { label: "Depositing, moving between vaults", cells: ["Free in Bóveda"] },
    { label: "Withdrawing out", cells: ["From 2.5% down to 0.5%, by amount"] },
  ] : [
    { label: "Recarga con tarjeta", cells: ["Cargo del procesador, se muestra antes de pagar"] },
    { label: "Activar tu primera bóveda", cells: ["$5 una vez; $2 por cada bóveda adicional"] },
    { label: "Depositar y mover entre bóvedas", cells: ["Gratis en Bóveda"] },
    { label: "Retirar hacia afuera", cells: ["Desde 2.5% hasta 0.5%, según el monto"] },
  ]} />

  <h2>{en ? "The honest part" : "La parte honesta"}</h2>
  <p>{en ? "Earnings are variable and daily, not a fixed rate. Digital dollars are not insured by FDIC, and the value of a vault can go down. Use money you can leave working, not the rent or the light bill." : "Las ganancias son variables y diarias, no una tasa fija. Los dólares digitales no tienen seguro de FDIC y el valor de una bóveda puede bajar. Usa dinero que puedas dejar trabajando, no el de la renta ni el de la luz."}</p>

  <h2>{en ? "Your way back to Cash App" : "Tu camino de regreso a Cash App"}</h2>
  <p>{en ? <>When you want the money back, close the vault (free) and withdraw. Cash App receives Bitcoin, not digital dollars: follow <Link to="/en/blog/withdraw-bitcoin-to-cash-app">how to withdraw to Cash App</Link> and, if you then move it to your bank, check <Link to="/en/blog/cash-app-transfer-fee-to-bank">what Cash App charges for transfers</Link>.</> : <>Cuando quieras el dinero de vuelta, cierra la bóveda (gratis) y retira. Cash App recibe Bitcoin, no dólares digitales: sigue <Link to="/blog/retirar-bitcoin-a-cash-app">cómo retirar a tu Cash App</Link> y, si después lo pasas al banco, revisa <Link to="/blog/comision-transferir-cash-app-al-banco">lo que cobra Cash App por transferir</Link>.</>}</p>
  <p>{en ? <>Still deciding where to save? Read <Link to="/en/blog/dollar-savings-account-vs-credit-unions-puerto-rico">dollar savings vs. credit unions in Puerto Rico</Link>.</> : <>¿Todavía decides dónde ahorrar? Lee <Link to="/blog/cuenta-ahorro-dolares-vs-cooperativas-puerto-rico">cuenta de ahorro en dólares vs. cooperativas en Puerto Rico</Link>.</>}</p>

  <SofiaTip kicker={en ? "Sofía’s tip" : "Consejo de Sofía"}>{en ? <>Start small: move $20 from your Cash App balance and watch it for a week. <Link to="/app">Open the app</Link>, sign in with Google and you're set.</> : <>Empieza en chiquito: pasa $20 de tu balance de Cash App y míralo una semana. <Link to="/app">Abre el App</Link>, entra con Google y listo, mi gente.</>}</SofiaTip>
  <p><em>{en ? "Educational content, not financial advice. Bóveda Market is not affiliated with Cash App. Card acceptance, fees and availability can change; check them in each app." : "Contenido educativo, no es asesoría financiera. Bóveda Market no está afiliada con Cash App. La aceptación de tarjetas, los cargos y la disponibilidad pueden cambiar; verifícalos en cada app."}</em></p>
</>; }
