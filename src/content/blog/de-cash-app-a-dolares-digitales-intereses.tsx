import { Link } from "@tanstack/react-router";
import { PostLayout } from "@/components/blog-layout";
import { Callout, Checklist, CompareTable, SofiaTip } from "@/components/blog-visuals";

const P = "/blog/de-cash-app-a-dolares-digitales-intereses";
const CASH_INTEREST = "https://cash.app/help/us/en-US/31072-a-look-into-cash-apps-bitcoin-operations";
const COINBASE_PREPAID = "https://help.coinbase.com/en/coinbase/getting-started/add-a-payment-method/how-to-successfully-verify-a-billing-address";

export function Page() { return <PostLayout path={P} es={<Body en={false} />} enBody={<Body en />} />; }

function Body({ en }: { en: boolean }) { return <>
  <p><strong>{en ? "Short answer: yes, but there is no direct button from Cash App to a vault." : "Respuesta corta: sí, pero no hay un botón directo de Cash App a una bóveda."}</strong> {en ? "Cash App does not send digital dollars (USDC), so the money takes a short route. Here are the three steps, what each one costs and how to bring the money back." : "Cash App no envía dólares digitales (USDC), así que el dinero toma una ruta corta. Aquí tienes los tres pasos, lo que cuesta cada uno y cómo regresar el dinero."}</p>
  <p>{en ? "Javier gets paid through Cash App every Friday. The balance just sits there: it does not earn anything, and moving it to the bank costs extra if he wants it fast. He wants part of it to work for him without lines or paperwork." : "A Javier le pagan por Cash App todos los viernes. El balance se queda ahí: no genera nada y, si lo quiere pasar rápido al banco, le cobran. Quiere que una parte trabaje para él sin filas ni papeleo."}</p>

  <h2>{en ? "Before and after" : "Antes y después"}</h2>
  <p>{en ? <><strong>Before:</strong> money sitting in Cash App earning nothing, a fee every time Javier needs it fast, and the feeling that crypto is too complicated to even try.</> : <><strong>Antes:</strong> dinero quieto en Cash App sin generar nada, un cargo cada vez que Javier lo necesita rápido y la sensación de que esto de las criptos es demasiado complicado para intentarlo.</>}</p>
  <p>{en ? <><strong>After:</strong> part of his pay in digital dollars earning variable interest every day, protected by his own fingerprint and Google sign-in, and he can take it out whenever he wants.</> : <><strong>Después:</strong> una parte de su pago en dólares digitales generando intereses variables todos los días, protegida con su propia huella y acceso con Google, y la puede sacar cuando quiera.</>}</p>
  <p>{en ? "The bridge between both is a short route in three steps. First, why the money stays still today." : "El puente entre los dos es una ruta corta en tres pasos. Primero, por qué hoy el dinero se queda quieto."}</p>

  <h2>{en ? "Why the money doesn't earn inside Cash App" : "Por qué el dinero no genera dentro de Cash App"}</h2>
  <p>{en ? "Your regular Cash App balance is for paying and receiving. Cash App itself explains that it does not lend out the Bitcoin you keep there or pay interest on it." : "Tu balance normal de Cash App es para pagar y recibir. La propia Cash App explica que no presta el Bitcoin que guardas allí ni paga intereses por él."} <a href={CASH_INTEREST} target="_blank" rel="noopener noreferrer">{en ? "Cash App’s explanation" : "Explicación de Cash App"}</a>.</p>

  <h2>{en ? "The route in 3 steps" : "La ruta en 3 pasos"}</h2>
  <Checklist title={en ? "From Cash App to a dollar vault" : "De Cash App a una bóveda en dólares"} items={en ? [
    "Sign in to Bóveda with Google. Your wallet is created in seconds; nothing to download.",
    "Add dollars: in Wallet → Add funds, pay with a regular bank debit card. The Cash Card does not work here: Coinbase does not accept prepaid cards. If that is your only card, use the Bitcoin route below.",
    "Open a vault: choose an amount from $20, review the quote and confirm. Earnings come from trading fees and show up in My Portfolio.",
  ] : [
    "Entra a Bóveda con Google. Tu billetera se crea en segundos; no hay que descargar nada.",
    "Recarga dólares: en Billetera → Añadir fondos, paga con una tarjeta de débito de banco tradicional. La Cash Card no funciona aquí: Coinbase no admite tarjetas prepagadas. Si esa es tu única tarjeta, usa la ruta de Bitcoin más abajo.",
    "Abre una bóveda: escoge un importe desde $20, revisa la cotización y confirma. Las ganancias vienen de comisiones de intercambio y se ven en Mi Portafolio.",
  ]} />
  <Callout>{en ? <>Never send Bitcoin from Cash App straight to your Bóveda address: it is a different network and the transfer can be lost for good. If you go the Bitcoin way, follow <Link to="/en/guides/cash-app-bitcoin-to-vault">the Cash App → Bitcoin Vault guide</Link> step by step.</> : <>Nunca envíes Bitcoin desde Cash App directo a tu dirección de Bóveda: es otra red y el envío se puede perder para siempre. Si vas por la vía de Bitcoin, sigue <Link to="/guias/bitcoin-cash-app-boveda">la guía de Cash App a la Bóveda Bitcoin</Link> paso a paso.</>}</Callout>

  <h2>{en ? "Why Coinbase turns down the Cash Card" : "Por qué Coinbase no acepta tu Cash Card"}</h2>
  <p>{en ? "The Cash Card carries the Visa logo, but it is issued as a reloadable prepaid card, not as a debit card tied to a checking account. Coinbase does not support prepaid cards: it only accepts traditional debit cards from a bank, so the charge is rejected on the spot even though the same card works in other apps. Its help page states it plainly: " : "La Cash Card trae el logo de Visa, pero se emite como tarjeta prepagada recargable, no como una tarjeta de débito ligada a una cuenta de cheque. Coinbase no admite tarjetas prepagadas: solo acepta tarjetas de débito tradicionales de un banco, así que el cargo se rechaza al instante aunque esa misma tarjeta te funcione en otras apps. Su propia ayuda lo dice claro: "}<a href={COINBASE_PREPAID} target="_blank" rel="noopener noreferrer">{en ? "prepaid cards are not supported" : "no se admiten tarjetas prepagadas"}</a>.</p>
  <p>{en ? <>The two routes that do work: <strong>buy Bitcoin inside Cash App</strong> and send it to Coinbase, where you turn it into digital dollars and move it to Bóveda — follow <Link to="/en/guides/cash-app-bitcoin-to-vault">the Cash App → Bitcoin Vault guide</Link>. Or <strong>move the balance to a traditional bank account</strong> (Popular, FirstBank, Oriental, a credit union or a US bank) and use that bank's debit card — check <Link to="/en/blog/cash-app-transfer-fee-to-bank">what Cash App charges for the transfer</Link>.</> : <>Las dos vías que sí funcionan: <strong>comprar Bitcoin dentro de Cash App</strong> y enviarlo a Coinbase, donde lo cambias a dólares y lo pasas a Bóveda — sigue <Link to="/guias/bitcoin-cash-app-boveda">la guía de Cash App a la Bóveda Bitcoin</Link>. O <strong>pasar el balance a una cuenta de banco tradicional</strong> (Popular, FirstBank, Oriental, una cooperativa o un banco de EE. UU.) y usar la tarjeta de débito de ese banco — mira <Link to="/blog/comision-transferir-cash-app-al-banco">lo que cobra Cash App por la transferencia</Link>.</>}</p>

  <h2>{en ? "What it costs" : "Lo que cuesta"}</h2>
  <CompareTable cols={en ? ["Cost"] : ["Costo"]} rows={en ? [
    { label: "Card top-up", cells: ["Card processor fee, shown before you pay"] },
    { label: "Opening a vault", cells: ["No activation fee; only the operations reserve you are missing"] },
    { label: "Depositing, moving between vaults", cells: ["Free in Bóveda"] },
    { label: "Withdrawing out", cells: ["From 2.5% down to 0.5%, by amount"] },
  ] : [
    { label: "Recarga con tarjeta", cells: ["Cargo del procesador, se muestra antes de pagar"] },
    { label: "Abrir una bóveda", cells: ["Sin cargo de activación; solo la reserva de operaciones que te falte"] },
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
