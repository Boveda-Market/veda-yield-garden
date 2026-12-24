import { Link } from "@tanstack/react-router";
import { PostLayout, postHead } from "@/components/blog-layout";
import { Callout, Checklist, CompareTable } from "@/components/blog-visuals";

const P = "/blog/que-pasa-con-mi-dinero-si-boveda-desaparece";

export function Page() { return <PostLayout path={P} es={ES} enBody={EN} />; }

const PRIVY_HOME = "https://docs.privy.io/basics/get-started/dashboard/privy-home";
const PRIVY_EXPORT = "https://docs.privy.io/wallets/wallets/export";
const ext = { target: "_blank", rel: "noopener noreferrer" } as const;

const ES = <>
  <p>Carlos, de Carolina, tiene un dinerito en una app y una pregunta que no lo deja dormir: «¿Y si un día esto cierra?». Es la pregunta correcta. Después de casos como FTX o Celsius, nadie debería poner un dólar en ningún sitio sin saber la respuesta.</p>
  <p>Soy Sofía Holdd y te la contesto sin rodeos: <strong>si Bóveda desaparece, tu dinero sigue donde estaba</strong>, porque nunca estuvo en una cuenta de Bóveda.</p>

  <h2>¿Bóveda se puede quedar con mi dinero?</h2>
  <p>No. Bóveda Market no guarda tus fondos en una cuenta de la empresa. Tus dólares viven en una billetera digital a tu nombre, y cada depósito o retiro necesita tu firma. Bóveda es como un control remoto: te ayuda a operar, pero el televisor es tuyo.</p>
  <CompareTable cols={["", "Plataforma que guarda tu dinero", "Bóveda (sin custodia)"]} rows={[
    { label: "¿Quién tiene la llave?", cells: ["La empresa", "Tú"] },
    { label: "Si la empresa cierra", cells: ["Esperas a que te devuelvan", "Abres tu billetera en otra app"] },
    { label: "¿Pueden congelar tus retiros?", cells: ["Sí", "Bóveda no puede"] },
  ]} />

  <h2>Cómo acceder a tu billetera si Bóveda no abre</h2>
  <p>La app es solo una puerta. Tu billetera tiene una <strong>llave privada</strong> que puedes ver hoy en <strong>Billetera → Avanzado → Ver mi llave privada</strong>. Con esa llave abres la misma billetera en apps conocidas como Phantom o Solflare y ves los mismos dólares.</p>
  <Callout>Guarda tu llave hoy, no el día de la emergencia.</Callout>

  <h2>Cómo recuperar el acceso si no guardaste la llave</h2>
  <p>Tu billetera no la crea Bóveda en su propio servidor: la crea y protege <strong>Privy</strong>, una empresa independiente. Privy ofrece <a href={PRIVY_HOME} {...ext}>Privy Home</a>, un sitio aparte donde entras con el mismo correo o Google y, según Privy, puedes exportar la llave. Además, <a href={PRIVY_EXPORT} {...ext}>Privy explica</a> que sus billeteras están pensadas para que el usuario conserve el acceso a su llave aunque la app no tenga ese botón. Ojo: si solo entras con huella o Face ID, añade también tu correo, porque así lo exige Privy para exportar.</p>

  <h2>Miedo 3: «¿Y el dinero que estaba generando intereses?»</h2>
  <p>Ese dinero está en una posición pública registrada a nombre de tu billetera, no de Bóveda. Con tu billetera abierta en otra app, entras al sitio oficial donde trabaja la bóveda, la conectas y retiras tú mismo. Lo explicamos paso a paso en la <Link to="/guias/recuperar-fondos-sin-la-app">guía de emergencia para recuperar tu dinero</Link>.</p>

  <h2>Miedo 4: «¿Y si me estafan diciendo que me ayudan?»</h2>
  <p>Ese es el riesgo real. En una emergencia aparecen «expertos» que piden tu llave o un pago para «desbloquear» fondos. Nadie legítimo te pedirá tu llave. Mira las señales en <Link to="/guias/invertir-sin-estafas">cómo hacer rendir tu dinero sin caer en estafas</Link>.</p>

  <h2>Lo que la autocustodia no elimina</h2>
  <p>Tener tu llave te protege de que una empresa decida por ti, pero no de todo: los precios suben y bajan, los programas pueden fallar y, si pierdes la llave y el acceso a tu correo, nadie puede recuperarla por ti. Por eso vale la pena entender bien <Link to="/blog/autocustodia-llave-inteligente">qué significa la autocustodia</Link>.</p>

  <Checklist title="Hazlo hoy, en 5 minutos" items={[
    "Abre Billetera → Avanzado → Ver mi llave privada.",
    "Anótala en papel o en tu gestor de contraseñas, nunca en captura de pantalla.",
    "Añade tu correo o Google si solo entras con huella.",
    "Guarda el enlace de la guía de emergencia.",
  ]} />
  <p>Así, si un día la app no abre, en vez de pánico tienes un plan. Tranquilo, que la llave está en tu bolsillo.</p>
  <section><h2>Preguntas frecuentes si Bóveda deja de funcionar</h2>
    <h3>¿Dónde quedan mis activos?</h3><p>Los saldos están en tu billetera y las posiciones en el protocolo correspondiente. Que la app cierre no transfiere esos activos a Bóveda.</p>
    <h3>¿Qué hago si no guardé la llave?</h3><p>Revisa las opciones de exportación de Privy mientras conservas acceso a tu cuenta. Si pierdes también ese acceso, la recuperación no está garantizada.</p>
    <h3>¿Cómo accedo a una posición sin la app?</h3><p>Necesitas la billetera propietaria y una interfaz compatible del protocolo. Consulta la <Link to="/guias/recuperar-fondos-sin-la-app">guía de recuperación sin Bóveda</Link> antes de una emergencia.</p>
  </section>

</>;

const EN = <>
  <p>Carlos, from Carolina, has some money in an app and a question that keeps him up at night: "What if this shuts down one day?" It's the right question. After cases like FTX or Celsius, nobody should put a dollar anywhere without knowing the answer.</p>
  <p>I'm Sofía Holdd, and here's the straight answer: <strong>if Bóveda disappears, your money stays where it was</strong>, because it was never in a Bóveda account.</p>

  <h2>Can Bóveda keep my money?</h2>
  <p>No. Bóveda Market doesn't hold your funds in a company account. Your dollars live in a digital wallet in your name, and every deposit or withdrawal needs your signature. Bóveda is like a remote control: it helps you operate, but the TV is yours.</p>
  <CompareTable cols={["", "Platform that holds your money", "Bóveda (non-custodial)"]} rows={[
    { label: "Who holds the key?", cells: ["The company", "You"] },
    { label: "If the company closes", cells: ["You wait to be paid back", "You open your wallet in another app"] },
    { label: "Can they freeze withdrawals?", cells: ["Yes", "Bóveda can't"] },
  ]} />

  <h2>How to access your wallet if Bóveda won’t open</h2>
  <p>The app is just a door. Your wallet has a <strong>private key</strong> you can view today under <strong>Wallet → Advanced → View my private key</strong>. With that key you open the same wallet in well-known apps like Phantom or Solflare and see the same dollars.</p>
  <Callout>Save your key today, not on the day of the emergency.</Callout>

  <h2>How to recover access if you never saved the key</h2>
  <p>Your wallet isn't created by Bóveda on its own server: it's created and protected by <strong>Privy</strong>, an independent company. Privy offers <a href={PRIVY_HOME} {...ext}>Privy Home</a>, a separate site where you sign in with the same email or Google and, according to Privy, can export the key. <a href={PRIVY_EXPORT} {...ext}>Privy also explains</a> that its wallets are designed so users keep access to their key even if the app has no such button. Note: if you only sign in with fingerprint or Face ID, add your email too, because Privy requires it for export.</p>

  <h2>Fear 3: "What about the money that was earning interest?"</h2>
  <p>That money sits in a public position registered to your wallet, not to Bóveda. With your wallet open in another app, you go to the official site where the vault runs, connect it and withdraw yourself. We explain it step by step in the <Link to="/en/guides/recover-funds-without-the-app">emergency guide to recover your money</Link>.</p>

  <h2>Fear 4: "What if someone scams me while 'helping'?"</h2>
  <p>That's the real risk. In an emergency, "experts" show up asking for your key or a payment to "unlock" funds. No legitimate person will ask for your key. See the warning signs in <Link to="/en/guides/avoid-investment-scams">how to grow your money without falling for scams</Link>.</p>

  <h2>What self-custody doesn't remove</h2>
  <p>Holding your key protects you from a company deciding for you, but not from everything: prices go up and down, programs can fail and, if you lose both the key and access to your email, nobody can recover it for you. That's why it's worth understanding <Link to="/en/blog/what-is-self-custody-crypto">what self-custody really means</Link>.</p>

  <Checklist title="Do it today, in 5 minutes" items={[
    "Open Wallet → Advanced → View my private key.",
    "Write it on paper or in your password manager, never as a screenshot.",
    "Add your email or Google if you only sign in with fingerprint.",
    "Save the link to the emergency guide.",
  ]} />
  <p>That way, if the app ever won't open, you have a plan instead of panic. Relax: the key is in your pocket.</p>
  <section><h2>If Bóveda stops working FAQ</h2>
    <h3>Where do my assets remain?</h3><p>Balances remain in your wallet and positions in the corresponding protocol. The app closing does not transfer those assets to Bóveda.</p>
    <h3>What if I did not save my key?</h3><p>Check Privy’s export options while you still have account access. If you lose that access too, recovery is not guaranteed.</p>
    <h3>How do I access a position without the app?</h3><p>You need the owner wallet and a compatible protocol interface. Read the <Link to="/en/guides/recover-funds-without-the-app">recovery guide without Bóveda</Link> before an emergency.</p>
  </section>

</>;
