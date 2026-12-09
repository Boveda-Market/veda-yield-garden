import { Link } from "@tanstack/react-router";
import { PostLayout, postHead } from "@/components/blog-layout";
import { Callout, Checklist, CompareTable, SofiaTip } from "@/components/blog-visuals";

const P = "/blog/ahorrar-y-recibir-ayudas";


const YAHOO = "https://finance.yahoo.com/topic/personal-finance/";
const GOOGLE_ES = "https://trends.google.com/trends/explore?q=perder%20ayuda,ahorrar%20dinero";
const GOOGLE_EN = "https://trends.google.com/trends/explore?q=lose%20benefits,savings%20limit";
const Source = ({ href, children }: { href: string; children: string }) => <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>;

export function Page() { return <PostLayout path={P} es={ES} enBody={EN} />; }

const ES = <>
  <p>En la fila del supermercado, Clara revisaba la compra mientras su hermano miraba el teléfono.</p>
  <p>—Estoy separando un poquito cada vez que cobro —le dijo él—. Quiero tener algo para emergencias.</p>
  <p>—Yo también quisiera. Pero recibo una ayuda y me da miedo que ahorrar me la quite.</p>
  <p>No hablaban de hacerse ricos. Hablaban de poder reemplazar una nevera sin quedarse sin dinero para comer. Soy Sofía Holdd, y esa duda merece una respuesta clara: <strong>¿qué cambia para tus beneficios cuando guardas dinero o empiezas a recibir intereses?</strong></p>

  <section><h2>Los titulares hablan de rendimiento; tu búsqueda habla de tranquilidad</h2>
    <p>En la <Source href={YAHOO}>sección de finanzas personales de Yahoo Finanzas</Source> abundan las noticias sobre tasas e inversiones. En <Source href={GOOGLE_ES}>Google Trends</Source>, en cambio, puedes explorar búsquedas como «perder la ayuda» o «ahorrar dinero».</p>
    <p>Ese es el contraste: el titular pregunta cuánto puede crecer el dinero; quien recibe una ayuda pregunta si guardarlo le hará perder lo que necesita para vivir.</p>
  </section>

  <section><h2>Primero, ponle nombre a la ayuda</h2>
    <p>Busca la carta de aprobación, el aviso de renovación o el portal oficial. Anota el nombre exacto del programa y quién lo administra.</p>
    <p>No todas las ayudas miden lo mismo. Algunas miran solo ingresos; otras también ciertos recursos o ahorros, y la composición del hogar puede importar. <strong>No existe una regla universal según la cual ahorrar siempre quite una ayuda.</strong> Tampoco una garantía de que cualquier ahorro quede fuera de la cuenta.</p>
    <p>Si recibes varias ayudas, revisa cada una por separado: la respuesta de un programa no sirve para otro.</p>
  </section>

  <section><h2>Dos cajones: lo que tienes y lo que entra</h2>
    <p>Imagina una cómoda con dos cajones. En uno está lo que tienes en un momento dado. En el otro, los recibos de lo que te entró durante un período. Así se distinguen <strong>recursos</strong> e <strong>ingresos</strong>, aunque cada programa los define a su manera.</p>
    <CompareTable cols={["Pregunta que debes hacer"]} rows={[
      { label: "Dinero ahorrado", cells: ["¿Cuenta como recurso? ¿Hay límite o exclusiones?"] },
      { label: "Dólares digitales o Bitcoin", cells: ["¿Cómo se clasifican y cómo se valoran?"] },
      { label: "Intereses", cells: ["¿Cuentan como ingreso y desde cuándo?"] },
      { label: "Transferencia entre tus cuentas", cells: ["¿Qué comprobante prueba que es tu propio dinero?"] },
    ]} />
    <p>Mover dinero de un bolsillo a otro no lo convierte en dinero nuevo, pero conviene poder demostrar de dónde salió y adónde fue.</p>
  </section>

  <section><h2>Antes de activar una bóveda, pregunta</h2>
    <p>Que un ahorro esté en una aplicación y no en un banco no lo deja fuera de las reglas. <strong>La autocustodia no elimina la obligación de informar.</strong></p>
    <Checklist title="Las preguntas de Sofía" items={[
      "¿Debo informar este ahorro y en qué parte del formulario?",
      "¿Qué valor y qué fecha uso para dólares digitales o Bitcoin?",
      "¿Cómo cuentan los intereses que se reinvierten solos?",
      "¿En cuánto tiempo debo avisar un cambio?",
      "¿Pueden darme esa respuesta por escrito?",
    ]} />
  </section>
  <Callout>No supongas que «si no lo retiro, no cuenta». Tampoco que todo movimiento es un ingreso. Depende del programa.</Callout>

  <section><h2>Una carpeta pequeña te ahorra un problema grande</h2>
    <p>Guarda la carta de la ayuda, las reglas que consultaste y un registro de tus saldos y movimientos: fechas, cantidades, comisiones e intereses. Anota cuándo llamaste a la oficina y qué te dijeron. Nunca envíes contraseñas ni frases de recuperación para demostrar un saldo.</p>
    <p>Si llega un aviso, lee qué piden y qué plazo dan: pedir documentos no es lo mismo que suspender una ayuda. Ante una decisión en tu contra, busca orientación en la oficina o en asistencia legal. Y nunca pongas tu dinero a nombre de otra persona para esconderlo: eso empeora la situación.</p>
  </section>

  <section><h2>Dónde encaja Bóveda Market</h2>
    <p>Bóveda Market es una app sin custodia para guardar dólares digitales o Bitcoin en bóvedas inteligentes que cobran intereses variables, con cuenta de Google y Piloto automático. Pero <strong>no decide si conservas una ayuda ni sustituye la consulta con tu programa</strong>. Los rendimientos no están garantizados y puedes perder parte o todo lo depositado por cambios de precio, fallas de código o ataques.</p>
    <p>Si ese dinero cubre comida, vivienda o medicinas, no lo arriesgues. Antes de empezar, repasa <Link to="/blog/ahorrar-vs-invertir">ahorrar vs. invertir sin enredos</Link>, <Link to="/blog/ahorrar-o-pagar-deudas">¿ahorrar o pagar deudas?</Link> y <Link to="/blog/autocustodia-llave-inteligente">qué significa la autocustodia</Link>.</p>
    <SofiaTip kicker="Consejo de Sofía">Si confirmas que tu programa te permite tener un pequeño colchón y quieres poner a trabajar una parte sin papeleo, puedes <Link to="/app">abrir el App</Link>, entrar con tu cuenta de Google y empezar tu reserva en dólares desde $20.</SofiaTip>
  </section>

  <section><h2>Ahorrar con tranquilidad empieza por verificar</h2>
    <p>Querer un pequeño colchón no es algo que debas justificar. Primero identifica tu ayuda, confirma qué debes informar y guarda la respuesta. Después elige dónde ahorrar.</p>
  </section>
</>;

const EN = <>
  <p>In the supermarket line, Clara was checking her groceries while her brother looked at his phone.</p>
  <p>“I'm setting a little aside every payday,” he told her. “I want something for emergencies.”</p>
  <p>“I'd like to do that too. But I receive benefits, and I'm afraid saving could make me lose them.”</p>
  <p>They weren't talking about getting rich. They were talking about replacing a refrigerator without running out of money for food. I'm Sofía Holdd, and that worry deserves a clear answer: <strong>what changes for your benefits when you save money or start earning interest?</strong></p>

  <section><h2>Headlines talk returns; your search is about peace of mind</h2>
    <p>The <Source href={YAHOO}>Yahoo Finance personal finance section</Source> is full of news about rates and investing. On <Source href={GOOGLE_EN}>Google Trends</Source>, however, you can explore searches like “lose benefits” or “savings limit”.</p>
    <p>That's the contrast: the headline asks how much money can grow; someone receiving benefits asks whether saving will cost them what they need to live.</p>
  </section>

  <section><h2>First, name your benefit</h2>
    <p>Find your approval letter, renewal notice or official portal. Write down the program's exact name and who runs it.</p>
    <p>Not every program measures the same thing. Some look only at income; others also look at certain resources or savings, and your household can matter. <strong>There's no universal rule that saving always costs you benefits.</strong> There's also no guarantee that any savings are left out.</p>
    <p>If you receive several benefits, check each one separately: one program's answer doesn't apply to another.</p>
  </section>

  <section><h2>Two drawers: what you have and what comes in</h2>
    <p>Picture a dresser with two drawers. One holds what you have at a given moment. The other holds receipts for what came in during a period. That's the difference between <strong>resources</strong> and <strong>income</strong>, though each program defines them its own way.</p>
    <CompareTable cols={["Question to ask"]} rows={[
      { label: "Saved money", cells: ["Does it count as a resource? Is there a limit or exclusions?"] },
      { label: "Digital dollars or Bitcoin", cells: ["How are they classified and valued?"] },
      { label: "Interest", cells: ["Does it count as income, and from when?"] },
      { label: "Transfer between your accounts", cells: ["What record proves it's your own money?"] },
    ]} />
    <p>Moving money from one pocket to another doesn't make it new money, but it helps to be able to show where it came from and where it went.</p>
  </section>

  <section><h2>Before opening a vault, ask</h2>
    <p>Keeping savings in an app instead of a bank doesn't put them outside the rules. <strong>Self-custody doesn't remove the duty to report.</strong></p>
    <Checklist title="Sofía's questions" items={[
      "Do I need to report these savings, and where on the form?",
      "What value and date do I use for digital dollars or Bitcoin?",
      "How does interest that reinvests automatically count?",
      "How soon do I need to report a change?",
      "Can you give me that answer in writing?",
    ]} />
  </section>
  <Callout>Don't assume “if I don't withdraw it, it doesn't count.” Don't assume every movement is income either. It depends on the program.</Callout>

  <section><h2>A small folder saves you a big problem</h2>
    <p>Keep your benefit letter, the rules you checked and a record of your balances and movements: dates, amounts, fees and interest. Write down when you called the office and what they told you. Never send passwords or recovery phrases to prove a balance.</p>
    <p>If a notice arrives, read what they're asking for and the deadline: a request for documents isn't the same as a suspension. If a decision goes against you, get guidance from the office or legal aid. And never put your money in someone else's name to hide it: that makes things worse.</p>
  </section>

  <section><h2>Where Bóveda Market fits</h2>
    <p>Bóveda Market is a non-custodial app to keep digital dollars or Bitcoin in smart vaults that earn variable interest, with a Google account and Autopilot. But <strong>it doesn't decide whether you keep a benefit, and it doesn't replace checking with your program</strong>. Returns aren't guaranteed, and you can lose part or all of what you deposit due to price changes, code failures or attacks.</p>
    <p>If that money covers food, housing or medicine, don't risk it. Before you start, review <Link to="/en/blog/saving-vs-investing">saving vs. investing made simple</Link>, <Link to="/en/blog/save-or-pay-off-debt">save or pay off debt?</Link> and <Link to="/en/blog/what-is-self-custody-crypto">what self-custody means</Link>.</p>
    <SofiaTip kicker="Sofía’s tip">If you confirm your program allows you to keep a small cushion and you want to put part of it to work without paperwork, you can <Link to="/app">open the app</Link>, sign in with Google and start your dollar reserve from $20.</SofiaTip>
  </section>

  <section><h2>Saving with peace of mind starts with checking</h2>
    <p>Wanting a small cushion is nothing you need to justify. First identify your benefit, confirm what you must report and keep the answer. Then choose where to save.</p>
  </section>
</>;
