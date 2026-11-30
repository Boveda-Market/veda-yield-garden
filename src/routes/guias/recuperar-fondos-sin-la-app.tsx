import { createFileRoute, Link } from "@tanstack/react-router";
import { GuideLayout, guideHead, type GuideEn } from "@/components/guide-layout";

const P = "/guias/recuperar-fondos-sin-la-app";
const T = "Guía de emergencia: cómo recuperar tu dinero si la app no está disponible";
const D = "Paso a paso: respalda tu llave privada, abre la misma billetera en Phantom o Solflare y retira el dinero que trabaja en una bóveda, sin depender de Bóveda.";
export const Route = createFileRoute("/guias/recuperar-fondos-sin-la-app")({ staticData: { sitemap: true }, head: () => guideHead({ path: P, title: T, description: D }), component: Page });

const PRIVY_HOME = "https://docs.privy.io/basics/get-started/dashboard/privy-home";
const ext = { target: "_blank", rel: "noopener noreferrer" } as const;

export function Page() {
  return <GuideLayout current={P} title={T} en={EN} minutes={6} intro="Tu dinero no está guardado en Bóveda Market: está en una billetera digital a tu nombre. Esta guía explica cómo llegar a él sin la app, por si algún día no abre. Hazlo con calma y, si puedes, prepáralo hoy.">
    <section><h2>Antes de empezar: lo que necesitas</h2><ul>
      <li><strong>Tu llave privada</strong> (la llave de tu billetera). Si ya la guardaste, salta al paso 2.</li>
      <li>El correo o la cuenta de Google con la que entras a Bóveda.</li>
      <li>Un celular o computadora con conexión a internet.</li>
    </ul></section>

    <section><h2>Paso 1. Consigue tu llave privada</h2>
      <p><strong>Si la app todavía abre (lo ideal):</strong> ve a <strong>Billetera → Avanzado → Ver mi llave privada</strong>. La pantalla segura puede pedirte confirmar tu identidad. Anótala en papel o guárdala en tu gestor de contraseñas.</p>
      <p className="mt-3"><strong>Si la app no abre:</strong> la billetera la crea y protege Privy, una empresa independiente de Bóveda. Privy ofrece <strong>Privy Home</strong> (home.privy.io), donde entras con el mismo correo o Google que usas en Bóveda. Según <a href={PRIVY_HOME} {...ext}>la documentación de Privy</a>, desde allí puedes ver tus billeteras y exportar la llave. Sus funciones pueden cambiar, por eso lo más seguro es tener tu llave guardada desde ahora.</p>
      <p className="mt-3"><strong>Si entras solo con huella o Face ID:</strong> añade también tu correo o Google en <strong>Seguridad</strong>. Privy indica que quien usa una llave de acceso como único método no puede exportar la llave.</p>
      <p className="mt-3"><strong>Si usas una billetera externa</strong> (Phantom o Jupiter Wallet), tu llave ya vive en esa app: pasa directo al paso 3.</p>
    </section>

    <section><h2>Paso 2. Abre la misma billetera en otra app</h2><ol>
      <li>Instala Phantom (phantom.com) o Solflare (solflare.com) desde la tienda oficial de tu celular. Evita anuncios y enlaces que te manden por mensaje.</li>
      <li>En Phantom: perfil → Settings → Manage Accounts → + → Import Private Key. Elige Solana y pega tu llave.</li>
      <li><strong>Compara la dirección completa con la que veías en Bóveda.</strong> Si no coincide, detente.</li>
    </ol><p className="mt-3">Verás tus dólares digitales y las monedas libres de tu billetera. Importar la llave no mueve fondos: solo abre la misma billetera en otra puerta.</p></section>

    <section><h2>Paso 3. Retira el dinero que estaba trabajando en una bóveda</h2><ol>
      <li>Escribe <strong>meteora.ag</strong> directamente en el navegador de tu billetera (la app donde trabajan las bóvedas de Bóveda).</li>
      <li>Conecta tu billetera. Conectar no entrega tu llave al sitio.</li>
      <li>Busca tus posiciones abiertas, revisa los montos y elige retirar. Firmas tú desde Phantom o Solflare.</li>
      <li>El retiro te puede devolver dos monedas (por ejemplo, dólares y Bitcoin). Cambiarlas a dólares es otra operación aparte.</li>
    </ol><p className="mt-3">Para ver con más detalle cómo identificar tu posición, usa la <Link to="/guias/verificar-posicion-meteora">guía avanzada para verificar tu posición</Link>.</p></section>

    <section><h2>Paso 4. Pasa tu dinero a donde lo necesites</h2><p>Desde tu billetera puedes enviar tus dólares digitales a una cuenta como Coinbase y de ahí a tu banco. Mira <Link to="/guias/retirar-coinbase">cómo retirar con Coinbase</Link>. Guarda un poco de SOL para pagar el costo de red de cada movimiento.</p></section>

    <section><h2>Lo que nunca debes hacer</h2><ul>
      <li>Nunca envíes tu llave a nadie: ni a soporte, ni a Sofía, ni a quien diga que «te ayuda a recuperar fondos».</li>
      <li>No la pegues en sitios web, formularios, chats ni correos. Solo dentro de la app oficial de tu billetera.</li>
      <li>No le tomes captura de pantalla ni la guardes en la nube compartida.</li>
      <li>Desconfía de quien te pida pagar para «desbloquear» tu dinero: es estafa.</li>
    </ul><p className="mt-3">Quien tiene tu llave controla tu dinero. Para entender por qué, lee <Link to="/blog/que-pasa-con-mi-dinero-si-boveda-desaparece">qué pasa con tu dinero si Bóveda desaparece</Link>.</p></section>
  </GuideLayout>;
}

const EN: GuideEn = { title: "Emergency guide: how to recover your money if the app is unavailable", intro: "Your money isn't stored in Bóveda Market: it's in a digital wallet in your name. This guide explains how to reach it without the app, in case it ever won't open. Take your time and, if you can, set it up today.", body: <>
    <section><h2>Before you start: what you need</h2><ul>
      <li><strong>Your private key</strong> (your wallet's key). If you already saved it, skip to step 2.</li>
      <li>The email or Google account you use to sign in to Bóveda.</li>
      <li>A phone or computer with an internet connection.</li>
    </ul></section>

    <section><h2>Step 1. Get your private key</h2>
      <p><strong>If the app still opens (best case):</strong> go to <strong>Wallet → Advanced → View my private key</strong>. The secure screen may ask you to confirm your identity. Write it on paper or save it in your password manager.</p>
      <p className="mt-3"><strong>If the app won't open:</strong> your wallet is created and protected by Privy, a company independent of Bóveda. Privy offers <strong>Privy Home</strong> (home.privy.io), where you sign in with the same email or Google you use in Bóveda. According to <a href={PRIVY_HOME} {...ext}>Privy's documentation</a>, you can view your wallets and export the key there. Its features may change, so the safest move is to keep your key saved starting now.</p>
      <p className="mt-3"><strong>If you only sign in with fingerprint or Face ID:</strong> also add your email or Google under <strong>Security</strong>. Privy states that people who use a passkey as their only method can't export the key.</p>
      <p className="mt-3"><strong>If you use an external wallet</strong> (Phantom or Jupiter Wallet), your key already lives in that app: go straight to step 3.</p>
    </section>

    <section><h2>Step 2. Open the same wallet in another app</h2><ol>
      <li>Install Phantom (phantom.com) or Solflare (solflare.com) from your phone's official store. Avoid ads and links sent to you in messages.</li>
      <li>In Phantom: profile → Settings → Manage Accounts → + → Import Private Key. Choose Solana and paste your key.</li>
      <li><strong>Compare the full address with the one you saw in Bóveda.</strong> If it doesn't match, stop.</li>
    </ol><p className="mt-3">You'll see your digital dollars and the free coins in your wallet. Importing the key doesn't move funds: it just opens the same wallet through another door.</p></section>

    <section><h2>Step 3. Withdraw the money working in a vault</h2><ol>
      <li>Type <strong>meteora.ag</strong> directly into your wallet's browser (the app where Bóveda's vaults run).</li>
      <li>Connect your wallet. Connecting doesn't hand your key to the site.</li>
      <li>Find your open positions, check the amounts and choose withdraw. You sign from Phantom or Solflare.</li>
      <li>The withdrawal may return two coins (for example, dollars and Bitcoin). Converting them to dollars is a separate operation.</li>
    </ol><p className="mt-3">To identify your position in more detail, use the <Link to="/en/guides/verify-meteora-position">advanced guide to verify your position</Link>.</p></section>

    <section><h2>Step 4. Move your money where you need it</h2><p>From your wallet you can send your digital dollars to an account such as Coinbase and from there to your bank. See <Link to="/en/guides/withdraw-to-coinbase">how to withdraw with Coinbase</Link>. Keep a little SOL to pay the network cost of each move.</p></section>

    <section><h2>What you should never do</h2><ul>
      <li>Never send your key to anyone: not support, not Sofía, not someone who says they'll "help you recover funds."</li>
      <li>Don't paste it into websites, forms, chats or emails. Only inside your wallet's official app.</li>
      <li>Don't screenshot it or keep it in shared cloud storage.</li>
      <li>Be wary of anyone asking you to pay to "unlock" your money: it's a scam.</li>
    </ul><p className="mt-3">Whoever holds your key controls your money. To understand why, read <Link to="/en/blog/what-happens-to-my-money-if-boveda-disappears">what happens to your money if Bóveda disappears</Link>.</p></section>
</> };
