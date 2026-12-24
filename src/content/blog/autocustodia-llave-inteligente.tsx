import { Link } from "@tanstack/react-router";
import { PostLayout, postHead } from "@/components/blog-layout";
import { Callout, Checklist, CompareTable, StatCards } from "@/components/blog-visuals";

const P = "/blog/autocustodia-llave-inteligente";


const YAHOO = "https://finance.yahoo.com/topic/crypto/";
const GOOGLE_ES = "https://trends.google.com/trends/explore?q=autocustodia,retirar%20criptomonedas";
const GOOGLE_EN = "https://trends.google.com/trends/explore?q=self%20custody,withdraw%20crypto";
const Source = ({ href, children }: { href: string; children: string }) => <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>;

export function Page() { return <PostLayout path={P} es={ES} enBody={EN} />; }

const ES = <>
  <p>Llegas a un restaurante elegante y un joven con chaleco te ofrece estacionar tu carro. Le das la llave, te entrega un ticket de papel y te vas tranquilo. El carro sigue siendo tuyo, claro. Pero durante esa cena, quien decide cuándo se mueve es otra persona.</p>
  <p>Soy Sofía Holdd. Esa escena explica mejor que cualquier diccionario qué significa <strong>autocustodia</strong> (en inglés, <em>self-custody</em>) en el mundo cripto: la diferencia entre entregar tu llave al valet o llevar la llave inteligente en tu bolsillo.</p>

  <section><h2>El valet parking: cuando otro guarda tu llave</h2>
    <p>Cuando dejas tu dinero digital en una plataforma que lo guarda por ti, recibes algo parecido a ese ticket: una cifra en pantalla que dice cuánto es tuyo. Funciona bien mientras el estacionamiento esté abierto. Pero si el valet se fue a almorzar, si el negocio cierra o si decide «revisar» tu ticket, no puedes subirte a tu carro.</p>
    <p>Y hay algo que casi nadie piensa: no sabes si alguien está usando tu carro para dar vueltas mientras cenas. Con el dinero pasa igual; algunas plataformas prestan los fondos de sus clientes para ganar por su cuenta. Lo contamos con detalle en <Link to="/blog/hackeo-binance-llaves">el hackeo de Binance y la importancia de las llaves</Link>.</p>
  </section>

  <section><h2>La llave inteligente: autocustodia en tu bolsillo</h2>
    <p>Los carros modernos detectan su llave por proximidad. Te acercas, tocas la manija y se abre; presionas el botón y arranca. <strong>Nadie más puede encenderlo</strong> sin esa llave, y si la concesionaria donde lo compraste cierra mañana, tu carro sigue funcionando igual.</p>
    <p>La autocustodia es exactamente eso aplicado al dinero: tú tienes la llave que autoriza cada movimiento. Ninguna empresa puede congelarlo, prestarlo ni pedirte que esperes.</p>
  </section>
  <Callout>Autocustodia no es esconder dinero: es que solo tu llave pueda moverlo.</Callout>

  <section><h2>Yahoo cuenta el cierre; Google busca la salida</h2>
    <p>En la <Source href={YAHOO}>sección de criptomonedas de Yahoo Finanzas</Source> aparecen con frecuencia noticias de plataformas que pausan retiros o enfrentan problemas legales. Y en <Source href={GOOGLE_ES}>Google Trends</Source> puedes explorar cómo búsquedas como «retirar criptomonedas» o «autocustodia» suelen dispararse justo después de esas noticias.</p>
    <p>Ese es el contraste: casi nadie pregunta dónde está su llave cuando todo va bien. La gente corre a buscar la salida cuando el estacionamiento ya cerró las puertas.</p>
  </section>

  <section><h2>Valet o llave en mano, lado a lado</h2>
    <CompareTable cols={["Valet (plataforma que guarda)", "Llave en mano (autocustodia)"]} rows={[
      { label: "¿Quién tiene la llave?", cells: ["La empresa", "Tú"] },
      { label: "¿Pueden pausar tu dinero?", cells: ["Sí, si deciden o si cierran", "No: solo tu firma lo mueve"] },
      { label: "Si la empresa desaparece", cells: ["Dependes de que te devuelvan", "Tu dinero sigue en tu billetera"] },
      { label: "Tu responsabilidad", cells: ["Recordar tu contraseña", "Cuidar el acceso a tu cuenta"] },
    ]} />
  </section>

  <section><h2>Antes la llave era complicada; hoy es inteligente</h2>
    <p>Hace unos años, tener tu propia llave significaba anotar 24 palabras raras en un papel y rezar para no perderlo. Era como tener que cortar la llave tú mismo en una ferretería. Hoy existen billeteras que se crean al entrar con Google o con tu correo, y que puedes proteger con huella o Face ID.</p>
    <StatCards items={[
      { value: "Tuya", label: "La billetera está a tu nombre y solo tu firma autoriza movimientos." },
      { value: "Simple", label: "Entras con Google o correo, sin frases de 24 palabras." },
      { value: "Visible", label: "Cada movimiento queda registrado en un historial público." },
    ]} />
    <p>Sobre cómo se protege ese acceso, lee <Link to="/blog/camaras-privacidad-google-privy">cámaras, privacidad, Google y Privy</Link>.</p>
  </section>

  <section><h2>Cómo funciona en Bóveda Market</h2>
    <p>Bóveda Market es una interfaz intermediaria y <strong>no custodia tu dinero</strong>. Tus dólares digitales viven en tu propia billetera, y cada depósito o retiro necesita tu firma. Cuando abres una bóveda, la posición queda a tu nombre, no al nuestro. Si quieres entender dónde trabaja ese dinero, lee <Link to="/blog/piscina-de-liquidez-explicada">la piscina de liquidez explicada</Link> y la guía <Link to="/guias/que-es-usdc">Qué son los dólares digitales</Link>.</p>
    <p>Tener la llave no elimina los riesgos: el precio de las monedas sube y baja, y los programas pueden fallar. Pero sí elimina uno muy concreto: que alguien más decida por ti cuándo puedes usar tu dinero.</p>
  </section>

  <section><h2>Antes de tomar tu llave</h2>
    <Checklist title="Lista de Sofía" items={[
      "Protege la cuenta con la que entras (Google o correo) con verificación en dos pasos.",
      "Nunca compartas códigos de acceso: nadie de soporte te los pedirá.",
      "Haz primero un retiro pequeño para aprender cómo sale tu dinero.",
      "Desconfía de quien prometa ganancias seguras a cambio de guardar tus fondos.",
    ]} />
    <p>Si alguien te ofrece duplicar tu dinero, primero lee <Link to="/blog/mito-hacerse-millonario-cripto-leyes">el mito de hacerse millonario de un día para otro</Link>. La próxima vez que entregues una llave, que sea la del carro en el valet, no la de tus ahorros.</p>
  </section>
  <section><h2>Preguntas frecuentes sobre la autocustodia</h2>
    <h3 className="font-semibold">¿Qué diferencia hay entre la autocustodia y un exchange?</h3>
    <p>En un exchange, la empresa guarda tus monedas y puede pausar tus retiros. Con autocustodia, la billetera está a tu nombre y solo tu firma autoriza los movimientos.</p>
    <h3 className="font-semibold">¿Necesito una frase de 24 palabras?</h3>
    <p>No siempre. Hoy existen billeteras que se crean al entrar con Google o con tu email y se protegen con huella o reconocimiento facial. La llave sigue siendo tuya, así que cuidar ese acceso es tu responsabilidad.</p>
    <h3 className="font-semibold">¿Qué riesgos siguen existiendo con la autocustodia?</h3>
    <p>El precio de las monedas sube y baja, los programas pueden fallar y, si pierdes el acceso a tu cuenta o compartes tus códigos, nadie puede devolverte los fondos.</p>
  </section>
</>;

const EN = <>
  <p>You pull up to a nice restaurant and a young man in a vest offers to park your car. You hand him the key, he gives you a paper ticket and you walk in relaxed. The car is still yours, of course. But during that dinner, someone else decides when it moves.</p>
  <p>I'm Sofía Holdd. That scene explains what <strong>self-custody</strong> means in crypto better than any dictionary: the difference between handing your key to the valet and keeping the smart key in your pocket.</p>

  <section><h2>Valet parking: when someone else holds your key</h2>
    <p>When you leave your digital money on a platform that holds it for you, you get something like that ticket: a number on a screen saying how much is yours. It works while the lot is open. But if the valet went to lunch, the business closes or they decide to "review" your ticket, you can't get into your car.</p>
    <p>And there's something few people consider: you don't know if someone is joyriding in your car while you eat. Money works the same way; some platforms lend out customer funds to earn for themselves. We cover it in detail in <Link to="/en/blog/binance-hack-keys">the Binance hack and why keys matter</Link>.</p>
  </section>

  <section><h2>The smart key: self-custody in your pocket</h2>
    <p>Modern cars detect their key by proximity. You walk up, touch the handle and it opens; press the button and it starts. <strong>No one else can start it</strong> without that key, and if the dealership that sold it closes tomorrow, your car keeps running just the same.</p>
    <p>Self-custody is exactly that, applied to money: you hold the key that authorizes every move. No company can freeze it, lend it out or ask you to wait.</p>
  </section>
  <Callout>Self-custody isn't hiding money: it means only your key can move it.</Callout>

  <section><h2>Yahoo reports the shutdown; Google looks for the exit</h2>
    <p>The <Source href={YAHOO}>Yahoo Finance crypto section</Source> often carries news of platforms pausing withdrawals or facing legal trouble. And on <Source href={GOOGLE_EN}>Google Trends</Source> you can explore how searches like "withdraw crypto" or "self custody" tend to spike right after that kind of news.</p>
    <p>That's the contrast: almost nobody asks where their key is when things are fine. People rush to find the exit once the lot has already closed its gates.</p>
  </section>

  <section><h2>Valet or key in hand, side by side</h2>
    <CompareTable cols={["Valet (custodial platform)", "Key in hand (self-custody)"]} rows={[
      { label: "Who holds the key?", cells: ["The company", "You"] },
      { label: "Can they pause your money?", cells: ["Yes, if they decide or shut down", "No: only your signature moves it"] },
      { label: "If the company disappears", cells: ["You depend on getting it back", "Your money stays in your wallet"] },
      { label: "Your responsibility", cells: ["Remember your password", "Protect access to your account"] },
    ]} />
  </section>

  <section><h2>Keys used to be complicated; now they're smart</h2>
    <p>A few years ago, holding your own key meant writing down 24 strange words on paper and hoping you never lost it. It was like cutting your own key at a hardware store. Today there are wallets created when you sign in with Google or email, which you can protect with a fingerprint or Face ID.</p>
    <StatCards items={[
      { value: "Yours", label: "The wallet is in your name and only your signature authorizes moves." },
      { value: "Simple", label: "Sign in with Google or email, no 24-word phrases." },
      { value: "Visible", label: "Every move is recorded in a public history." },
    ]} />
    <p>On how that access is protected, read <Link to="/en/blog/cameras-privacy-google-privy">cameras, privacy, Google and Privy</Link>.</p>
  </section>

  <section><h2>How it works at Bóveda Market</h2>
    <p>Bóveda Market is an intermediary interface and <strong>does not hold your money</strong>. Your digital dollars live in your own wallet, and every deposit or withdrawal needs your signature. When you open a vault, the position is in your name, not ours. To understand where that money works, read <Link to="/en/blog/crypto-liquidity-pool-explained">crypto liquidity pools explained</Link> and the guide <Link to="/en/guides/what-is-usdc">What are digital dollars</Link>.</p>
    <p>Holding the key doesn't remove the risks: coin prices go up and down, and programs can fail. But it does remove one very specific risk: someone else deciding when you can use your money.</p>
  </section>

  <section><h2>Before you take your key</h2>
    <Checklist title="Sofía's checklist" items={[
      "Protect the account you sign in with (Google or email) with two-step verification.",
      "Never share access codes: no support agent will ask for them.",
      "Make a small withdrawal first to learn how your money comes out.",
      "Be wary of anyone promising safe returns in exchange for holding your funds.",
    ]} />
    <p>If someone offers to double your money, first read <Link to="/en/blog/myth-getting-rich-overnight-crypto-laws">the myth of getting rich overnight</Link>. The next time you hand over a key, make it the car key at the valet, not the key to your savings.</p>
  </section>
  <section><h2>Self-custody FAQ</h2>
    <h3 className="font-semibold">What is the difference between self-custody and an exchange?</h3>
    <p>On an exchange, the company holds your coins and can pause your withdrawals. With self-custody, the wallet is in your name and only your signature authorizes moves.</p>
    <h3 className="font-semibold">Do I need a 24-word phrase?</h3>
    <p>Not always. Some wallets are now created when you sign in with Google or email and are protected with a fingerprint or Face ID. The key is still yours, so protecting that access is your responsibility.</p>
    <h3 className="font-semibold">Which risks remain with self-custody?</h3>
    <p>Coin prices go up and down, programs can fail, and if you lose access to your account or share your codes, nobody can return your funds.</p>
  </section>
</>;
