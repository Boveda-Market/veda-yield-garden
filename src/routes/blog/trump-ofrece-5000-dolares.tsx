import { createFileRoute, Link } from "@tanstack/react-router";
import { PostLayout, postHead } from "@/components/blog-layout";
import { Callout, Checklist, CompareTable } from "@/components/blog-visuals";

const P = "/blog/trump-ofrece-5000-dolares";
export const Route = createFileRoute("/blog/trump-ofrece-5000-dolares")({
  staticData: { sitemap: true }, head: () => postHead("es", P), component: Page,
});

const POLITIFACT = "https://politifact.com/factchecks/2025/feb/26/facebook-posts/is-it-official-that-trump-approved-a-5000-doge-div/";
const AXIOS = "https://www.axios.com/2026/10/27/trump-million-reward-5000-checks-cash";
const YAHOO = "https://finance.yahoo.com/topic/personal-finance/";
const GOOGLE_ES = "https://trends.google.com/trends/explore?q=trump%205000%20dolares";
const GOOGLE_EN = "https://trends.google.com/trends/explore?q=trump%205000%20check";
const Source = ({ href, children }: { href: string; children: string }) => <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>;

export function Page() { return <PostLayout path={P} es={ES} enBody={EN} />; }

const ES = <>
  <p>En la fila del supermercado, Clara mira el total de la compra y luego un mensaje en su teléfono.</p>
  <p>—Aquí dice que Trump va a dar $5,000. Si llega, pago la tarjeta y arreglo la nevera.</p>
  <p>—¿Y quién lo dice? —pregunta su hermano.</p>
  <p>—No sé. Me reenviaron el video.</p>
  <p>Cuando el presupuesto aprieta, una cifra así se convierte enseguida en una lista de problemas resueltos. Soy Sofía Holdd, y antes de hacer planes con ese dinero hay una pregunta más importante: ¿existe un pago aprobado que aplique a tu caso?</p>

  <section><h2>La respuesta corta: no lo cuentes todavía</h2>
    <p>La idea de cheques de $5,000 no es nueva. A principios de 2025 se propuso un «dividendo» pagado con recortes del gobierno, y el presidente dijo que lo estaba considerando. Aun así, <Source href={POLITIFACT}>PolitiFact comprobó</Source> que no se firmó ninguna orden para enviar esos cheques. En 2026 la cifra volvió a sonar en campaña, pero <Source href={AXIOS}>Axios explicó</Source> que varias de esas promesas siguen siendo propuestas sin fondos o que requieren aprobación del Congreso.</p>
    <p>Una propuesta no es un depósito. Mientras no haya una ley aprobada y reglas oficiales, no lo sumes a tus ingresos ni te endeudes contando con recibirlo.</p>
  </section>

  <section><h2>Titulares y búsquedas: dos preguntas distintas</h2>
    <p>En la <Source href={YAHOO}>sección de finanzas personales de Yahoo Finanzas</Source> abundan las noticias sobre lo que se propone, se discute o se promete. En <Source href={GOOGLE_ES}>Google Trends</Source>, en cambio, puedes ver cómo mucha gente busca algo más simple: «trump 5000 dólares». El titular habla de política; la persona pregunta si el dinero va a llegar a su cuenta.</p>
    <p>Lee siempre el verbo: no es lo mismo «propone» que «aprueba», ni «aprueba» que «comienza a pagar».</p>
  </section>

  <section><h2>Una propuesta es una receta, no una comida servida</h2>
    <p>Tener la receta no significa haber comprado los ingredientes, y comprar los ingredientes no significa que la comida esté lista. Con un pago del gobierno pasa igual.</p>
    <CompareTable cols={["Lo que todavía debes comprobar"]} rows={[
      { label: "Un video con una cifra", cells: ["Quién habla, cuándo y en qué contexto"] },
      { label: "Una propuesta anunciada", cells: ["Si fue aprobada y bajo qué condiciones"] },
      { label: "Un programa aprobado", cells: ["Si tiene fondos, reglas y calendario"] },
      { label: "Un formulario de solicitud", cells: ["Si pertenece al organismo responsable"] },
      { label: "Un mensaje que dice «calificas»", cells: ["Si cumples los requisitos oficiales"] },
    ]} />
  </section>

  <section><h2>Qué verificar antes de hacer planes</h2>
    <Checklist title="Las preguntas de Sofía" items={[
      "El origen: busca la publicación original; una captura recortada puede esconder la fecha.",
      "La vigencia: revisa si hubo cambios, rechazos o aclaraciones posteriores.",
      "Los requisitos: ingresos, residencia, documentos y exclusiones; «para todos» casi nunca es literal.",
      "El importe: ¿cantidad fija, máximo, crédito contributivo o solo un ejemplo?",
      "El canal: entra al sitio oficial por tu cuenta, nunca desde el enlace que te enviaron.",
    ]} />
    <p>Si falta una respuesta, deja ese dinero fuera del presupuesto por ahora.</p>
  </section>

  <Callout>Si te piden dinero para entregarte dinero, es una estafa.</Callout>

  <section><h2>Cuando te piden pagar para «activar» tu cheque</h2>
    <p>Desconfía de cualquier supuesta ayuda que exija un depósito en dólares digitales para «desbloquear» o «reservar» el pago. Un logotipo conocido o una voz convincente no prueban nada: los videos pueden estar editados. Nunca compartas contraseñas, códigos de acceso ni la frase de recuperación de una billetera.</p>
    <p>Si ya enviaste dinero, detén los siguientes pagos, guarda mensajes y comprobantes y repórtalo por los canales oficiales. Desconfía también de quien prometa recuperarlo todo a cambio de otro adelanto. Para reconocer señales parecidas, lee <Link to="/blog/que-significa-scam-likely-estafas-defi">qué significa «Scam Likely» y cómo identificar estafas</Link>.</p>
  </section>

  <section><h2>Dónde encaja Bóveda Market, sin confundir funciones</h2>
    <p>Bóveda Market no tramita ayudas del gobierno ni verifica si calificas. Es una app sin custodia para ahorrar en dólares digitales y Bitcoin: el dinero está en tu propia billetera, entras con Google y retiras cuando quieras. Nadie te va a pedir un depósito para «activar» un cheque.</p>
    <p>Los rendimientos de las bóvedas son variables y no están garantizados; puede haber pérdidas por cambios de precio, fallas de código o ataques. Antes de decidir, conviene distinguir <Link to="/blog/ahorrar-vs-invertir">ahorrar de invertir</Link> y entender <Link to="/blog/autocustodia-llave-inteligente">qué significa realmente la autocustodia</Link>.</p>
  </section>

  <section><h2>Primero verificar, después decidir</h2>
    <p>Ojalá una buena noticia alivie tu presupuesto. Mientras llega una confirmación oficial, cuida lo que sí tienes: tu dinero, tus datos y tu tranquilidad. Una pausa a tiempo también es una forma de ahorrar.</p>
  </section>
</>;

const EN = <>
  <p>In the supermarket checkout line, Clara looks at her grocery total, then at a message on her phone.</p>
  <p>“It says Trump is going to give people $5,000. If it comes, I'll pay off my card and fix the fridge.”</p>
  <p>“Who says so?” her brother asks.</p>
  <p>“I don't know. Someone forwarded the video.”</p>
  <p>When money is tight, a number like that quickly turns into a list of problems solved. I'm Sofía Holdd, and before making plans with that money there's a more important question: is there an approved payment that applies to you?</p>

  <section><h2>The short answer: don't count it yet</h2>
    <p>The idea of $5,000 checks isn't new. In early 2025 a “dividend” funded by government spending cuts was floated, and the president said it was under consideration. Even so, <Source href={POLITIFACT}>PolitiFact confirmed</Source> that no order was signed to send those checks. In 2026 the number came back on the campaign trail, but <Source href={AXIOS}>Axios explained</Source> that several of those promises remain unfunded proposals or need approval from Congress.</p>
    <p>A proposal isn't a deposit. Until there's an approved law and official rules, don't add it to your income or take on debt expecting it.</p>
  </section>

  <section><h2>Headlines and searches: two different questions</h2>
    <p>The <Source href={YAHOO}>Yahoo Finance personal finance section</Source> is full of news about what's proposed, debated or promised. On <Source href={GOOGLE_EN}>Google Trends</Source>, however, you can see many people searching something simpler: “trump 5000 check”. The headline talks politics; the person asks whether the money will reach their account.</p>
    <p>Always read the verb: “proposes” isn't “approves,” and “approves” isn't “starts paying.”</p>
  </section>

  <section><h2>A proposal is a recipe, not a meal on the table</h2>
    <p>Having the recipe doesn't mean you bought the ingredients, and buying them doesn't mean dinner is ready. A government payment works the same way.</p>
    <CompareTable cols={["What you still need to check"]} rows={[
      { label: "A video with a number", cells: ["Who's speaking, when and in what context"] },
      { label: "An announced proposal", cells: ["Whether it was approved and on what terms"] },
      { label: "An approved program", cells: ["Whether it has funding, rules and a schedule"] },
      { label: "An application form", cells: ["Whether it belongs to the responsible agency"] },
      { label: "A message saying “you qualify”", cells: ["Whether you meet the official requirements"] },
    ]} />
  </section>

  <section><h2>What to check before making plans</h2>
    <Checklist title="Sofía's questions" items={[
      "The source: find the original post; a cropped screenshot can hide the date.",
      "Whether it's current: look for later changes, rejections or clarifications.",
      "The requirements: income, residency, documents and exclusions; “for everyone” is rarely literal.",
      "The amount: a fixed sum, a maximum, a tax credit or just an example?",
      "The channel: go to the official site yourself, never through the link you were sent.",
    ]} />
    <p>If any answer is missing, leave that money out of your budget for now.</p>
  </section>

  <Callout>If someone asks you for money to send you money, it's a scam.</Callout>

  <section><h2>When they ask you to pay to “activate” your check</h2>
    <p>Be wary of any so-called aid that requires a deposit in digital dollars to “unlock” or “reserve” the payment. A familiar logo or a convincing voice proves nothing: videos can be edited. Never share passwords, access codes or a wallet's recovery phrase.</p>
    <p>If you already sent money, stop further payments, keep messages and receipts and report it through official channels. Be wary, too, of anyone promising to recover everything for another upfront fee. To spot similar signs, read <Link to="/en/blog/what-is-scam-likely-calls-defi-security">what “Scam Likely” means and how to spot scams</Link>.</p>
  </section>

  <section><h2>Where Bóveda Market fits, without mixing roles</h2>
    <p>Bóveda Market doesn't process government aid or check whether you qualify. It's a non-custodial app for saving in digital dollars and Bitcoin: the money sits in your own wallet, you sign in with Google and withdraw whenever you want. Nobody will ask you for a deposit to “activate” a check.</p>
    <p>Vault yields are variable and not guaranteed; there can be losses from price changes, code failures or attacks. Before deciding, it helps to tell <Link to="/en/blog/saving-vs-investing">saving from investing</Link> and to understand <Link to="/en/blog/what-is-self-custody-crypto">what self-custody really means</Link>.</p>
  </section>

  <section><h2>Verify first, decide later</h2>
    <p>Here's hoping good news eases your budget. Until an official confirmation arrives, take care of what you do have: your money, your data and your peace of mind. A well-timed pause is also a way to save.</p>
  </section>
</>;
