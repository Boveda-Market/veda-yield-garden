import { Link } from "@tanstack/react-router";
import { Wallet } from "lucide-react";
import { PostLayout } from "@/components/blog-layout";
import { Callout, Checklist } from "@/components/blog-visuals";
import { Button } from "@/components/ui/button";

const P = "/blog/bitcoin-sin-saber-de-cripto-reserva-desde-20";

export function Page() { return <PostLayout path={P} es={ES} enBody={EN} />; }

const ES = <>
  <Callout><strong>Sí, puedes tener Bitcoin sin ser experto.</strong> No necesitas comprar un Bitcoin entero, ni aprender gráficas, ni manejar llaves o direcciones largas. Con $20 empiezas tu reserva y Bóveda se encarga de crearla y mantenerla por ti.</Callout>
  <h2>«Creía que necesitaba miles de dólares»</h2>
  <p>Es la creencia más común. Un Bitcoin entero cuesta mucho, pero se divide en fracciones muy pequeñas. Con $20 ya tienes una parte real, y lo importante no es cuánto empiezas, sino crear el hábito. Lo explicamos con números en <Link to="/blog/cuanto-minimo-empezar-bitcoin">¿cuánto es lo mínimo para empezar con Bitcoin?</Link></p>
  <h2>Por qué una reserva y no el dinero quieto</h2>
  <p>El dinero que se queda en la gaveta o en la cuenta de cheques pierde poder de compra con la inflación. Una reserva es una parte pequeña de tus ahorros que apartas para el largo plazo, sin tocarla cada semana. Mira <Link to="/blog/cuanto-pierden-tus-ahorros-por-inflacion">cuánto pierdes por la inflación</Link> y la idea completa de la <Link to="/blog/reserva-estrategica-bitcoin-desde-20-dolares">reserva estratégica de Bitcoin desde $20</Link>.</p>
  <h2>Lo difícil de las apps de cripto (y lo que cambia aquí)</h2>
  <ul>
    <li><strong>En otras apps</strong> tienes que entender gráficas, órdenes, llaves y direcciones, y decidir cuándo comprar o vender.</li>
    <li><strong>En Bóveda</strong> el sistema arma tu Bóveda Bitcoin y Sofía te acompaña. El Piloto automático la mantiene trabajando y te muestra en dólares cómo va.</li>
    <li><strong>Sin enredos:</strong> no tienes que copiar direcciones ni vigilar el mercado.</li>
  </ul>
  <h2>Cómo funciona en 3 pasos</h2>
  <Checklist title="Paso a paso" items={[
    "Entra con tu cuenta de Google en segundos.",
    "Escoge empezar con $20 desde el método que ya usas.",
    "Listo: tu Bóveda Bitcoin queda activa y Sofía te avisa cómo va.",
  ]} />
  <h2>Tu dinero sigue siendo tuyo</h2>
  <p>Bóveda es intermediaria: no guarda tu dinero por ti y no queda atado a plazos. Puedes ver tu saldo en dólares y retirar cuando lo decidas con la <Link to="/guias/retirar-coinbase">guía para retirar a tu banco</Link>. Si quieres conocer el mecanismo con más detalle, lee <Link to="/blog/como-funciona-boveda-bitcoin">cómo funciona la Reserva Bitcoin</Link>.</p>
  <Callout><strong>Importante:</strong> el precio de Bitcoin sube y baja, los intereses varían y no están garantizados, y los dólares digitales no son un depósito asegurado por la FDIC. Empieza con una cantidad que puedas dejar quieta un buen tiempo.</Callout>
  <h2>Preguntas frecuentes</h2>
  <h3>¿Qué pasa si el precio de Bitcoin baja?</h3>
  <p>Tu reserva también baja en dólares. Por eso se piensa a largo plazo y con una parte pequeña de tus ahorros, no con el dinero de emergencias. Primero arma tu colchón: <Link to="/blog/fondo-de-emergencia-a-los-40-empezar-de-cero">cómo crear un fondo de emergencia</Link>.</p>
  <h3>¿Por qué empezar con $20?</h3>
  <p>Es suficiente para que la bóveda funcione y poco como para aprender sin presión. Después puedes añadir desde $0.50.</p>
  <h3>¿Tengo que saber de trading o estar pendiente al celular?</h3>
  <p>No. El Piloto automático hace el mantenimiento; tú solo revisas cuando quieras.</p>
  <h3>¿Puedo usar dinero que me envían?</h3>
  <p>Sí. Si te llegan dólares digitales, puedes guardar una parte en tu reserva: mira <Link to="/blog/forma-mas-barata-enviar-dinero-familia-dolares-digitales">la forma más barata de enviar dinero a tu familia</Link>.</p>
  <p><Link to="/portfolio" className="font-semibold text-primary underline">Crea tu reserva de Bitcoin con Sofía desde $20 →</Link></p>
  <p><Button asChild variant="outline" className="min-h-11 no-underline [&_a]:no-underline"><Link to="/wallet"><Wallet aria-hidden />Ir a mi Billetera</Link></Button></p>
</>;

const EN = <>
  <Callout><strong>Yes, you can own Bitcoin without being an expert.</strong> You don't need to buy a whole Bitcoin, learn charts or handle keys and long addresses. With $20 you start your reserve, and Bóveda creates and maintains it for you.</Callout>
  <h2>"I thought I needed thousands of dollars"</h2>
  <p>It's the most common belief. A whole Bitcoin costs a lot, but it splits into very small fractions. With $20 you already own a real piece, and what matters isn't how much you start with but building the habit. We run the numbers in <Link to="/en/blog/minimum-to-start-bitcoin">what's the minimum to start with Bitcoin?</Link></p>
  <h2>Why a reserve instead of idle money</h2>
  <p>Money sitting in a drawer or checking account loses buying power to inflation. A reserve is a small part of your savings you set aside for the long term, without touching it every week. See <Link to="/en/blog/how-much-savings-lose-to-inflation">how much you lose to inflation</Link> and the full idea behind the <Link to="/en/blog/strategic-bitcoin-reserve-start-from-20">strategic Bitcoin reserve from $20</Link>.</p>
  <h2>What's hard about crypto apps (and what changes here)</h2>
  <ul>
    <li><strong>In other apps</strong> you need to understand charts, orders, keys and addresses, and decide when to buy or sell.</li>
    <li><strong>In Bóveda</strong> the system sets up your Bitcoin vault and Sofía walks with you. Autopilot keeps it working and shows you in dollars how it's doing.</li>
    <li><strong>No hassle:</strong> no copying addresses or watching the market.</li>
  </ul>
  <h2>How it works in 3 steps</h2>
  <Checklist title="Step by step" items={[
    "Sign in with your Google account in seconds.",
    "Choose to start with $20 from the method you already use.",
    "Done: your Bitcoin vault is active and Sofía keeps you posted.",
  ]} />
  <h2>Your money stays yours</h2>
  <p>Bóveda is an intermediary: it doesn't hold your money for you and nothing is locked into terms. You can see your balance in dollars and withdraw whenever you decide with the <Link to="/en/guides/withdraw-to-coinbase">guide to withdraw to your bank</Link>. For more detail on the mechanism, read <Link to="/en/blog/how-bitcoin-vault-works">how the Bitcoin Reserve works</Link>.</p>
  <Callout><strong>Important:</strong> Bitcoin's price goes up and down, interest varies and isn't guaranteed, and digital dollars aren't an FDIC-insured deposit. Start with an amount you can leave alone for a good while.</Callout>
  <h2>Frequently asked questions</h2>
  <h3>What if Bitcoin's price drops?</h3>
  <p>Your reserve drops in dollars too. That's why it's a long-term plan with a small part of your savings, not your emergency money. Build your cushion first: <Link to="/en/blog/emergency-fund-at-40-starting-from-zero">how to build an emergency fund</Link>.</p>
  <h3>Why start with $20?</h3>
  <p>It's enough for the vault to work and small enough to learn without pressure. Later you can add from $0.50.</p>
  <h3>Do I need to know trading or watch my phone?</h3>
  <p>No. Autopilot handles the upkeep; you check in whenever you like.</p>
  <h3>Can I use money people send me?</h3>
  <p>Yes. If you receive digital dollars, you can keep part of them in your reserve: see <Link to="/en/blog/cheapest-way-to-send-money-family-digital-dollars">the cheapest way to send money to your family</Link>.</p>
  <p><Link to="/portfolio" className="font-semibold text-primary underline">Create your Bitcoin reserve with Sofía from $20 →</Link></p>
  <p><Button asChild variant="outline" className="min-h-11 no-underline [&_a]:no-underline"><Link to="/wallet"><Wallet aria-hidden />Go to my Wallet</Link></Button></p>
</>;
