import { Link } from "@tanstack/react-router";
import { PostLayout, postHead } from "@/components/blog-layout";
import { Callout } from "@/components/blog-visuals";

const P = "/blog/cuanto-minimo-empezar-bitcoin";

export function Page() { return <PostLayout path={P} es={ES} enBody={EN} />; }

const SEC = "https://www.investor.gov/introduction-investing/general-resources/news-alerts/alerts-bulletins/investor-alerts/crypto-asset-securities";
const ext = { target: "_blank", rel: "noopener noreferrer" } as const;

const ES = <>
  <p>Carmen, de Bayamón, siempre pensó que Bitcoin era «pa' los que tienen chavos». Vio en las noticias el precio de un bitcoin entero y dijo: ni loca. Lo que nadie le explicó es que no tienes que comprar uno completo.</p>
  <h2>¿Hay que comprar un bitcoin entero?</h2>
  <p>No. Un bitcoin se divide en 100,000,000 partes llamadas satoshis. Puedes tener una fracción pequeña, igual que puedes tener $20 sin tener $1,000.</p>
  <h2>¿Cuánto es lo mínimo para invertir en Bitcoin?</h2>
  <p>Depende de la plataforma: cada servicio pone su propio mínimo y sus comisiones, y las cambian a menudo. En Bóveda Market puedes empezar desde $20 y luego añadir desde $0.50. Antes de empezar en cualquier sitio, mira en su tarifario vigente tres cosas:</p>
  <ul>
    <li>El mínimo de compra.</li>
    <li>La comisión por entrar y por salir, en dólares.</li>
    <li>Si puedes retirar cuando quieras.</li>
  </ul>
  <h2>¿Qué pasa si el precio baja?</h2>
  <p>Tu parte baja de valor en dólares. Si pusiste $100 y el precio cae 30%, tu parte vale unos $70 mientras no vendas. Si vendes en ese momento, la pérdida se vuelve real.</p>
  <p>Ojo al pillo: la <a href={SEC} {...ext}>SEC advierte</a> que las inversiones en criptoactivos pueden ser excepcionalmente volátiles y especulativas, y que solo debes arriesgar dinero que puedas permitirte perder por completo. Si el miedo a las bajadas te quita el sueño, lee <Link to="/blog/miedo-caida-bitcoin-holdear">qué hacer cuando Bitcoin cae</Link>.</p>
  <h2>Reglas sencillas para empezar sin tirarte de pecho</h2>
  <ol>
    <li>Usa solo dinero que no vas a necesitar en los próximos meses.</li>
    <li>Primero ten tu fondo de emergencia; mira <Link to="/blog/que-es-liquidez-dolares-cuenta-app">qué es la liquidez</Link>.</li>
    <li>Empieza poco y añade de a poquito.</li>
    <li>Evita los cajeros de Bitcoin: te explicamos <Link to="/blog/bitcoin-atms-forma-cara-riesgosa">por qué salen caros</Link>.</li>
    <li>Desconfía de quien promete hacerte millonario: lee <Link to="/blog/mito-hacerse-millonario-cripto-leyes">el mito de hacerse millonario con cripto</Link>.</li>
  </ol>
  <p>¿Dudas entre Bitcoin y algo más estable? Compara en <Link to="/blog/ahorrar-en-bitcoin-o-dolares-digitales">¿ahorrar en Bitcoin o en dólares digitales?</Link></p>
  <p>¿Quieres empezar sin enredos? Lee <Link to="/blog/bitcoin-sin-saber-de-cripto-reserva-desde-20">cómo crear tu reserva de Bitcoin desde $20 sin saber de cripto</Link>.</p>
  <h2>Preguntas frecuentes sobre el mínimo para invertir en Bitcoin</h2>
  <h3 className="font-semibold">¿Puedo comprar una fracción de Bitcoin?</h3>
  <p>Sí. Un bitcoin se divide en 100,000,000 de partes, así que puedes comprar solo la cantidad de dólares que decidas.</p>
  <h3 className="font-semibold">¿Las comisiones pesan más en montos pequeños?</h3>
  <p>Sí cuando el cargo es fijo: $1 sobre $20 es un 5%, y sobre $200 es un 0.5%. Revisa el costo total en dólares antes de confirmar; aprende <Link to="/blog/que-es-un-exchange-cripto-como-elegir-seguro">cómo comparar exchanges por su costo total</Link>.</p>
  <h3 className="font-semibold">¿Qué pasa con mi dinero si el precio cae?</h3>
  <p>Tu parte vale menos en dólares mientras el precio esté abajo, y la pérdida se vuelve real solo si vendes. Por eso conviene usar dinero que no necesitas pronto.</p>
  <Callout>El valor de Bitcoin sube y baja; no está asegurado y puedes perder dinero.</Callout>
  <p className="text-sm text-muted-foreground">Fuente consultada el 30 de noviembre de 2026; artículo actualizado el 24 de diciembre de 2026: SEC, Investor.gov (alerta sobre criptoactivos).</p>
</>;

const EN = <>
  <p>Carmen, from Bayamón, always thought Bitcoin was only for people with «chavos» (money). She saw the price of a whole bitcoin on the news and said no way. Nobody told her you don't have to buy a whole one.</p>
  <h2>Do you have to buy a whole bitcoin?</h2>
  <p>No. One bitcoin is divided into 100,000,000 units called satoshis. You can own a small fraction, just like you can have $20 without having $1,000.</p>
  <h2>How much Bitcoin should you buy to start?</h2>
  <p>It depends on the platform: each service sets its own minimum and fees, and they change often. On Bóveda Market you can start from $20 and then add from $0.50. Before starting anywhere, check three things in its current fee schedule:</p>
  <ul>
    <li>The minimum purchase.</li>
    <li>The fee to get in and out, in dollars.</li>
    <li>Whether you can withdraw whenever you want.</li>
  </ul>
  <h2>What happens if the price drops?</h2>
  <p>Your share loses dollar value. If you put in $100 and the price falls 30%, your share is worth about $70 while you hold it. If you sell at that moment, the loss becomes real.</p>
  <p>Heads up («ojo al pillo»): the <a href={SEC} {...ext}>SEC warns</a> that crypto asset investments can be exceptionally volatile and speculative, and that you should only risk money you can afford to lose entirely. If drops keep you up at night, read <Link to="/en/blog/bitcoin-fear-and-holding">what to do when Bitcoin falls</Link>.</p>
  <h2>Simple rules to start without jumping in head first</h2>
  <ol>
    <li>Use only money you won't need in the coming months.</li>
    <li>Build your emergency fund first; see <Link to="/en/blog/what-is-liquidity-bank-account-app">what liquidity means</Link>.</li>
    <li>Start small and add little by little.</li>
    <li>Avoid Bitcoin ATMs: here's <Link to="/en/blog/bitcoin-atms-expensive-risky">why they're expensive</Link>.</li>
    <li>Be wary of anyone promising to make you rich: read <Link to="/en/blog/myth-getting-rich-overnight-crypto-laws">the get-rich-with-crypto myth</Link>.</li>
  </ol>
  <p>Torn between Bitcoin and something steadier? Compare in <Link to="/en/blog/save-in-bitcoin-or-digital-dollars">save in Bitcoin or digital dollars?</Link></p>
  <p>Want to start without the tech headaches? Read <Link to="/en/blog/bitcoin-without-crypto-know-how-reserve-from-20">how to build your Bitcoin reserve from $20 without crypto know-how</Link>.</p>
  <h2>Minimum Bitcoin investment FAQ</h2>
  <h3 className="font-semibold">Can I buy a fraction of a bitcoin?</h3>
  <p>Yes. One bitcoin is divided into 100,000,000 units, so you can buy just the dollar amount you choose.</p>
  <h3 className="font-semibold">Do fees weigh more on small amounts?</h3>
  <p>Yes when the charge is fixed: $1 on $20 is 5%, and on $200 it is 0.5%. Check the total cost in dollars before confirming; learn <Link to="/en/blog/what-is-a-crypto-exchange-how-to-choose-safe">how to compare exchanges by total cost</Link>.</p>
  <h3 className="font-semibold">What happens to my money if the price falls?</h3>
  <p>Your share is worth less in dollars while the price is down, and the loss becomes real only if you sell. That is why it helps to use money you won't need soon.</p>
  <Callout>Bitcoin's value goes up and down; it is not insured and you can lose money.</Callout>
  <p className="text-sm text-muted-foreground">Source consulted on November 30, 2026; article updated December 24, 2026: SEC, Investor.gov (crypto asset alert).</p>
</>;
