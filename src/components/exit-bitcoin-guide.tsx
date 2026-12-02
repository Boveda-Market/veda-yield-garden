import { Link } from "@tanstack/react-router";
import { GuideLayout, type GuideEn } from "@/components/guide-layout";

/** Exit route for people who brought Bitcoin: vaults pay out in dollars, Coinbase swaps back. */
function Body({ en }: { en: boolean }) {
  return <>
    <section><h2>{en ? "Step 1. Close your vault" : "Paso 1. Cierra tu bóveda"}</h2><p>{en ? <>In <strong>My Portfolio</strong>, open your vault and tap <strong>Withdraw</strong>. Everything becomes digital dollars (USDC) in your Wallet, available to use.</> : <>En <strong>Mi Portafolio</strong>, abre tu bóveda y toca <strong>Retirar</strong>. Todo se convierte en dólares digitales (USDC) y queda disponible en tu Billetera.</>}</p></section>
    <section><h2>{en ? "Step 2. Send your dollars to Coinbase" : "Paso 2. Envía tus dólares a Coinbase"}</h2><p>{en ? <>In Coinbase, tap <strong>Receive → USDC</strong>, choose the Solana network and copy the address. In Bóveda Market, go to <strong>Wallet → Withdraw → Coinbase</strong>, paste it and confirm.</> : <>En Coinbase, toca <strong>Recibir → USDC</strong>, elige la red Solana y copia la dirección. En Bóveda Market, ve a <strong>Billetera → Retirar → Coinbase</strong>, pégala y confirma.</>}</p><p>{en ? <>Details in the <Link to="/en/guides/withdraw-to-coinbase">Coinbase withdrawal guide</Link>.</> : <>Detalles en la <Link to="/guias/retirar-coinbase">guía para retirar a Coinbase</Link>.</>}</p></section>
    <section><h2>{en ? "Step 3. Swap back to Bitcoin" : "Paso 3. Vuelve a cambiarlos por Bitcoin"}</h2><p>{en ? <>When the dollars show up in Coinbase, tap <strong>Buy</strong> or <strong>Convert</strong> and choose Bitcoin. You can also leave them as dollars or move them to your bank.</> : <>Cuando los dólares aparezcan en Coinbase, toca <strong>Comprar</strong> o <strong>Convertir</strong> y elige Bitcoin. También puedes dejarlos en dólares o pasarlos a tu banco.</>}</p></section>
    <section><h2>{en ? "Why does it pay out in dollars?" : "¿Por qué sale en dólares?"}</h2><p>{en ? "When you close a vault, Bóveda Market converts everything to stable dollars to lock in its value and protect it from market swings while it moves. That's why the exit is always in USDC, whatever coin you brought." : "Al cerrar una bóveda, Bóveda Market convierte todo a dólares estables para fijar su valor y protegerlo de los movimientos del mercado mientras lo mueves. Por eso la salida siempre es en USDC, sin importar la moneda que trajiste."}</p><p>{en ? "Coinbase may charge its own fee to swap to Bitcoin, and the Bitcoin price can differ from when you came in. Check the amount before confirming." : "Coinbase puede cobrar su propia comisión al cambiar a Bitcoin, y el precio de Bitcoin puede ser distinto al de cuando entraste. Revisa la cantidad antes de confirmar."}</p></section>
    <section><h2>{en ? "How did you get in?" : "¿Cómo entraste?"}</h2><p>{en ? <>The way in is also 3 steps: <Link to="/en/guides/how-to-bring-bitcoin">bring your Bitcoin to Bóveda Market</Link>.</> : <>La entrada también son 3 pasos: <Link to="/guias/como-traer-bitcoin">trae tu Bitcoin a Bóveda Market</Link>.</>}</p></section>
  </>;
}

export const EXIT_TITLE = "¿Bóveda Market te devuelve Bitcoin? Cómo salir y recuperarlo en 3 pasos";
export const EXIT_DESC = "No directamente: sale en dólares digitales para proteger tu inversión. Cierra la bóveda, envía los dólares a Coinbase y vuelve a cambiarlos por Bitcoin.";

export function ExitBitcoinGuide() {
  const en: GuideEn = { title: "Does Bóveda Market give you Bitcoin back? How to exit and get it back in 3 steps", intro: "No, not directly: when you close a vault, everything turns into digital dollars (USDC) to protect your investment. To have Bitcoin again, send those dollars to Coinbase and swap them. It takes 3 steps.", body: <Body en /> };
  return <GuideLayout current="/guias/salir-y-recuperar-bitcoin" title={EXIT_TITLE} intro="No directamente: al cerrar una bóveda, todo se convierte en dólares digitales (USDC) para proteger tu inversión. Para volver a tener Bitcoin, envías esos dólares a Coinbase y los cambias. Son 3 pasos." minutes={2} en={en}><Body en={false} /></GuideLayout>;
}
