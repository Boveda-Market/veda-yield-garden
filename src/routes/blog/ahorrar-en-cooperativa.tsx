import { createFileRoute, Link } from "@tanstack/react-router";
import { PostLayout, postHead } from "@/components/blog-layout";
import { Callout, Checklist, CompareTable } from "@/components/blog-visuals";

const P = "/blog/ahorrar-en-cooperativa";
export const Route = createFileRoute("/blog/ahorrar-en-cooperativa")({
  staticData: { sitemap: true }, head: () => postHead("es", P), component: Page,
});

const YAHOO = "https://finance.yahoo.com/topic/personal-finance/";
const GOOGLE_ES = "https://trends.google.com/trends/explore?q=cooperativa%20de%20ahorro,cuenta%20de%20ahorro";
const GOOGLE_EN = "https://trends.google.com/trends/explore?q=credit%20union,savings%20account";
const Source = ({ href, children }: { href: string; children: string }) => <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>;

export function Page() { return <PostLayout path={P} es={ES} enBody={EN} />; }

const ES = <>
  <p>En la fila del supermercado, Ana mira el saldo de su cuenta después de cobrar. Ya restó mentalmente la compra, los servicios y la gasolina.</p>
  <p>—Esta vez quiero guardar algo antes de gastarlo —le dice a su hermano.</p>
  <p>—¿Y si abres una cuenta en la cooperativa?</p>
  <p>—Puede ser. Pero ¿puedo sacar el dinero cuando lo necesite? ¿Y qué pasa si la cooperativa tiene problemas?</p>
  <p>Esas preguntas valen más que cualquier anuncio de intereses. Soy Sofía Holdd: separar dinero es el primer paso; entender dónde lo pones es el segundo.</p>

  <section><h2>Los titulares y las preguntas del bolsillo</h2>
    <p>En la <Source href={YAHOO}>sección de finanzas personales de Yahoo Finanzas</Source> abundan las noticias sobre tasas y mercados. En <Source href={GOOGLE_ES}>Google Trends</Source>, en cambio, puedes explorar búsquedas prácticas como «cooperativa de ahorro» o «cuenta de ahorro».</p>
    <p>Ese es el contraste: el titular habla de cifras; quien acaba de cobrar quiere saber dónde guardar algo y poder sacarlo cuando lo necesite.</p>
  </section>

  <section><h2>Una cooperativa es una despensa compartida, con reglas</h2>
    <p>Una cooperativa de ahorro y crédito es una institución financiera que pertenece a sus socios. Recibe sus ahorros y presta parte de ese dinero a otros socios. Los intereses de esos préstamos ayudan a pagar los intereses o dividendos de los ahorros.</p>
    <p>Piensa en una despensa compartida: cada familia aporta, hay inventario y responsables. Pero antes de dejar tu bolsa, conviene saber qué espacio te toca, cómo sacas lo tuyo y quién supervisa.</p>
  </section>

  <section><h2>Cómo suele funcionar</h2>
    <p>Normalmente te haces socio con una aportación inicial, a veces llamada «acciones», y luego abres cuentas de ahorro o certificados. Cada cooperativa tiene sus propias reglas, así que pide las condiciones por escrito.</p>
    <CompareTable cols={["Qué revisar"]} rows={[
      { label: "Aportación de socio (acciones)", cells: ["Si puedes retirarla y en qué condiciones"] },
      { label: "Cuenta de ahorro", cells: ["Tasa, cargos y cómo retiras el dinero"] },
      { label: "Certificado a plazo", cells: ["Fecha de vencimiento y penalidad por retirar antes"] },
      { label: "Protección de depósitos", cells: ["Quién la ofrece y hasta qué cantidad"] },
    ]} />
    <p>Si dudas entre guardar dinero a mano o amarrarlo hasta una fecha, lee <Link to="/blog/dolares-o-plazo-fijo">¿dólares o plazo fijo?</Link></p>
  </section>

  <section><h2>Antes de abrir la cuenta</h2>
    <Checklist title="Las preguntas de Sofía" items={[
      "¿Quién supervisa esta cooperativa y quién protege mis depósitos, y hasta cuánto?",
      "¿Puedo retirar mis ahorros y mis acciones cuando quiera? ¿Hay espera o penalidad?",
      "¿Qué cargos hay por mantener la cuenta, transferir o retirar?",
      "¿La tasa que me ofrecen es fija o puede cambiar?",
    ]} />
  </section>
  <Callout>Pregunta siempre por el dinero que necesitas sacar rápido, no solo por el que quieres que crezca.</Callout>

  <section><h2>Cooperativa y dólares digitales no son lo mismo</h2>
    <p>En una cooperativa, la institución guarda tu dinero y responde por él según sus reglas y la protección que tenga. Con <strong>dólares digitales</strong> en una app sin custodia, el dinero está en tu propia billetera: nadie más puede moverlo, pero tampoco hay un seguro de depósitos detrás.</p>
    <p>Por eso no son sustitutos uno del otro. Muchas personas usan ambos: la cooperativa para la reserva de emergencia y una parte pequeña en dólares digitales para aprender a manejarlos. Para entender esa diferencia, lee <Link to="/blog/autocustodia-llave-inteligente">qué significa la autocustodia</Link>.</p>
  </section>

  <section><h2>Dónde encaja Bóveda Market</h2>
    <p>Bóveda Market te permite guardar dólares digitales o Bitcoin en bóvedas inteligentes que cobran intereses variables, con cuenta de Google y Piloto automático. Esos rendimientos no están garantizados y puedes perder parte o todo lo depositado por cambios de precio, fallas de código o ataques.</p>
    <p>Yo no movería ahí el fondo de emergencia. Si quieres darle a cada parte de tu dinero su tarea, repasa <Link to="/blog/ahorrar-vs-invertir">ahorrar vs. invertir sin enredos</Link>.</p>
  </section>

  <section><h2>Guardar algo ya es avanzar</h2>
    <p>Ana no necesita la cuenta perfecta. Necesita una donde su dinero esté claro, protegido y a mano cuando haga falta. Pregunta, compara y empieza con lo que puedas.</p>
  </section>
</>;

const EN = <>
  <p>In the supermarket checkout line, Ana checks her account balance after payday. She's already subtracted the groceries, utilities and gas in her head.</p>
  <p>“This time I want to save something before I spend it,” she tells her brother.</p>
  <p>“What about opening an account at the credit union?”</p>
  <p>“Maybe. But can I take the money out when I need it? And what happens if the credit union has problems?”</p>
  <p>Those questions are worth more than any interest-rate ad. I'm Sofía Holdd: setting money aside is the first step; understanding where you put it is the second.</p>

  <section><h2>Headlines and everyday questions</h2>
    <p>The <Source href={YAHOO}>Yahoo Finance personal finance section</Source> is full of news about rates and markets. On <Source href={GOOGLE_EN}>Google Trends</Source>, however, you can explore practical searches like “credit union” or “savings account”.</p>
    <p>That's the contrast: the headline talks numbers; someone who just got paid wants to know where to keep something and be able to take it out when needed.</p>
  </section>

  <section><h2>A credit union is a shared pantry, with rules</h2>
    <p>A credit union is a financial institution owned by its members. It takes their savings and lends part of that money to other members. The interest on those loans helps pay interest or dividends on savings.</p>
    <p>Think of a shared pantry: every family contributes, there's an inventory and people in charge. But before leaving your bag, it's worth knowing which shelf is yours, how you take your things out and who's watching over it.</p>
  </section>

  <section><h2>How it usually works</h2>
    <p>You usually become a member with an initial contribution, sometimes called “shares”, and then open savings accounts or certificates. Each credit union has its own rules, so ask for the terms in writing.</p>
    <CompareTable cols={["What to check"]} rows={[
      { label: "Member contribution (shares)", cells: ["Whether you can withdraw it and under what terms"] },
      { label: "Savings account", cells: ["Rate, fees and how you withdraw"] },
      { label: "Term certificate", cells: ["Maturity date and early-withdrawal penalty"] },
      { label: "Deposit protection", cells: ["Who provides it and up to what amount"] },
    ]} />
    <p>If you're torn between keeping money at hand or locking it until a date, read <Link to="/en/blog/dollars-or-fixed-term-deposit">dollars or a fixed-term deposit?</Link></p>
  </section>

  <section><h2>Before opening the account</h2>
    <Checklist title="Sofía's questions" items={[
      "Who supervises this credit union and who protects my deposits, and up to how much?",
      "Can I withdraw my savings and shares whenever I want? Is there a wait or penalty?",
      "What fees are there to keep the account, transfer or withdraw?",
      "Is the rate they offer fixed, or can it change?",
    ]} />
  </section>
  <Callout>Always ask about the money you need to take out quickly, not just the money you want to grow.</Callout>

  <section><h2>A credit union and digital dollars aren't the same</h2>
    <p>At a credit union, the institution holds your money and answers for it under its rules and whatever protection it has. With <strong>digital dollars</strong> in a non-custodial app, the money sits in your own wallet: nobody else can move it, but there's no deposit insurance behind it either.</p>
    <p>That's why one doesn't replace the other. Many people use both: the credit union for the emergency reserve and a small amount in digital dollars to learn how they work. To understand that difference, read <Link to="/en/blog/what-is-self-custody-crypto">what self-custody means</Link>.</p>
  </section>

  <section><h2>Where Bóveda Market fits</h2>
    <p>Bóveda Market lets you keep digital dollars or Bitcoin in smart vaults that earn variable interest, with a Google account and Autopilot. Those returns aren't guaranteed, and you can lose part or all of what you deposit due to price changes, code failures or attacks.</p>
    <p>I wouldn't move your emergency fund there. To give each part of your money its job, review <Link to="/en/blog/saving-vs-investing">saving vs. investing made simple</Link>.</p>
  </section>

  <section><h2>Saving something is already progress</h2>
    <p>Ana doesn't need the perfect account. She needs one where her money is clear, protected and at hand when needed. Ask, compare and start with what you can.</p>
  </section>
</>;
