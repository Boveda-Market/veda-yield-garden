import { createFileRoute, Link } from "@tanstack/react-router";
import { PostLayout, postHead } from "@/components/blog-layout";
import { Callout, Checklist } from "@/components/blog-visuals";

const P = "/blog/fondo-de-emergencia-a-los-40-empezar-de-cero";
export const Route = createFileRoute("/blog/fondo-de-emergencia-a-los-40-empezar-de-cero")({
  staticData: { sitemap: true }, head: () => postHead("es", P), component: Page,
});
export function Page() { return <PostLayout path={P} es={ES} enBody={EN} />; }

const ES = <>
  <Callout><strong>Sí, se puede.</strong> Tener 40 años y cero ahorros no es un callejón sin salida: es el punto de partida de muchísima gente. No necesitas $10,000 para empezar hoy. Necesitas tus primeros $20 y un sistema sencillo que puedas seguir.</Callout>
  <h2>Lo que nadie dice en voz alta</h2>
  <p>A los 40 se supone que ya tienes casa, inversiones y estabilidad. Pero la vida real trae otras cosas: un divorcio, un negocio que cerró, ayudar a la familia, un huracán, una enfermedad, o simplemente que nunca nadie te enseñó a manejar el dinero.</p>
  <p>Sentir culpa no llena la cuenta: te paraliza. Lo que sí te libera es dar un paso pequeño. El mejor momento para empezar a ahorrar fue a los 20. El segundo mejor es esta semana.</p>
  <h2>Olvida por ahora la meta de «6 meses de sueldo»</h2>
  <p>A alguien que empieza sin nada, decirle que junte $15,000 casi garantiza que no empiece nunca. Cambia la meta:</p>
  <ul>
    <li><strong>Primer escalón: $100.</strong> Con eso cubres una goma, una receta o una factura que llegó más alta.</li>
    <li><strong>Segundo escalón: $500.</strong> Ya no tienes que pedir prestado por cada imprevisto pequeño.</li>
    <li><strong>Después:</strong> un mes de gastos básicos, y desde ahí sigues subiendo.</li>
  </ul>
  <p>Cada escalón que alcanzas te da tranquilidad de verdad. Si además tienes deudas de tarjeta, lee <Link to="/blog/ahorrar-o-pagar-deudas">¿ahorrar o pagar deudas?</Link> para repartir bien lo que tienes.</p>
  <p>¿Fondo de emergencia o inversión? Son cosas distintas: lo explicamos en <Link to="/blog/ahorrar-vs-invertir">ahorrar vs. invertir</Link>. Y si los préstamos rápidos te han sacado de apuros, mira <Link to="/blog/de-microprestamos-a-microahorro">de micropréstamos a microahorro</Link>.</p>
  <h2>Por qué no dejarlo en la cuenta de cheques</h2>
  <p>El dinero que está junto al de los gastos diarios se gasta sin que te des cuenta. Y una cuenta de cheques normalmente no te paga casi nada.</p>
  <p>Si usas ATH Móvil para todo, lee <Link to="/blog/ahorrar-sin-perder-ath-movil-puerto-rico">cómo ahorrar sin perder ATH Móvil</Link>; y si tu banco te cobra por tener poco saldo, mira <Link to="/blog/cargo-balance-minimo-banco-puerto-rico">el cargo por balance mínimo</Link>.</p>
  <p>Separar tu fondo en un lugar aparte cumple dos funciones: lo proteges de ti mismo y lo pones a trabajar.</p>
  <h2>La opción de la Bóveda inteligente con Sofía</h2>
  <p>En Bóveda Market guardas tu fondo en <strong>dólares digitales</strong> dentro de una Bóveda inteligente:</p>
  <ul>
    <li><strong>Generas intereses en dólares.</strong> Sofía te muestra cuánto has ganado, sin gráficos complicados.</li>
    <li><strong>El Piloto automático vigila por ti</strong> para que tu dinero no se quede quieto.</li>
    <li><strong>Tu dinero no queda atado a plazos.</strong> Si surge una emergencia, lo retiras a tu banco cuando lo necesites.</li>
    <li><strong>Tú tienes el control.</strong> Bóveda es intermediaria y no guarda tu dinero por ti.</li>
  </ul>
  <Callout><strong>Importante:</strong> los intereses varían y no están garantizados, y los dólares digitales tienen riesgos: no son un depósito asegurado por la FDIC. Empieza con una cantidad con la que te sientas cómodo.</Callout>
  <h2>Tu plan en 3 pasos</h2>
  <Checklist title="Paso a paso" items={[
    "Empieza hoy: abre tu cuenta con Google y aparta tus primeros $20.",
    "Hazlo un hábito: aporta lo que puedas cada semana o cada quincena, desde $0.50.",
    "Deja que Sofía te acompañe: revisa cada semana cómo va tu fondo y cuánto has ganado.",
  ]} />
  <h2>Preguntas frecuentes</h2>
  <h3>¿Y si necesito el dinero en dos semanas?</h3>
  <p>Lo puedes sacar. Mira la <Link to="/guias/retirar-coinbase">guía para retirar a tu banco</Link>.</p>
  <h3>¿Es seguro tener dólares digitales?</h3>
  <p>Tienen ventajas y riesgos. Lo comparamos con el banco en <Link to="/blog/mejores-intereses-ahorro-puerto-rico">los mejores intereses de ahorro en Puerto Rico</Link>.</p>
  <h3>¿Es muy tarde para empezar a los 45 o a los 50?</h3>
  <p>No. Mientras antes tengas tu primer colchón, antes dejas de vivir con miedo a los imprevistos.</p>
  <p>Cuando ya tengas tu colchón, puedes apartar una parte pequeña para el largo plazo: <Link to="/blog/bitcoin-sin-saber-de-cripto-reserva-desde-20">cómo crear tu reserva de Bitcoin desde $20 sin enredos técnicos</Link>.</p>
  <p><Link to="/portfolio" className="font-semibold text-primary underline">Empieza tu fondo con Sofía desde $20 →</Link></p>
</>;

const EN = <>
  <Callout><strong>Yes, you can.</strong> Being 40 with zero savings isn't a dead end: it's where a lot of people start. You don't need $10,000 to begin today. You need your first $20 and a simple system you can stick to.</Callout>
  <h2>What nobody says out loud</h2>
  <p>At 40 you're supposed to have a house, investments and stability. But real life brings other things: a divorce, a business that closed, helping family, a hurricane, an illness, or simply that nobody ever taught you how to handle money.</p>
  <p>Guilt doesn't fill an account: it freezes you. What frees you is taking one small step. The best time to start saving was at 20. The second best is this week.</p>
  <h2>Forget the "6 months of salary" goal for now</h2>
  <p>Telling someone who starts with nothing to save $15,000 almost guarantees they never start. Change the goal:</p>
  <ul>
    <li><strong>First step: $100.</strong> Enough for a tire, a prescription or a bill that came in higher.</li>
    <li><strong>Second step: $500.</strong> You no longer need to borrow for every small surprise.</li>
    <li><strong>Next:</strong> one month of basic expenses, and keep climbing from there.</li>
  </ul>
  <p>Every step you reach brings real peace of mind. If you also carry card debt, read <Link to="/en/blog/save-or-pay-off-debt">save or pay off debt?</Link> to split what you have wisely.</p>
  <p>Emergency fund or investment? They're different things: see <Link to="/en/blog/saving-vs-investing">saving vs. investing</Link>. And if quick loans have bailed you out before, read <Link to="/en/blog/from-microloans-to-micro-savings">from microloans to micro-savings</Link>.</p>
  <h2>Why not leave it in your checking account</h2>
  <p>Money sitting next to your everyday spending gets spent without you noticing. And a checking account usually pays almost nothing.</p>
  <p>If you use ATH Móvil for everything, read <Link to="/en/blog/save-without-losing-ath-movil-puerto-rico">how to save without losing ATH Móvil</Link>; and if your bank charges you for a low balance, see <Link to="/en/blog/minimum-balance-fee-bank-puerto-rico">minimum balance fees</Link>.</p>
  <p>Keeping your fund somewhere separate does two things: it protects it from you and puts it to work.</p>
  <h2>The smart vault option with Sofía</h2>
  <p>In Bóveda Market you keep your fund in <strong>digital dollars</strong> inside a smart vault:</p>
  <ul>
    <li><strong>You earn interest in dollars.</strong> Sofía shows you how much you've earned, without complicated charts.</li>
    <li><strong>Autopilot watches for you</strong> so your money doesn't sit idle.</li>
    <li><strong>Your money isn't locked into terms.</strong> If an emergency comes up, withdraw it to your bank when you need it.</li>
    <li><strong>You're in control.</strong> Bóveda is an intermediary and doesn't hold your money for you.</li>
  </ul>
  <Callout><strong>Important:</strong> interest varies and isn't guaranteed, and digital dollars carry risks: they aren't an FDIC-insured deposit. Start with an amount you're comfortable with.</Callout>
  <h2>Your 3-step plan</h2>
  <Checklist title="Step by step" items={[
    "Start today: open your account with Google and set aside your first $20.",
    "Make it a habit: add what you can every week or every payday, from $0.50.",
    "Let Sofía walk with you: check each week how your fund is doing and how much you've earned.",
  ]} />
  <h2>Frequently asked questions</h2>
  <h3>What if I need the money in two weeks?</h3>
  <p>You can take it out. See the <Link to="/en/guides/withdraw-to-coinbase">guide to withdraw to your bank</Link>.</p>
  <h3>Is it safe to hold digital dollars?</h3>
  <p>They have advantages and risks. We compare them with banks in <Link to="/en/blog/best-savings-interest-puerto-rico">the best savings interest in Puerto Rico</Link>.</p>
  <h3>Is it too late to start at 45 or 50?</h3>
  <p>No. The sooner you have your first cushion, the sooner you stop living in fear of surprises.</p>
  <p>Once your cushion is in place, you can set a small part aside for the long term: <Link to="/en/blog/bitcoin-without-crypto-know-how-reserve-from-20">how to start your Bitcoin reserve from $20 without the tech hassle</Link>.</p>
  <p><Link to="/portfolio" className="font-semibold text-primary underline">Start your fund with Sofía from $20 →</Link></p>
</>;
